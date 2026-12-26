import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import {
  corsHeaders,
  jsonResponse,
  normalizeScientificName,
  normalizeLang,
  extractJsonObject,
} from '../_shared/cors.ts';
import {
  buildPlantAnalysisSchemaPrompt,
  buildScientificLinks,
  getDisclaimer,
  getLegalSystemPrompt,
} from '../_shared/legalPrompt.ts';

const GEMINI_MODEL = 'gemini-2.5-flash';

function sanitizePlanTier(value: string | null | undefined): string {
  if (
    value === 'pro_monthly' ||
    value === 'pro_annual' ||
    value === 'pro_family' ||
    value === 'founder'
  ) {
    return value;
  }
  return 'free';
}

async function resolveUserId(
  supabaseAdmin: ReturnType<typeof createClient>,
  authHeader: string | null,
  anonKey: string,
): Promise<string | null> {
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token === anonKey) return null;
  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user?.id) return null;
    return data.user.id;
  } catch {
    return null;
  }
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  contents: any[],
  jsonMode: boolean,
): Promise<string> {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: jsonMode ? 0.2 : 0.5,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((p: any) => p?.text ?? '')
      .join('') ?? '';

  if (!text) {
    throw new Error('Empty Gemini response.');
  }
  return jsonMode ? extractJsonObject(text) : text;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ code: 'METHOD_NOT_ALLOWED', message: 'Use POST.' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const geminiApiKey = Deno.env.get('GEMINI_API_KEY') ?? '';

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return jsonResponse(
      { code: 'BACKEND_UNCONFIGURED', message: 'Supabase no está configurado en Edge Functions.' },
      503,
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false },
  });

  try {
    const body = await req.json();
    const action = String(body?.action || '');
    const lang = normalizeLang(body?.lang);
    const location = typeof body?.location === 'string' ? body.location : undefined;
    const tone = typeof body?.profile?.herbiTone === 'string' ? body.profile.herbiTone : undefined;
    const interests: string[] = Array.isArray(body?.profile?.interests)
      ? body.profile.interests
      : (Array.isArray(body?.profile?.wellbeingGoals) ? body.profile.wellbeingGoals : []);
    const disclaimer = getDisclaimer(lang);

    // Lightweight quota status endpoint
    if (action === 'quota_status') {
      const userId = await resolveUserId(
        supabaseAdmin,
        req.headers.get('Authorization'),
        supabaseAnonKey,
      );
      const deviceId = String(body?.deviceId || 'anonymous').slice(0, 128);
      const planTier = sanitizePlanTier(body?.planTier);
      const quotaKey = userId ? `user:${userId}` : `device:${deviceId}`;

      const { data, error } = await supabaseAdmin.rpc('get_scan_quota', {
        p_quota_key: quotaKey,
        p_plan_tier: planTier,
      });

      if (error) {
        return jsonResponse({ code: 'UPSTREAM_ERROR', message: error.message }, 500);
      }
      return jsonResponse({ quota: data });
    }

    if (!geminiApiKey) {
      return jsonResponse(
        {
          code: 'BACKEND_UNCONFIGURED',
          message: 'GEMINI_API_KEY no está configurada en Supabase Secrets.',
        },
        503,
      );
    }

    const systemPrompt = getLegalSystemPrompt(lang, location, tone, interests);

    switch (action) {
      case 'identify_by_name': {
        const plantName = String(body?.plantName || '').trim();
        if (!plantName) {
          return jsonResponse({ code: 'BAD_REQUEST', message: 'Falta plantName.' }, 400);
        }

        const norm = normalizeScientificName(plantName);
        const { data: cached } = await supabaseAdmin
          .from('plants_catalog')
          .select('analysis_json, verified_image_url, morphology')
          .eq('scientific_name_normalized', norm)
          .eq('lang', lang)
          .maybeSingle();

        if (cached?.analysis_json) {
          return jsonResponse({
            isAmbiguous: false,
            cached: true,
            analysis: {
              ...cached.analysis_json,
              morphology: cached.analysis_json.morphology || cached.morphology || undefined,
              verifiedImageUrl: cached.verified_image_url || undefined,
              cachedFromCatalog: true,
            },
          });
        }

        const prompt = `Consulta el nombre de planta: "${plantName}".
1. Si es ambiguo (puede referirse a varias especies distintas con usos o toxicidad muy diferentes), devuelve:
   { "isAmbiguous": true, "candidates": [{ "scientificName": "string", "commonName": "string", "description": "string" }] } (máximo 4 candidatos).
2. Si se refiere a una especie clara, devuelve:
   { "isAmbiguous": false, "analysis": ${buildPlantAnalysisSchemaPrompt(plantName, '', '', [plantName], [], lang).split('exclusivamente')[0]} }
   Nota: dentro de "analysis", usa exactamente el esquema completo PlantAnalysis con morphology, infusionGuides, masterPreparations, scientificEvidence y scientificLinks a PubMed/Kew Gardens.`;

        const raw = await callGemini(
          geminiApiKey,
          systemPrompt,
          [{ role: 'user', parts: [{ text: prompt }] }],
          true,
        );
        const parsed = JSON.parse(raw);

        if (!parsed.isAmbiguous && parsed.analysis?.scientificName) {
          const analysis = {
            ...parsed.analysis,
            scientificLinks:
              Array.isArray(parsed.analysis.scientificLinks) && parsed.analysis.scientificLinks.length >= 2
                ? parsed.analysis.scientificLinks
                : buildScientificLinks(parsed.analysis.scientificName),
          };
          await supabaseAdmin.from('plants_catalog').upsert(
            {
              scientific_name: analysis.scientificName,
              scientific_name_normalized: normalizeScientificName(analysis.scientificName),
              lang,
              family: analysis.family || null,
              genus: analysis.genus || null,
              common_names: [analysis.commonName].filter(Boolean),
              morphology: analysis.morphology || {},
              analysis_json: analysis,
              source_attribution: 'Gemini 2.5 Flash',
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'scientific_name_normalized,lang' },
          );
          return jsonResponse({ isAmbiguous: false, cached: false, analysis });
        }

        return jsonResponse(parsed);
      }

      case 'search_by_purpose': {
        const query = String(body?.query || '').trim();
        const prompt = `Sugiere 3 plantas asociadas tradicionalmente en la literatura botánica y cultural con el interés en: "${query}".
Usa exclusivamente lenguaje descriptivo y de atribución tradicional ("se asocia tradicionalmente con..."), sin afirmar que trata ni alivia enfermedades.
Devuelve un JSON con clave "plants" conteniendo un array de objetos PlantAnalysis completos (incluyendo morphology, scientificLinks a PubMed y Kew Gardens, precautions, toxicity y safetyFlags).`;
        const raw = await callGemini(
          geminiApiKey,
          systemPrompt,
          [{ role: 'user', parts: [{ text: prompt }] }],
          true,
        );
        return jsonResponse(JSON.parse(raw));
      }

      case 'herbi_advice': {
        const prompt = `Genera un consejo educativo corto sobre cultura botánica, observación de la naturaleza o aromaterapia tradicional. Responde en ${lang}.`;
        const text = await callGemini(
          geminiApiKey,
          systemPrompt,
          [{ role: 'user', parts: [{ text: prompt }] }],
          false,
        );
        return jsonResponse({ text: `${text}\n\n*${disclaimer}*` });
      }

      case 'endemic_plants': {
        const region = String(body?.location || location || '').trim();
        const prompt = `Basado en la ubicación "${region}", lista 5 plantas comunes o emblemáticas de la región. Devuelve JSON: { "plants": [{ "commonName": "string", "scientificName": "string", "family": "string", "description": "string", "properties": ["string"], "toxicity": "Baja"|"Moderada"|"Alta"|"Extrema" }] }.`;
        const raw = await callGemini(
          geminiApiKey,
          systemPrompt,
          [{ role: 'user', parts: [{ text: prompt }] }],
          true,
        );
        return jsonResponse(JSON.parse(raw));
      }

      case 'guardian_chat': {
        const message = String(body?.message || '');
        const guardianName = String(body?.guardian?.name || 'Herbi');
        const text = await callGemini(
          geminiApiKey,
          `${systemPrompt}\n\nEres ${guardianName}, guía botánico educativo.`,
          [{ role: 'user', parts: [{ text: message }] }],
          false,
        );
        return jsonResponse({ text: `${text}\n\n*${disclaimer}*` });
      }

      case 'herbi_chat': {
        const messages: Array<{ role: string; content: string }> = Array.isArray(body?.messages)
          ? body.messages
          : [];
        const contents = messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(m.content || '') }],
        }));
        const text = await callGemini(geminiApiKey, systemPrompt, contents, false);
        return jsonResponse({ text: `${text}\n\n*${disclaimer}*` });
      }

      case 'synthesize_formula': {
        const goal = String(body?.goal || '');
        const plant = String(body?.plant || '');
        const vehicle = String(body?.vehicle || '');
        const prompt = `Propón una combinación aromática o infusión tradicional de referencia siguiendo estrictamente el formato de 3 partes (ingredientes estándar de cocina, paso a paso neutro, nota legal: "${disclaimer}").
Tema: "${goal}". Planta principal: "${plant}". Vehículo: "${vehicle}".
Devuelve JSON con claves: formulaName, basePlant, activeCompounds (string[]), extractionRatio, macerationTime, dosageInstructions, safetyCautions (string[]), scientificNote, ingredients ([{ item, quantity, unit }]).`;
        const raw = await callGemini(
          geminiApiKey,
          systemPrompt,
          [{ role: 'user', parts: [{ text: prompt }] }],
          true,
        );
        return jsonResponse(JSON.parse(raw));
      }

      case 'preparations_detail': {
        const plantName = String(body?.plantName || '');
        const prompt = `Para la planta "${plantName}", genera referencias generales de preparación tradicional e histórica siguiendo formato de 3 partes.
Si es tóxica o peligrosa, deja "preparaciones_disponibles": [] y advierte en "advertencias_seguridad".
Devuelve JSON exacto:
{
  "planta": { "nombre_comun": "string", "nombre_cientifico": "string", "advertencias_seguridad": "string" },
  "preparaciones_disponibles": [{
    "categoria": "USO INTERNO" | "USO EXTERNO" | "USOS CULINARIOS Y AROMÁTICOS",
    "tipo_metodo": "string",
    "sintomas_que_alivia": ["string"],
    "receta_paso_a_paso": "string",
    "dosis_recomendada": "string",
    "tiempo_conservacion": "string"
  }]
}`;
        const raw = await callGemini(
          geminiApiKey,
          systemPrompt,
          [{ role: 'user', parts: [{ text: prompt }] }],
          true,
        );
        return jsonResponse(JSON.parse(raw));
      }

      default:
        return jsonResponse({ code: 'BAD_REQUEST', message: `Acción no soportada: ${action}` }, 400);
    }
  } catch (error: any) {
    console.error('botanical-ai error:', error);
    return jsonResponse(
      { code: 'UPSTREAM_ERROR', message: error?.message || 'Error en botanical-ai.' },
      500,
    );
  }
});
