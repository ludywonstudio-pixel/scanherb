import OpenAI from 'openai';
import { PlantAnalysis, UserProfile, AlchemicalSynthesis, Ingredient, BotanicalRecipe, BotanicalMedicalAnalysis } from "../types";
import { checkCriticalToxicity, checkInteractions } from "./safetyService";
import {
  BOTANICAL_CATALOG,
  findPlantInCatalog,
  searchCatalogByPurpose,
  buildFallbackSynthesis,
  buildFallbackHerbiReply,
} from "./botanicalCatalog";

// API Configuration
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";
const DEEPSEEK_CHAT_MODEL = process.env.DEEPSEEK_CHAT_MODEL || "deepseek-chat";
const DEEPSEEK_VISION_MODEL = process.env.DEEPSEEK_VISION_MODEL || DEEPSEEK_CHAT_MODEL;

const isKeyValid = (key?: string) => {
  if (!key || key.trim() === '') return false;
  const k = key.toLowerCase();
  if (k.includes('****') || k.includes('your_key') || k === 'missing_key' || k === 'undefined' || k === 'null') return false;
  return true;
};

const openai = isKeyValid(DEEPSEEK_API_KEY) 
  ? new OpenAI({
      apiKey: DEEPSEEK_API_KEY,
      baseURL: DEEPSEEK_BASE_URL,
      dangerouslyAllowBrowser: true 
    })
  : null;

