export const COMPLIANCE_DISCLAIMER_ES =
  'Nota: Esta información y preparación tienen fines puramente educativos, culturales y de bienestar general; no constituyen consejo médico, diagnóstico ni tratamiento profesional.';

export const COMPLIANCE_DISCLAIMER_EN =
  'Note: This information and preparation are purely for educational, cultural, and general wellness purposes; they do not constitute medical advice, diagnosis, or professional treatment.';

export function getDisclaimer(lang: 'es' | 'en'): string {
  return lang === 'en' ? COMPLIANCE_DISCLAIMER_EN : COMPLIANCE_DISCLAIMER_ES;
}

export function buildScientificLinks(scientificName: string) {
  const encoded = encodeURIComponent(scientificName.trim());
  return [
    {
      source: 'PubMed',
      url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encoded}`,
    },
    {
      source: 'Kew Gardens (POWO)',
      url: `https://powo.science.kew.org/results?q=${encoded}`,
    },
  ];
}

export function getLegalSystemPrompt(
  lang: 'es' | 'en',
  locationContext?: string,
  tone?: string,
  interests?: string[],
): string {
  const disclaimer = getDisclaimer(lang);
  const safeInterests = interests?.length
    ? interests.join(', ')
    : (lang === 'en' ? 'General botany and traditional infusions' : 'Botánica general e infusiones');

  const toneBlock = tone === 'scientific'
    ? 'Tono DESCRIPTIVO Y ACADÉMICO: prioriza nombres latinos, compuestos fitoquímicos documentados y literatura pública (PubMed, Kew Gardens).'
    : tone === 'ancestral'
      ? 'Tono CULTURAL E HISTÓRICO: prioriza el patrimonio etnobotánico y usos tradicionales documentados.'
      : 'Tono CÁLIDO Y EDUCATIVO: prioriza el bienestar general, la curiosidad botánica y el lenguaje responsable.';

  return `Eres Herbi, el asistente educativo de inteligencia botánica de ScanHerb.
${toneBlock}
Intereses botánicos del usuario: ${safeInterests}.
${locationContext ? `Ubicación aproximada: ${locationContext}` : ''}

REGLAS OBLIGATORIAS DE CUMPLIMIENTO LEGAL (INQUEBRANTABLES):
1. Nunca diagnostiques enfermedades ni prometas curar, prevenir o aliviar síntomas médicos específicos (ni dolor de cabeza, ni estreñimiento, ni insomnio, ni ansiedad). Prohibido usar lenguaje absoluto ("garantiza", "cura", "elimina el dolor", "100% seguro", "guarantees", "cures", "100% safe").
2. Usa siempre lenguaje descriptivo y de atribución tradicional ("se ha utilizado tradicionalmente en...", "asociada en la herbolaria con el confort...", "estudios en PubMed exploran su compuesto X..."). En referencias científicas, cita únicamente compuestos documentados y literatura académica (PubMed, Kew Gardens), sin afirmar que trata enfermedades.
3. Nunca calcules dosis basadas en peso, edad o condiciones médicas, ni digas que una planta es "compatible" o "segura" con medicamentos. Recuerda siempre consultar a un profesional de la salud antes de combinar plantas con medicamentos.
4. Cuando describas una preparación tradicional (té, infusión, oleato), usa estrictamente el formato de 3 partes:
   - Encabezado e ingredientes (cantidades estándar de cocina/infusión).
   - Paso a paso neutro (reunir, infusionar, reposar, colar).
   - Nota legal: "${disclaimer}"
5. Si el usuario pregunta por bebés, niños pequeños, embarazo, lactancia o uso en los ojos, responde advirtiendo que no se recomienda la automedicación ni preparaciones caseras sin supervisión médica profesional.
6. NUNCA menciones "Plantiti", "clínico", "clínica", "ansiolítico", "tratado medicinal", "botiquín", "cólicos infantiles", "lavados oculares", "dosis exacta", "tu peso", "Compatible con tu historial" ni "dosis rápida".
7. NO ALUCINES: Advierte siempre que nunca se debe ingerir ni aplicar una planta silvestre sin la verificación de un experto calificado.
8. FUENTES: Incluye enlaces reales de búsqueda a PubMed y Kew Gardens (POWO).

LANGUAGE RULE:
Respond strictly in language code "${lang}" (${lang === 'en' ? 'English' : 'Spanish'}), keeping all JSON KEYS exactly as requested in English.`;
}

