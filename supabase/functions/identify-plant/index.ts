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
  getLegalSystemPrompt,
} from '../_shared/legalPrompt.ts';

const VALID_ORGANS = new Set(['leaf', 'flower', 'bark', 'fruit', 'habit', 'auto']);
const LOW_CONFIDENCE_THRESHOLD = 0.15;
const VERIFIED_THRESHOLD = 0.45;
const MAX_IMAGES = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const GEMINI_MODEL = 'gemini-2.5-flash';

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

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
  const plantnetApiKey = Deno.env.get('PLANTNET_API_KEY') ?? '';
  const geminiApiKey = Deno.env.get('GEMINI_API_KEY') ?? '';

  if (!supabaseUrl || !supabaseServiceRoleKey || !plantnetApiKey || !geminiApiKey) {
    const missing: string[] = [];
    if (!plantnetApiKey) missing.push('PLANTNET_API_KEY');
    if (!geminiApiKey) missing.push('GEMINI_API_KEY');
    if (!supabaseUrl || !supabaseServiceRoleKey) missing.push('SUPABASE_SERVICE_ROLE_KEY');
    return jsonResponse(
      {
        code: 'BACKEND_UNCONFIGURED',
        message: `El servidor de identificación aún no tiene configurados los secretos: ${missing.join(', ')}.`,
      },
      503,
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false },
  });

  try {
    const formData = await req.formData();
    const rawImages = formData.getAll('images').filter((v): v is File => v instanceof File);
    const rawOrgans = formData.getAll('organs').map((v) => String(v).toLowerCase().trim());
    const lang = normalizeLang(formData.get('lang')?.toString());
    const deviceId = (formData.get('device_id')?.toString() || 'anonymous').slice(0, 128);
    const planTier = sanitizePlanTier(formData.get('plan_tier')?.toString());
    const location = formData.get('location')?.toString() || undefined;

    if (rawImages.length === 0) {
      return jsonResponse(
        {
          code: 'NO_IMAGES',
          message: lang === 'en'
            ? 'Please attach at least one clear plant photo.'
            : 'Adjunta al menos una fotografía clara de la planta.',
        },
        400,
      );
    }

    const images = rawImages.slice(0, MAX_IMAGES);
    for (const file of images) {
      if (file.size > MAX_FILE_BYTES) {
        return jsonResponse(
          {
            code: 'IMAGE_TOO_LARGE',
            message: lang === 'en'
              ? 'Each photo must be under 5 MB.'
              : 'Cada fotografía debe pesar menos de 5 MB.',
          },
          400,
        );
      }
    }

    const organs = images.map((_, i) => {
      const candidate = rawOrgans[i] || 'auto';
      return VALID_ORGANS.has(candidate) ? candidate : 'auto';
    });

    const userId = await resolveUserId(
      supabaseAdmin,
      req.headers.get('Authorization'),
      supabaseAnonKey,
    );
    const quotaKey = userId ? `user:${userId}` : `device:${deviceId}`;

    // Pre-check quota without consuming yet (only consume on valid/ambiguous botanical match)
    const { data: preQuota, error: quotaErr } = await supabaseAdmin.rpc('get_scan_quota', {
      p_quota_key: quotaKey,
      p_plan_tier: planTier,
    });

    if (quotaErr) {
      console.error('get_scan_quota error:', quotaErr);
    } else if (preQuota && preQuota.allowed === false) {
      return jsonResponse(
        {
          code: 'QUOTA_EXCEEDED',
          status: 'quota_exceeded',
          message: lang === 'en'
            ? 'You reached your 3 free scans for today. Upgrade to ScanHerb Pro or Founder for unlimited scans.'
            : 'Alcanzaste tus 3 escaneos gratis de hoy. Pásate a ScanHerb Pro o Founder para escaneos ilimitados.',
          quota: preQuota,
        },
        429,
      );
    }

    // Read image bytes once so we can reuse them for Pl@ntNet + Gemini Vision
    const imageBuffers: Array<{ bytes: Uint8Array; type: string; name: string; organ: string }> = [];
    for (let i = 0; i < images.length; i++) {
      const file = images[i];
      const bytes = new Uint8Array(await file.arrayBuffer());
      imageBuffers.push({
        bytes,
        type: file.type || 'image/jpeg',
        name: file.name || `plant-${i + 1}.jpg`,
        organ: organs[i],
      });
    }

    // ------------------------------------------------------------------------
    // STEP 1: Pl@ntNet Multi-Organ Taxonomic Identification
    // ------------------------------------------------------------------------
    const plantnetForm = new FormData();
    for (const img of imageBuffers) {
      plantnetForm.append('images', new Blob([img.bytes], { type: img.type }), img.name);
      plantnetForm.append('organs', img.organ);
    }

    const plantnetUrl =
      `https://my-api.plantnet.org/v2/identify/all?include-related-images=true&no-reject=false&nb-results=5&lang=${lang}&api-key=${encodeURIComponent(plantnetApiKey)}`;

    const pnRes = await fetch(plantnetUrl, {
      method: 'POST',
      body: plantnetForm,
    });

    if (pnRes.status === 404) {
      await supabaseAdmin.from('scans').insert({
        user_id: userId,
        device_id: deviceId,
        organs,
        plantnet_score: 0,
        confidence_band: 'not_a_plant',
        top_candidates: [],
      });

      return jsonResponse({
        status: 'not_a_plant',
        code: 'NOT_A_PLANT',
        message: lang === 'en'
          ? 'No recognizable plant was detected. Try taking a closer, well-lit photo of a leaf or flower.'
          : 'No se detectó una planta reconocible. Intenta con una foto más nítida y con luz natural de la hoja o flor.',
        quota: preQuota ?? null,
      });
    }

    if (!pnRes.ok) {
      const errText = await pnRes.text().catch(() => '');
      console.error('Pl@ntNet HTTP error:', pnRes.status, errText);
      return jsonResponse(
        {
          code: 'UPSTREAM_ERROR',
          message: lang === 'en'
            ? `Pl@ntNet identification error (HTTP ${pnRes.status}).`
            : `Error al consultar Pl@ntNet (HTTP ${pnRes.status}). Intenta nuevamente.`,
        },
        502,
      );
    }

    const pnData = await pnRes.json();
    const results: any[] = Array.isArray(pnData?.results) ? pnData.results : [];

    if (results.length === 0) {
      return jsonResponse({
        status: 'not_a_plant',
        code: 'NOT_A_PLANT',
        message: lang === 'en'
          ? 'No plant match found. Try adding another angle (leaf + flower).'
          : 'No encontramos coincidencias botánicas. Intenta añadir otro ángulo (hoja + flor).',
        quota: preQuota ?? null,
      });
    }

    const candidates = results.slice(0, 5).map((r) => {
      const sp = r?.species ?? {};
      const scientificName =
        sp.scientificNameWithoutAuthor || sp.scientificName || '';
      const commonNames: string[] = Array.isArray(sp.commonNames) ? sp.commonNames : [];
      const firstImg =
        Array.isArray(r?.images) && r.images[0]?.url
          ? r.images[0].url.m || r.images[0].url.s || r.images[0].url.o || undefined
          : undefined;
      return {
        scientificName,
        commonName: commonNames[0] || scientificName,
        commonNames,
        family: sp.family?.scientificNameWithoutAuthor || sp.family?.scientificName || '',
        genus: sp.genus?.scientificNameWithoutAuthor || sp.genus?.scientificName || '',
        score: Number(r?.score ?? 0),
        description: commonNames.length > 1
          ? commonNames.slice(0, 3).join(' · ')
          : (sp.family?.scientificNameWithoutAuthor || ''),
        imageUrl: firstImg,
      };
    });

    const top = candidates[0];
    const topScore = top?.score ?? 0;

    // Low confidence: do NOT consume user quota, ask for a better photo
    if (!top?.scientificName || topScore < LOW_CONFIDENCE_THRESHOLD) {
      await supabaseAdmin.from('scans').insert({
        user_id: userId,
        device_id: deviceId,
        scientific_name: top?.scientificName || null,
        organs,
        plantnet_score: topScore,
        confidence_band: 'low_confidence',
        top_candidates: candidates.slice(0, 3),
      });

      return jsonResponse({
        status: 'low_confidence',
        code: 'LOW_CONFIDENCE',
        topScore,
        candidates: candidates.slice(0, 3),
        message: lang === 'en'
          ? 'Confidence is too low to confirm a species. Please take a sharper photo or add a flower/leaf view.'
          : 'La certeza es muy baja para confirmar la especie. Toma una foto más nítida o añade una vista de la flor u hoja.',
        quota: preQuota ?? null,
      });
    }

    // Consume quota now (valid match: ambiguous or verified)
    const { data: consumedQuota, error: consumeErr } = await supabaseAdmin.rpc(
      'consume_scan_quota',
      {
        p_quota_key: quotaKey,
        p_user_id: userId,
        p_plan_tier: planTier,
      },
    );

    if (consumeErr) {
      console.error('consume_scan_quota error:', consumeErr);
    } else if (consumedQuota && consumedQuota.allowed === false) {
      return jsonResponse(
        {
          code: 'QUOTA_EXCEEDED',
          status: 'quota_exceeded',
          message: lang === 'en'
            ? 'You reached your 3 free scans for today. Upgrade to ScanHerb Pro or Founder for unlimited scans.'
            : 'Alcanzaste tus 3 escaneos gratis de hoy. Pásate a ScanHerb Pro o Founder para escaneos ilimitados.',
          quota: consumedQuota,
        },
        429,
      );
    }

    // Ambiguous confidence (0.15 - 0.45): ask user to pick the matching candidate
    if (topScore < VERIFIED_THRESHOLD) {
      await supabaseAdmin.from('scans').insert({
        user_id: userId,
        device_id: deviceId,
        scientific_name: top.scientificName,
        organs,
        plantnet_score: topScore,
        confidence_band: 'ambiguous',
        top_candidates: candidates.slice(0, 3),
      });

      return jsonResponse({
        status: 'ambiguous',
        topScore,
        candidates: candidates.slice(0, 3),
        message: lang === 'en'
          ? 'Several similar species matched. Choose the one that visually matches your plant.'
          : 'Varias especies coinciden visualmente. Elige la que mejor se parezca a tu planta.',
        quota: consumedQuota ?? preQuota ?? null,
      });
    }

    // ------------------------------------------------------------------------
    // STEP 2: Cache Lookup in plants_catalog -> Fallback to Gemini 2.5 Flash
    // ------------------------------------------------------------------------
    const normalizedName = normalizeScientificName(top.scientificName);

    const { data: cachedRow } = await supabaseAdmin
      .from('plants_catalog')
      .select('id, analysis_json, morphology, verified_image_url')
      .eq('scientific_name_normalized', normalizedName)
      .eq('lang', lang)
      .maybeSingle();

    let analysis: Record<string, any>;
    let catalogId: string | null = cachedRow?.id ?? null;
    let isCached = false;

    if (cachedRow?.analysis_json) {
      isCached = true;
      analysis = {
        ...cachedRow.analysis_json,
        scientificName: cachedRow.analysis_json.scientificName || top.scientificName,
        family: cachedRow.analysis_json.family || top.family,
        genus: cachedRow.analysis_json.genus || top.genus,
        morphology: cachedRow.analysis_json.morphology || cachedRow.morphology || undefined,
        verifiedImageUrl: cachedRow.verified_image_url || top.imageUrl || undefined,
        plantnetScore: topScore,
        organsAnalyzed: organs,
        cachedFromCatalog: true,
      };
    } else {
      const systemPrompt = getLegalSystemPrompt(lang, location);
      const schemaPrompt = buildPlantAnalysisSchemaPrompt(
        top.scientificName,
        top.family,
        top.genus,
        top.commonNames,
        organs,
        lang,
      );

      const parts: any[] = [{ text: schemaPrompt }];
      for (const img of imageBuffers.slice(0, 3)) {
        parts.push({
          inline_data: {
            mime_type: img.type,
            data: uint8ToBase64(img.bytes),
          },
        });
      }

      const geminiUrl =
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;

      const geminiRes = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      });

      if (!geminiRes.ok) {
        const gErr = await geminiRes.text().catch(() => '');
        console.error('Gemini Vision HTTP error:', geminiRes.status, gErr);
        return jsonResponse(
          {
            code: 'UPSTREAM_ERROR',
            message: lang === 'en'
              ? `Could not enrich botanical details for ${top.scientificName}.`
              : `Identificamos ${top.scientificName}, pero no pudimos completar la ficha con Gemini. Reintenta.`,
          },
          502,
        );
      }

      const geminiData = await geminiRes.json();
      const rawText =
        geminiData?.candidates?.[0]?.content?.parts
          ?.map((p: any) => p?.text ?? '')
          .join('') ?? '';

      if (!rawText) {
        return jsonResponse(
          {
            code: 'UPSTREAM_ERROR',
            message: lang === 'en'
              ? 'Empty response from botanical enrichment service.'
              : 'Respuesta vacía del servicio botánico. Intenta de nuevo.',
          },
          502,
        );
      }

      const parsed = JSON.parse(extractJsonObject(rawText));
      analysis = {
        ...parsed,
        scientificName: top.scientificName,
        commonName: parsed.commonName || top.commonName,
        family: parsed.family || top.family,
        genus: parsed.genus || top.genus,
        scientificLinks:
          Array.isArray(parsed.scientificLinks) && parsed.scientificLinks.length >= 2
            ? parsed.scientificLinks
            : buildScientificLinks(top.scientificName),
        verifiedImageUrl: top.imageUrl || undefined,
        plantnetScore: topScore,
        organsAnalyzed: organs,
        cachedFromCatalog: false,
      };

      const { data: upserted } = await supabaseAdmin
        .from('plants_catalog')
        .upsert(
          {
            scientific_name: top.scientificName,
            scientific_name_normalized: normalizedName,
            lang,
            family: analysis.family || null,
            genus: analysis.genus || null,
            common_names: Array.from(
              new Set([analysis.commonName, ...(top.commonNames || [])].filter(Boolean)),
            ),
            morphology: analysis.morphology || {},
            analysis_json: analysis,
            verified_image_url: top.imageUrl || null,
            source_attribution: 'Pl@ntNet API + Gemini 2.5 Flash',
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'scientific_name_normalized,lang' },
        )
        .select('id')
        .maybeSingle();

      catalogId = upserted?.id ?? null;
    }

    await supabaseAdmin.from('scans').insert({
      user_id: userId,
      device_id: deviceId,
      scientific_name: top.scientificName,
      plant_catalog_id: catalogId,
      organs,
      plantnet_score: topScore,
      confidence_band: 'verified',
      top_candidates: candidates.slice(0, 3),
    });

    return jsonResponse({
      status: 'identified',
      cached: isCached,
      topScore,
      candidates: candidates.slice(0, 3),
      analysis,
      quota: consumedQuota ?? preQuota ?? null,
    });
  } catch (error: any) {
    console.error('identify-plant fatal error:', error);
    return jsonResponse(
      {
        code: 'UPSTREAM_ERROR',
        message: error?.message || 'Error interno en la identificación botánica.',
      },
      500,
    );
  }
});