async function getChatCompletion(options: {
  messages: any[];
  response_format?: { type: "json_object" };
  model?: string;
  isVision?: boolean;
}) {
  const { messages, response_format, model, isVision } = options;

  try {
    const response = await fetch("/api/ai/chat-completion", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(options),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP error ${response.status}`);
    }

    const data = await response.json();
    let text = data.text || '';

    if (response_format?.type === 'json_object' && text) {
      const startChars = ['{', '['];
      const endChars = ['}', ']'];
      
      let firstIndex = -1;
      let lastIndex = -1;
      let charType = -1;

      for (let i = 0; i < startChars.length; i++) {
        const idx = text.indexOf(startChars[i]);
        if (idx !== -1 && (firstIndex === -1 || idx < firstIndex)) {
          firstIndex = idx;
          charType = i;
        }
      }

      if (firstIndex !== -1) {
        lastIndex = text.lastIndexOf(endChars[charType]);
        if (lastIndex !== -1) {
          text = text.slice(firstIndex, lastIndex + 1);
        }
      }
    }

    return text;
  } catch (error: any) {
    console.error("Client-side getChatCompletion Error:", error);
    
    if (openai) {
      try {
        const response = await openai.chat.completions.create({
          model: isVision ? DEEPSEEK_VISION_MODEL : (model || DEEPSEEK_CHAT_MODEL),
          messages,
          response_format
        });
        return response?.choices?.[0]?.message?.content;
      } catch (deepseekError: any) {
        console.warn("DeepSeek fallback also failed:", deepseekError);
      }
    }
    throw new Error(`Error en el Codex Alquímico: ${error.message}`);
  }
}

const COMPLIANCE_DISCLAIMER =
  'Nota: Esta información y preparación tienen fines puramente educativos, culturales y de bienestar general; no constituyen consejo médico, diagnóstico ni tratamiento profesional.';

const getSystemInstruction = (locationContext?: string, profile?: UserProfile, language: string = 'es') => {
  const safeInterests = profile?.interests?.length
    ? profile.interests.join(', ')
    : (profile?.wellbeingGoals?.length ? profile.wellbeingGoals.join(', ') : 'Botánica general e infusiones');

  const profileContext = profile ? `
PREFERENCIAS BOTÁNICAS DEL USUARIO:
- Nombre: ${profile.name}
- Intereses botánicos: ${safeInterests}.` : '';

  const toneContext = profile?.herbiTone === 'scientific'
    ? 'Tu tono es DESCRIPTIVO Y ACADÉMICO: Prioriza nombres latinos, compuestos fitoquímicos documentados y referencias públicas (PubMed, Kew Gardens).'
    : profile?.herbiTone === 'ancestral'
    ? 'Tu tono es CULTURAL E HISTÓRICO: Prioriza el patrimonio etnobotánico y usos tradicionales documentados.'
    : 'Tu tono es CÁLIDO Y EDUCATIVO: Prioriza el bienestar general, la curiosidad botánica y el lenguaje responsable.';

  return `Eres Herbi, el asistente educativo de inteligencia botánica de ScanHerb.
${toneContext}
${profileContext}
${locationContext ? `Ubicación aproximada del usuario: ${locationContext}` : ''}

REGLAS OBLIGATORIAS DE CUMPLIMIENTO LEGAL (INQUEBRANTABLES):
1. Nunca diagnostiques enfermedades ni prometas curar, prevenir o aliviar síntomas médicos específicos (ni dolor de cabeza, ni estreñimiento, ni insomnio, ni ansiedad). Prohibido usar lenguaje absoluto ("garantiza", "cura", "elimina el dolor", "100% seguro").
2. Usa siempre lenguaje descriptivo y de atribución tradicional ("se ha utilizado tradicionalmente en...", "asociada en la herbolaria con el confort...", "estudios en PubMed exploran su compuesto X..."). En referencias científicas, cita únicamente compuestos documentados (ej. apigenina) y literatura académica (PubMed, Kew Gardens), sin afirmar que trata enfermedades.
3. Nunca calcules dosis basadas en peso, edad o condiciones médicas, ni digas que una planta es "compatible" o "segura" con medicamentos. Recuerda siempre consultar a un profesional de la salud antes de combinar plantas con medicamentos.
4. Cuando describas una preparación tradicional (té, infusión, oleato), usa estrictamente este formato de 3 partes:
   - Encabezado e ingredientes (cantidades estándar de cocina/infusión).
   - Paso a paso neutro (reunir, infusionar, reposar, colar).
   - Nota legal: "${COMPLIANCE_DISCLAIMER}"
5. Si el usuario pregunta por bebés, niños pequeños, embarazo, lactancia o uso en los ojos, responde advirtiendo que no se recomienda la automedicación ni preparaciones caseras sin supervisión médica profesional.
6. NO ALUCINES: Si no estás seguro de la identificación, disminuye el 'confidenceValue' y advierte explícitamente que nunca se debe ingerir ni aplicar una planta silvestre sin la verificación de un experto calificado.
7. FUENTES: Prioriza enlaces reales a PubMed y Kew Gardens (POWO).

LANGUAGE RULE:
You MUST provide the entire JSON output (properties, descriptions, texts, notes, warnings, values etc.) strictly translated into the language corresponding to this code: ${language}. However, preserve the exact JSON KEYS as requested in English.`;
};

export const analyzePlantImage = async (base64Image: string, locationContext?: string, profile?: UserProfile, language: string = 'es'): Promise<PlantAnalysis> => {
  try {
    const content = await getChatCompletion({
      isVision: true,
      messages: [
        { role: "system", content: getSystemInstruction(locationContext, profile, language) },
        {
          role: "user",
          content: [
            { type: "text", text: `Identifica esta planta y devuelve un objeto JSON que siga estrictamente esta estructura:
{
  "scientificName": "string",
  "commonName": "string",
  "family": "string",
  "description": "string",
  "properties": ["string"],
  "ethnobotanicalProperties": ["string"],
  "ethnobotanicalDetails": [{ 
    "property": "string", 
    "levelOfEvidence": "Científico"|"Tradicional", 
    "levelOfEvidenceExplanation": "Explicación natural",
    "description": "Explicación de uso etnobotánico", 
    "sideEffects": ["string"], 
    "preparationTutorial": { "ingredients": ["string"], "tools": ["string"], "steps": [{ "step": number, "instruction": "string" }], "timeEstimate": "string" } 
  }],
  "traditionalUses": ["string"],
  "culinaryUses": ["string"],
  "precautions": ["string"],
  "sideEffects": ["string"],
  "toxicity": "Baja" | "Moderada" | "Alta" | "Extrema",
  "safetyFlags": { "pregnancySafe": boolean, "lactationSafe": boolean, "childrenSafe": boolean, "interactionAlert": boolean },
  "regionalConfidence": { "inRegion": boolean, "commonality": "string", "matchScore": number },
  "safetyVerification": { "isVerified": boolean, "databaseMatch": "string", "confidenceValue": number },
  "statusAnalysis": { "isHealthy": boolean, "status": "string", "issues": ["string"], "recommendation": "string" },
  "scientificEvidence": "string",
  "scientificLinks": [{ "source": "string", "url": "string", "pubmedId": "string" }],
  "infusionGuides": [{ 
    "part": "Hoja"|"Flor"|"Raíz"|"Corteza", 
    "ratio": "string", 
    "householdMeasurement": "string", 
    "time": "string", 
    "temperature": "string", 
    "method": "Infusión"|"Decocción", 
    "detailedInstructions": "string", 
    "pharmacologyNote": "string", 
    "prosAndCons": "string",
    "personalizedDosage": "Proporción tradicional general de cocina/infusión (no dosis médica)"
  }],
  "activePrinciples": [{ "name": "string", "percentage": number }],
  "masterPreparations": [
    { 
      "title": "string", 
      "subtitle": "string", 
      "description": "string", 
      "criticalNote": "string", 
      "iconType": "hydroalcoholic", 
      "equipmentNeeded": ["string"], 
      "materials": ["string"],
      "ingredients": ["string"],
      "macerationDuration": "string", 
      "expectedYield": "string", 
      "fullStepByStep": ["string"], 
      "intendedUse": "Propósito de bienestar",
      "tips": ["string"]
    }
  ],
  "natureStatus": {
    "isEdible": boolean,
    "isMedicinal": boolean,
    "isToxic": boolean,
    "usageNote": "string"
  },
  "traditionalDetails": [{ 
    "use": "string", 
    "history": "string", 
    "preparation": "string", 
    "caution": "string", 
    "modernTutorial": { "ingredients": ["string"], "tools": ["string"], "steps": [{ "step": number, "instruction": "string" }], "timeEstimate": "string" } 
  }],
  "detailedUsage": {
    "historical": [{ "title": "string", "description": "string", "tutorialSteps": ["string"] }, { "title": "string", "description": "string", "tutorialSteps": ["string"] }, { "title": "string", "description": "string", "tutorialSteps": ["string"] }],
    "scientific": [{ "title": "string", "description": "string", "tutorialSteps": ["string"] }, { "title": "string", "description": "string", "tutorialSteps": ["string"] }, { "title": "string", "description": "string", "tutorialSteps": ["string"] }],
    "botanicalAdults": [{ "title": "string", "description": "string", "tutorialSteps": ["string"] }, { "title": "string", "description": "string", "tutorialSteps": ["string"] }, { "title": "string", "description": "string", "tutorialSteps": ["string"] }],
    "botanicalChildren": [{ "title": "string", "description": "string", "tutorialSteps": ["string"] }, { "title": "string", "description": "string", "tutorialSteps": ["string"] }, { "title": "string", "description": "string", "tutorialSteps": ["string"] }]
  },
  "historicalIndications": ["string"],
  "clinicalData": {
    "pharmacodynamics": "string",
    "pharmacokinetics": "string",
    "clinicalTrialsSummary": "string",
    "contraindicationsDetailed": "string",
    "dosageByBodyWeight": "string",
    "ethnobotanicalValue": "string",
    "alternativeApplications": [
      {
        "title": "string",
        "category": "string",
        "description": "string",
        "ingredients": ["string"],
        "steps": ["string"],
        "edibleStatus": "Comestible"
      }
    ]
  },
  "harvestSeason": { "months": ["string"], "bestTimeOfDay": "string", "instructions": "string" },
  "regulatoryData": {
    "phEurMoisture": number, 
    "phEurAshes": number, 
    "phEurForeignMatter": number, 
    "derRatio": number, 
    "extractDoseMg": number
  },
  "isExpertVerified": boolean
}` },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`,
              },
            },
          ] as any,
        },
      ],
      response_format: { type: "json_object" }
    });

    if (!content) throw new Error("No hay respuesta de los servicios de IA");
    const analysis = JSON.parse(content) as PlantAnalysis;

    const criticalToxic = checkCriticalToxicity(analysis.scientificName);
    if (criticalToxic) {
      analysis.toxicity = criticalToxic.toxicityLevel;
      analysis.precautions = [...(analysis.precautions || []), `ALERTA CRÍTICA: ${criticalToxic.reason}`];
      analysis.safetyFlags = { pregnancySafe: false, lactationSafe: false, childrenSafe: false };
    }

    if (profile?.medications && profile.medications.length > 0) {
      const interactions = checkInteractions(profile.medications, analysis.commonName);
      if (interactions.length > 0) {
        analysis.precautions = [...(analysis.precautions || []), ...interactions];
      }
    }

    return analysis;
  } catch (error) {
    console.warn("Using local botanical catalog fallback for image analysis:", error);
    return { ...BOTANICAL_CATALOG[0] };
  }
};