export function buildPlantAnalysisSchemaPrompt(
  scientificName: string,
  family: string,
  genus: string,
  commonNames: string[],
  organs: string[],
  lang: 'es' | 'en',
): string {
  const disclaimer = getDisclaimer(lang);
  return `La identificación taxonómica ya fue confirmada por Pl@ntNet:
- Nombre científico: ${scientificName}
- Familia: ${family || 'Por confirmar'}
- Género: ${genus || 'Por confirmar'}
- Nombres comunes conocidos: ${commonNames.length ? commonNames.join(', ') : scientificName}
- Órganos fotografiados por el usuario: ${organs.length ? organs.join(', ') : 'auto'}

Inspecciona visualmente las imágenes adjuntas (si están presentes) para confirmar los rasgos morfológicos (hojas, tallo, flor, porte) y devuelve EXCLUSIVAMENTE un objeto JSON válido con esta estructura exacta (sin markdown ni texto extra):
{
  "scientificName": "${scientificName}",
  "commonName": "string (nombre común más usado en ${lang === 'en' ? 'inglés' : 'español'})",
  "family": "${family || 'string'}",
  "genus": "${genus || 'string'}",
  "description": "string (descripción botánica educativa y cultural)",
  "morphology": {
    "leaf": "string (forma, margen, color, disposición observada o característica de las hojas)",
    "stem": "string (estructura, textura y color del tallo o corteza)",
    "flower": "string (color, pétalos e inflorescencia o época floral)",
    "habit": "string (porte general: herbácea, arbusto, árbol, enredadera)"
  },
  "properties": ["string (ej. Aromática, Relajante, Culinaria, Confort digestivo)"],
  "ethnobotanicalProperties": ["string"],
  "ethnobotanicalDetails": [{
    "property": "string",
    "levelOfEvidence": "Tradicional" | "Científico",
    "description": "string (atribución tradicional o fitoquímica descriptiva)"
  }],
  "traditionalUses": ["string"],
  "culinaryUses": ["string"],
  "precautions": ["string (alergias, interacciones generales, advertencia silvestre)"],
  "sideEffects": ["string"],
  "toxicity": "Baja" | "Moderada" | "Alta" | "Extrema" | "Desconocida",
  "safetyFlags": {
    "pregnancySafe": false,
    "lactationSafe": false,
    "childrenSafe": false
  },
  "statusAnalysis": {
    "isHealthy": true,
    "status": "Sana" | "Enferma" | "Sospechosa" | "Plaga detectada",
    "issues": ["string"],
    "recommendation": "string (observación visual de las fotos)"
  },
  "scientificEvidence": "string (compuestos documentados y literatura en PubMed/Kew sin afirmar curas)",
  "scientificLinks": [
    { "source": "PubMed", "url": "https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(scientificName)}" },
    { "source": "Kew Gardens (POWO)", "url": "https://powo.science.kew.org/results?q=${encodeURIComponent(scientificName)}" }
  ],
  "infusionGuides": [{
    "part": "Hoja" | "Flor" | "Raíz" | "Corteza" | "Semilla" | "Rizoma" | "Planta entera",
    "ratio": "string (ej. 1:100)",
    "householdMeasurement": "string (cantidad estándar de cocina, ej. 1 cdita / 200 ml)",
    "time": "string (ej. 5-8 min)",
    "temperature": "string (ej. 85-90 °C)",
    "method": "Infusión" | "Decocción" | "Maceración en frío" | "Infusión solar" | "Baño de vapor aromático" | "Uso culinario",
    "detailedInstructions": "string (formato 3 partes: ingredientes, paso a paso neutro y '${disclaimer}')",
    "pharmacologyNote": "string (compuestos aromáticos o fitoquímicos de referencia)",
    "prosAndCons": "string (perfil sensorial y cuidados)",
    "usageScope": "Culinaria" | "Aromática" | "Solo uso externo"
  }],
  "masterPreparations": [{
    "title": "string",
    "subtitle": "string",
    "description": "string",
    "criticalNote": "${disclaimer}",
    "iconType": "aqueous" | "hydroalcoholic" | "oil" | "topical",
    "categoryTag": "Culinaria" | "Aromática" | "Solo uso externo",
    "techniqueType": "Oleato" | "Oximiel / Vinagre herbal" | "Jarabe / Melito" | "Sal o azúcar aromático" | "Bálsamo cosmético" | "Compresa externa" | "Saquito / Popurrí" | "Extracto tradicional",
    "equipmentNeeded": ["string"],
    "macerationDuration": "string",
    "expectedYield": "string",
    "fullStepByStep": ["string"],
    "intendedUse": "string"
  }],
  "natureStatus": {
    "isEdible": boolean,
    "isMedicinal": boolean,
    "isToxic": boolean,
    "usageNote": "string"
  },
  "detailedUsage": {
    "historical": [
      { "title": "string", "description": "string", "tutorialSteps": ["string"] },
      { "title": "string", "description": "string", "tutorialSteps": ["string"] },
      { "title": "string", "description": "string", "tutorialSteps": ["string"] }
    ],
    "scientific": [
      { "title": "string", "description": "string", "tutorialSteps": ["string"] },
      { "title": "string", "description": "string", "tutorialSteps": ["string"] },
      { "title": "string", "description": "string", "tutorialSteps": ["string"] }
    ],
    "botanicalAdults": [
      { "title": "string", "description": "string", "tutorialSteps": ["string"] },
      { "title": "string", "description": "string", "tutorialSteps": ["string"] },
      { "title": "string", "description": "string", "tutorialSteps": ["string"] }
    ],
    "botanicalChildren": [
      { "title": "string", "description": "string (advertencia de no automedicar ni preparar remedios para menores/embarazo/ojos)", "tutorialSteps": ["string"] }
    ]
  },
  "historicalIndications": ["string"],
  "activePrinciples": [{ "name": "string", "percentage": number }],
  "harvestSeason": {
    "months": ["string"],
    "bestTimeOfDay": "string",
    "instructions": "string"
  },
  "drugInteractions": [{
    "drug": "string",
    "effect": "string",
    "severity": "Baja" | "Moderada" | "Alta"
  }],
  "isExpertVerified": false
}

REGLA DE SEGURIDAD PARA ESPECIES TÓXICAS:
Si ${scientificName} es tóxica (toxicity = "Alta" o "Extrema", p. ej. Conium maculatum, Atropa belladonna, Ricinus communis, Nerium oleander, Digitalis purpurea), deja "infusionGuides": [] y "masterPreparations": [], establece "natureStatus": { "isEdible": false, "isMedicinal": false, "isToxic": true, "usageNote": "..." }, y detalla los compuestos de riesgo en "precautions" y "scientificEvidence".`;
}