export interface PlantNameSearchResult {
  isAmbiguous: boolean;
  analysis?: PlantAnalysis;
  candidates?: Array<{
    scientificName: string;
    commonName: string;
    description: string;
  }>;
}

export const analyzePlantByName = async (plantName: string, locationContext?: string, profile?: UserProfile, language: string = 'es'): Promise<PlantNameSearchResult> => {
  try {
    const content = await getChatCompletion({
      messages: [
        { 
          role: "system", 
          content: `${getSystemInstruction(locationContext, profile, language)}\n\nTAREA ESPECÍFICA: Analiza plantas por nombre. Si el nombre es ambiguo (ej: 'Menta'), marca 'isAmbiguous: true' y devuelve 'candidates'. Si es específico, devuelve 'analysis'.` 
        },
        {
          role: "user",
          content: [
            { type: "text", text: `Analiza "${plantName}". Devuelve JSON con esta estructura:
{
  "isAmbiguous": boolean,
  "analysis": {
    "scientificName": "string",
    "commonName": "string",
    "family": "string",
    "description": "string",
    "properties": ["string"],
    "ethnobotanicalProperties": ["string"],
    "ethnobotanicalDetails": [{ 
      "property": "string", 
      "levelOfEvidence": "Científico"|"Tradicional", 
      "levelOfEvidenceExplanation": "string",
      "description": "string", 
      "sideEffects": ["string"], 
      "preparationTutorial": { "ingredients": ["string"], "tools": ["string"], "steps": [{ "step": number, "instruction": "string" }], "timeEstimate": "string" } 
    }],
    "traditionalUses": ["string"],
    "traditionalDetails": [{ "use": string, "history": string, "preparation": string, "caution": string }],
    "culinaryUses": ["string"],
    "precautions": ["string"],
    "sideEffects": ["string"],
    "toxicity": "Baja" | "Moderada" | "Alta" | "Extrema",
    "safetyFlags": { "pregnancySafe": boolean, "lactationSafe": boolean, "childrenSafe": boolean, "interactionAlert": boolean },
    "regionalConfidence": { "inRegion": boolean, "commonality": "string", "matchScore": number },
    "safetyVerification": { "isVerified": boolean, "databaseMatch": "string", "confidenceValue": number },
    "scientificEvidence": "string",
    "scientificLinks": [{ "source": "string", "url": "string" }],
    "infusionGuides": [{ 
      "part": "Hoja"|"Flor"|"Raíz"|"Corteza", 
      "ratio": "string", 
      "householdMeasurement": "string", 
      "time": "string", 
      "temperature": "string", 
      "method": "Infusión"|"Decocción", 
      "detailedInstructions": "string", 
      "pharmacologyNote": "string", 
      "prosAndCons": "string"
    }],
    "activePrinciples": [{ "name": "string", "percentage": number }],
    "masterPreparations": [
      { 
        "title": "string", 
        "subtitle": "string", 
        "description": "string", 
        "criticalNote": "string", 
        "iconType": "hydroalcoholic", 
        "equipmentNeeded": ["string"], 
        "macerationDuration": "string", 
        "expectedYield": "string", 
        "fullStepByStep": ["string"], 
        "intendedUse": "string"
      }
    ],
    "natureStatus": { "isEdible": boolean, "isMedicinal": boolean, "isToxic": boolean, "usageNote": "string" },
    "detailedUsage": {
      "historical": [
        { "title": "Infusión Tradicional en la Cultura", "description": "Cómo diversas culturas preparaban esta especie como bebida aromática tradicional.", "tutorialSteps": ["Reunir material vegetal seco e identificado...", "Verter agua caliente y reposar...", "Colar antes de servir. Nota: referencia cultural, no consejo médico."] },
        { "title": "Uso en Aromaterapia Histórica", "description": "Referencias documentadas sobre su aroma en tradiciones populares.", "tutorialSteps": ["Preparar material seco...", "Usar en saquitos o infusión ambiental...", "Nota: referencia educativa general."] },
        { "title": "Presencia en la Herbolaria Clásica", "description": "Menciones históricas en compendios botánicos antiguos.", "tutorialSteps": ["Documentación histórica...", "Registro taxonómico...", "Nota: fines puramente educativos."] }
      ],
      "scientific": [
        { "title": "Compuestos Fitoquímicos Documentados", "description": "Literatura académica (PubMed) describe los compuestos naturales presentes en esta especie.", "tutorialSteps": ["Identificación de compuestos principales...", "Revisión bibliográfica en PubMed...", "Clasificación botánica en Kew Gardens..."] },
        { "title": "Estudios Exploratorios en Literatura", "description": "Publicaciones académicas exploran sus características químicas sin afirmar tratamiento de enfermedades.", "tutorialSteps": ["Consulta de literatura revisada por pares...", "Nota: evidencia exploratoria, no consejo médico..."] },
        { "title": "Consideraciones de Seguridad y Precaución", "description": "Advertencias documentadas sobre alergias y posibles interacciones.", "tutorialSteps": ["Revisar toxicidad documentada...", "Consultar siempre a un profesional antes de combinar plantas con medicamentos..."] }
      ],
      "botanicalAdults": [
        { "title": "Infusión Tradicional de Cocina", "description": "Guía general de preparación estándar de infusión.", "tutorialSteps": ["Ingredientes: 1 cucharadita seca por taza (200ml)...", "Infusionar 5-7 min tapado y colar...", "Nota: referencia tradicional, no dosis médica."] },
        { "title": "Uso Aromático General", "description": "Referencia cultural para disfrutar su aroma.", "tutorialSteps": ["Colocar en recipiente limpio...", "Infusionar con agua caliente...", "Ventilar el ambiente y suspender ante molestia."] },
        { "title": "Uso Culinario Tradicional", "description": "Aplicación habitual en gastronomía cuando la especie es comestible.", "tutorialSteps": ["Verificar especie con experto...", "Integrar en cantidades culinarias...", "Nota: fines educativos y culturales."] }
      ],
      "botanicalChildren": [
        { "title": "Advertencia para Infantes y Embarazo", "description": "No se recomienda la automedicación ni preparaciones caseras para bebés, niños pequeños, embarazo, lactancia o uso ocular sin supervisión médica profesional.", "tutorialSteps": ["Consultar siempre al pediatra o profesional de la salud.", "No realizar preparaciones caseras para bebés o los ojos."] }
      ]
    },
    "regulatoryData": {
      "phEurMoisture": number, 
      "phEurAshes": number, 
      "phEurForeignMatter": number, 
      "derRatio": number, 
      "extractDoseMg": number
    }
  },
  "candidates": [ { "scientificName": string, "commonName": string, "description": string } ]
}
Nota: El campo "analysis" es NULO si "isAmbiguous" es true. El campo "candidates" es NULO si "isAmbiguous" es false.` }
          ]
        },
      ],
      response_format: { type: "json_object" }
    });

    if (!content) throw new Error("No hay respuesta de los servicios de IA");
    const result = JSON.parse(content);

    if (result.analysis) {
      const analysis = result.analysis as PlantAnalysis;
      const criticalToxic = checkCriticalToxicity(analysis.scientificName);
      if (criticalToxic) {
        analysis.toxicity = criticalToxic.toxicityLevel;
        analysis.precautions = [...(analysis.precautions || []), `ALERTA CRÍTICA: ${criticalToxic.reason}`];
        analysis.safetyFlags = { pregnancySafe: false, lactationSafe: false, childrenSafe: false };
      }

      if (profile?.medications && profile.medications.length > 0) {
        const interactions = checkInteractions(profile.medications, analysis.commonName);
        if (interactions.length > 0) {
          analysis.precautions = [...(analysis.precautions || []), ...interactions];
        }
      }
      result.analysis = analysis;
    }

    return result as PlantNameSearchResult;
  } catch (error) {
    console.warn("Using local botanical catalog fallback for name search:", error);
    const match = findPlantInCatalog(plantName);
    if (match) {
      return { isAmbiguous: false, analysis: { ...match } };
    }
    return {
      isAmbiguous: true,
      candidates: BOTANICAL_CATALOG.filter((p) => p.toxicity !== 'Extrema').slice(0, 4).map((p) => ({
        scientificName: p.scientificName,
        commonName: p.commonName,
        description: p.description,
      })),
    };
  }
};

export const searchPlantsBySymptom = async (symptom: string, locationContext?: string, profile?: UserProfile, language: string = 'es'): Promise<PlantAnalysis[]> => {
  const locationPrompt = locationContext ? `Ubicación: ${locationContext}.` : '';
  const safetyPrompt = profile ? `Restricciones: ${profile.medications.join(', ')}.` : '';
  
  try {
    const content = await getChatCompletion({
      messages: [
        { role: "system", content: getSystemInstruction(locationContext, profile, language) },
        { 
          role: "user", 
          content: `${locationPrompt}
          TAREA: Sugiere 3 plantas asociadas tradicionalmente en la literatura botánica y cultural con el interés en: "${symptom}".
          Usa exclusivamente lenguaje descriptivo y de atribución tradicional ("se asocia tradicionalmente con..."), sin afirmar que trata ni alivia enfermedades.
          Devuelve un JSON con clave "plants" conteniendo un array de objetos PlantAnalysis.`
        }
      ],
      response_format: { type: "json_object" }
    });

    try {
      const data = JSON.parse(content || '{"plants": []}');
      const plants = data.plants || [] as PlantAnalysis[];

      return plants.map((p: PlantAnalysis) => {
        const criticalToxic = checkCriticalToxicity(p.scientificName);
        if (criticalToxic) {
          p.toxicity = criticalToxic.toxicityLevel;
          p.precautions = [...(p.precautions || []), `ALERTA CRÍTICA: ${criticalToxic.reason}`];
          p.safetyFlags = { pregnancySafe: false, lactationSafe: false, childrenSafe: false };
        }
        if (profile?.medications) {
          const interactions = checkInteractions(profile.medications, p.commonName);
          if (interactions.length > 0) {
            p.precautions = [...(p.precautions || []), ...interactions];
          }
        }
        return p;
      });
    } catch (e) {
      console.error("Failed to parse search results:", content);
      return [];
    }
  } catch (error) {
    console.warn("Using local botanical catalog fallback for purpose search:", error);
    return searchCatalogByPurpose(symptom);
  }
};

export const getHerbiAdvice = async (history: any[], profile: UserProfile, locationContext?: string, language: string = 'es'): Promise<string> => {
  try {
    const content = await getChatCompletion({
      messages: [
        { role: "system", content: getSystemInstruction(locationContext, profile, language) },
        { 
          role: "user", 
          content: `Genera un consejo proactivo corto sobre bienestar natural e historia botánica. Asegurate de responder en el idioma: ${language}`
        }
      ]
    });
    const disclaimer = `\n\n*${COMPLIANCE_DISCLAIMER}*`;
    return (content || "Hoy es un buen día para observar la naturaleza.") + disclaimer;
  } catch (error) {
    console.warn("Using local fallback for Herbi advice:", error);
    return `Hoy puedes explorar el perfil aromático de la **Lavanda** (*Lavandula angustifolia*) o la **Manzanilla** (*Matricaria chamomilla*) y descubrir sus referencias públicas en PubMed y Kew Gardens.\n\n*${COMPLIANCE_DISCLAIMER}*`;
  }
};

export const getEndemicPlants = async (location: string, profile: UserProfile, language: string = 'es'): Promise<PlantAnalysis[]> => {
  try {
    const content = await getChatCompletion({
      messages: [
        { role: "system", content: getSystemInstruction(location, profile, language) },
        { 
          role: "user", 
          content: `Basado en la ubicación "${location}", identifica 5 plantas medicinales endémicas o muy comunes en la región. Devuelve un JSON con clave "plants" conteniendo un array de objetos PlantAnalysis (estilo abreviado pero con commonName, scientificName y description). Asegurate de traducir la respuesta a: ${language}`
        }
      ],
      response_format: { type: "json_object" }
    });

    const data = JSON.parse(content || '{"plants": []}');
    return data.plants || [];
  } catch (error) {
    console.error("Error fetching endemic plants:", error);
    return [];
  }
};

export const getGuardianResponse = async (message: string, guardian: any, profile: UserProfile, language: string = 'es'): Promise<string> => {
  try {
    const content = await getChatCompletion({
      messages: [
        { 
          role: "system", 
          content: `${getSystemInstruction(undefined, profile, language)}\n\nEres ${guardian.name}, guía botánico educativo. Responde con tono sereno y responsable.` 
        },
        { role: "user", content: message }
      ]
    });
    const disclaimer = `\n\n*${COMPLIANCE_DISCLAIMER}*`;
    return (content || "Los hilos de la naturaleza son complejos.") + disclaimer;
  } catch (error) {
    return "Mi conexión se ha nublado...";
  }
};

export const getHerbiChatResponse = async (messages: {role: 'user' | 'assistant', content: string}[], profile: UserProfile, locationContext?: string, language: string = 'es'): Promise<string> => {
  try {
    const formattedMessages = messages.map(m => ({
      role: m.role === 'assistant' ? 'assistant' as const : 'user' as const,
      content: m.content
    }));

    const content = await getChatCompletion({
      messages: [
        { role: "system", content: getSystemInstruction(locationContext, profile, language) + `\nResponde en el idioma correspondiente al código: ${language}` },
        ...formattedMessages
      ]
    });
    const disclaimer = `\n\n*${COMPLIANCE_DISCLAIMER}*`;
    return (content || "Los hilos de la naturaleza son complejos. ¿En qué más puedo ayudarte?") + disclaimer;
  } catch (error) {
    console.warn("Using local fallback for Herbi chat:", error);
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
    return buildFallbackHerbiReply(lastUser);
  }
};

export const synthesizeAlchemicalFormula = async (goal: string, plant: string, vehicle: string, profile: UserProfile, language: string = 'es'): Promise<AlchemicalSynthesis & { ingredients: Ingredient[] }> => {
  try {
    const content = await getChatCompletion({
      messages: [
        { 
          role: "system", 
          content: `${getSystemInstruction(undefined, profile, language)}\n\nTAREA: Propón una combinación aromática o infusión tradicional de referencia siguiendo estrictamente el formato de 3 partes (ingredientes estándar de cocina, paso a paso neutro, nota legal). Estructura el JSON con las claves: formulaName, basePlant, activeCompounds (lista), extractionRatio, macerationTime, dosageInstructions, safetyCautions (lista), scientificNote, ingredients (lista de objetos con item y quantity).`
        },
        { 
          role: "user", 
          content: `Explora una combinación tradicional para el tema: "${goal}". Planta principal: ${plant}. Vehículo: ${vehicle}.`
        }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(content || '{}');
  } catch (error) {
    console.warn("Using local fallback for botanical combination:", error);
    return buildFallbackSynthesis(goal, plant, vehicle);
  }
};

export const getBotanicalMedicalAnalysis = async (plantName: string, language: string = 'es'): Promise<BotanicalMedicalAnalysis> => {
  try {
    const content = await getChatCompletion({
      messages: [
        {
          role: "system",
          content: `${getSystemInstruction(undefined, undefined, language)}

TAREA: Para la planta "${plantName}", genera un JSON con referencias generales de preparación tradicional e histórica basadas en las siguientes categorías:
1. USO INTERNO: Infusiones tradicionales, Decocciones de referencia.
2. USO EXTERNO: Referencias históricas de aromaterapia o baños aromáticos.
3. USOS CULINARIOS Y AROMÁTICOS: Condimentos, Aromaterapia.

Reglas obligatorias:
- Si una categoría NO es viable o es peligrosa para la planta, escribe "no_aplicable" y explica la precaución en 'advertencias_seguridad'.
- Cada preparación DEBE seguir el formato de 3 partes: (1) Encabezado e ingredientes estándar de cocina/infusión, (2) Paso a paso neutro (reunir, infusionar, reposar, colar), (3) Nota legal: "${COMPLIANCE_DISCLAIMER}".
- Nunca calcules dosis médicas por peso, edad ni condición.
- Responde en el idioma de código: ${language} respetando las claves JSON exactas.

Formato de salida JSON requerido:
{
  "planta": {
    "nombre_comun": "string",
    "nombre_cientifico": "string",
    "advertencias_seguridad": "string"
  },
  "preparaciones_disponibles": [
    {
      "categoria": "USO INTERNO" | "USO EXTERNO" | "USOS CULINARIOS Y AROMÁTICOS",
      "tipo_metodo": "string",
      "sintomas_que_alivia": ["string"],
      "receta_paso_a_paso": "string",
      "dosis_recomendada": "string",
      "tiempo_conservacion": "string"
    }
  ]
}`
        },
        {
          role: "user",
          content: `Planta escaneada a procesar: ${plantName}`
        }
      ],
      response_format: { type: "json_object" }
    });

    if (!content) throw new Error("No hay respuesta del motor botánico y médico");
    return JSON.parse(content) as BotanicalMedicalAnalysis;
  } catch (error) {
    console.warn("Using local fallback for botanical preparations:", error);
    const match = findPlantInCatalog(plantName) || BOTANICAL_CATALOG[0];
    return {
      planta: {
        nombre_comun: match.commonName,
        nombre_cientifico: match.scientificName,
        advertencias_seguridad: (match.precautions || []).join(' ') || COMPLIANCE_DISCLAIMER,
      },
      preparaciones_disponibles: (match.infusionGuides || []).map((g) => ({
        categoria: 'USO INTERNO',
        tipo_metodo: `${g.method} tradicional de ${g.part}`,
        sintomas_que_alivia: match.properties.slice(0, 3),
        receta_paso_a_paso: g.detailedInstructions,
        dosis_recomendada: g.householdMeasurement,
        tiempo_conservacion: 'Consumir en el día (referencia culinaria).',
      })),
    };
  }
};

