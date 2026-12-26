import { PlantAnalysis, UserProfile } from '../types';
import { calculateWeightFactor, detectPlantMorfology, gramsToPieces, piecesToGrams } from './botanicalConverter';

export const FIXED_LEGAL_NOTE =
  'Nota: Esta información y preparación tienen fines puramente educativos, culturales y de bienestar general; no constituyen consejo médico, diagnóstico ni tratamiento profesional.';

// --- UTF-8 Safe Profile Encoding / Decoding (fixes localStorage InvalidCharacterError) ---
const xorBytes = (bytes: Uint8Array, salt: string): Uint8Array => {
  const saltBytes = new TextEncoder().encode(salt);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[i] = bytes[i] ^ saltBytes[i % saltBytes.length];
  }
  return out;
};

export const encodeProfilePayload = (json: string, salt: string): string => {
  const rawBytes = new TextEncoder().encode(json);
  const masked = xorBytes(rawBytes, salt);
  let binary = '';
  for (let i = 0; i < masked.length; i++) {
    binary += String.fromCharCode(masked[i]);
  }
  return `v3:${btoa(binary)}`;
};

export const decodeProfilePayload = (encoded: string, salt: string): string => {
  if (encoded.startsWith('v3:')) {
    const binary = atob(encoded.slice(3));
    const masked = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      masked[i] = binary.charCodeAt(i);
    }
    const rawBytes = xorBytes(masked, salt);
    return new TextDecoder().decode(rawBytes);
  }
  // Legacy Latin1 XOR fallback
  const decoded = atob(encoded);
  return decoded
    .split('')
    .map((char, i) => String.fromCharCode(char.charCodeAt(0) ^ salt.charCodeAt(i % salt.length)))
    .join('');
};

// --- Phase 1: Culinary Portion Scaler ---
export interface PortionPreset {
  id: 'cup1' | 'cup2' | 'teapot' | 'pitcher';
  label: string;
  volumeLabel: string;
  waterMl: number;
  multiplier: number;
}

export const PORTION_PRESETS: PortionPreset[] = [
  { id: 'cup1', label: '1 taza', volumeLabel: '200 ml', waterMl: 200, multiplier: 1 },
  { id: 'cup2', label: '2 tazas', volumeLabel: '400 ml', waterMl: 400, multiplier: 2 },
  { id: 'teapot', label: 'Tetera 1 L', volumeLabel: '1000 ml', waterMl: 1000, multiplier: 5 },
  { id: 'pitcher', label: 'Jarra fría', volumeLabel: '1.5 L', waterMl: 1500, multiplier: 7.5 },
];

const formatAmount = (val: number): string => {
  if (Number.isInteger(val)) return String(val);
  return val.toFixed(1).replace(/\.0$/, '');
};

/**
 * Scales household culinary measurements purely for cooking/infusion convenience.
 * Never performs biometric or medical dosing calculations.
 */
export const scaleIngredientText = (
  text: string,
  multiplier: number,
  state: 'dry' | 'fresh',
  scientificName = '',
  commonName = ''
): string => {
  const safeMult = Math.max(0.25, multiplier || 1);
  const freshRatio = calculateWeightFactor(state) / calculateWeightFactor('dry');
  const morph = detectPlantMorfology(scientificName, commonName);
  const pieceWord = morph.type === 'flower_buds' ? 'flores' : 'hojas';

  let out = text;

  if (safeMult !== 1) {
    out = out.replace(/\bpor\s+taza\s*\(/gi, 'para ');
    if (text.toLowerCase().includes('por taza (')) {
      out = out.replace(/\)\s*$/, '');
    }
  }

  // Scale milliliters / liters
  out = out.replace(/(\d+(?:[.,]\d+)?)\s*(ml|mililitros?)\b/gi, (_m, numStr) => {
    const val = parseFloat(String(numStr).replace(',', '.')) * safeMult;
    if (val >= 1000) {
      return `${formatAmount(val / 1000)} L (${Math.round(val)} ml)`;
    }
    return `${Math.round(val)} ml`;
  });

  // Scale grams with dry/fresh conversion
  out = out.replace(/(\d+(?:[.,]\d+)?)\s*(g|gr|gramos?)\b/gi, (_m, numStr) => {
    const base = parseFloat(String(numStr).replace(',', '.'));
    const adjusted = parseFloat((base * safeMult * freshRatio).toFixed(1));
    const pieces = gramsToPieces(adjusted, scientificName, commonName, state);
    const stateLabel = state === 'fresh' ? 'frescos' : 'secos';
    return `${formatAmount(adjusted)} g ${stateLabel} (~${pieces} ${pieceWord})`;
  });

  // Scale fractional or numeric teaspoons / tablespoons
  out = out.replace(
    /(1\/2|½|\d+(?:[.,]\d+)?)\s*(cucharaditas?|cdtas?|cucharadas?|cdas?)\b/gi,
    (_m, numStr, unitWord) => {
      const base = numStr === '1/2' || numStr === '½' ? 0.5 : parseFloat(String(numStr).replace(',', '.'));
      const total = base * safeMult;
      const rounded = total < 1 ? total.toFixed(1).replace(/\.0$/, '') : formatAmount(Math.round(total * 2) / 2);
      const isTablespoon = /cucharada|cda/i.test(unitWord);
      const singular = isTablespoon ? 'cucharada' : 'cucharadita';
      const plural = isTablespoon ? 'cucharadas' : 'cucharaditas';
      return `${rounded} ${parseFloat(rounded) === 1 ? singular : plural}`;
    }
  );

  // Scale leaf/slice counts
  out = out.replace(/(\d+(?:[–-]\d+)?)\s*(hojas?\s+frescas?|rodajas?\s+finas?|ramitas?\s+pequeñas?)\b/gi, (_m, numStr, unit) => {
    if (String(numStr).includes('–') || String(numStr).includes('-')) {
      const parts = String(numStr).split(/[–-]/).map((n) => Math.max(1, Math.round(parseFloat(n) * safeMult)));
      return `${parts[0]}–${parts[1]} ${unit}`;
    }
    const scaled = Math.max(1, Math.round(parseFloat(numStr) * safeMult));
    return `${scaled} ${unit}`;
  });

  return out;
};

// --- Phase 1: Profile Allergen Detection ---
export const detectProfileAllergenMatches = (
  ingredientText: string,
  plant: Pick<PlantAnalysis, 'commonName' | 'scientificName' | 'family'>,
  userProfile?: UserProfile
): string[] => {
  if (!userProfile) return [];
  const profileFlags = [
    ...(userProfile.allergies || []),
    ...(userProfile.botanicalSensitivities || []),
  ]
    .map((s) => s.trim())
    .filter(Boolean);

  if (profileFlags.length === 0) return [];

  const haystack = [
    ingredientText,
    plant.commonName || '',
    plant.scientificName || '',
    plant.family || '',
  ]
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const matches: string[] = [];
  for (const flag of profileFlags) {
    const normFlag = flag
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (normFlag.length >= 2 && haystack.includes(normFlag)) {
      matches.push(flag);
    }
  }
  return Array.from(new Set(matches));
};

// --- Phase 1: Visual Temperature Cues (without thermometer) ---
export const getDefaultTempVisualCue = (temperature?: string, method?: string): string => {
  const m = (method || '').toLowerCase();
  const t = (temperature || '').toLowerCase();
  if (m.includes('frío') || m.includes('frio') || t.includes('ambiente') || t.includes('frí')) {
    return 'Agua fría o a temperatura ambiente: sin calor; reposar en refrigeración o sombra.';
  }
  if (m.includes('solar')) {
    return 'Temperatura solar tibia: dejar el frasco tapado al sol suave durante varias horas.';
  }
  if (t.includes('100') || t.includes('95') || m.includes('decocción') || m.includes('vapor')) {
    return 'Hervor suave (~95–100 °C): burbujas constantes y vapor abundante.';
  }
  if (t.includes('80')) {
    return 'Ojos de camarón (~80 °C): burbujas pequeñas en el fondo antes de subir.';
  }
  return 'Antes de romper hervor (~85–90 °C): vapor ligero y burbujas medianas en la base; apagar el fuego antes de hervir.';
};

// --- Phase 1: Soft Web Audio API Timer Chime ---
export const playGentleTimerChime = (): void => {
  try {
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const freqs = [523.25, 659.25]; // Soft C5 -> E5 bell
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);
      gain.gain.setValueAtTime(0.001, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.22 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.22 + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 1.2);
    });
  } catch {
    // Audio playback unavailable or blocked by autoplay policy
  }
};

// --- Phase 2: Artisanal Ratio Calculator (Scale & Leaf/Flower Count Modes) ---
export const formatHouseholdLiquidVolume = (ml: number): string => {
  const safeMl = Math.max(0, Math.round(ml));
  if (safeMl < 45) {
    const tbsp = Math.max(1, Math.round(safeMl / 15));
    return `~${tbsp} ${tbsp === 1 ? 'cucharada' : 'cucharadas'} (${safeMl} ml)`;
  }
  const cups = safeMl / 200;
  if (cups < 0.7) return `~1/2 taza (${safeMl} ml)`;
  if (cups < 1.25) return `~1 taza (${safeMl} ml)`;
  const roundedCups = Math.round(cups * 2) / 2;
  return `~${formatAmount(roundedCups)} tazas (${safeMl} ml)`;
};

export const calculateArtisanalRatio = (
  dryGrams: number,
  ratioDenominator: number
): { dryGrams: number; liquidMl: number; ratioLabel: string; householdLiquid: string } => {
  const safeGrams = Math.max(0.5, Number.isFinite(dryGrams) ? dryGrams : 1);
  const safeDenom = Math.max(1, Number.isFinite(ratioDenominator) ? ratioDenominator : 5);
  const liquidMl = Math.max(15, Math.round(safeGrams * safeDenom));
  return {
    dryGrams: parseFloat(safeGrams.toFixed(1)),
    liquidMl,
    ratioLabel: `1:${safeDenom}`,
    householdLiquid: formatHouseholdLiquidVolume(liquidMl),
  };
};

export const calculateArtisanalRatioByPieces = (params: {
  pieces: number;
  state: 'dry' | 'fresh';
  scientificName?: string;
  commonName?: string;
  ratioDenominator: number;
}): {
  pieces: number;
  estimatedGrams: number;
  dryEquivalentGrams: number;
  liquidMl: number;
  ratioLabel: string;
  householdLiquid: string;
  unitLabel: string;
} => {
  const safePieces = Math.max(1, Math.round(Number.isFinite(params.pieces) ? params.pieces : 1));
  const sci = params.scientificName || '';
  const cn = params.commonName || '';
  const morph = detectPlantMorfology(sci, cn);
  const estimatedGrams = Math.max(0.1, piecesToGrams(safePieces, sci, cn, params.state));
  const dryEquivalentGrams = Math.max(
    0.5,
    parseFloat((params.state === 'fresh' ? estimatedGrams / 4 : estimatedGrams).toFixed(1))
  );
  const ratio = calculateArtisanalRatio(dryEquivalentGrams, params.ratioDenominator);
  return {
    pieces: safePieces,
    estimatedGrams: parseFloat(estimatedGrams.toFixed(1)),
    dryEquivalentGrams: ratio.dryGrams,
    liquidMl: ratio.liquidMl,
    ratioLabel: ratio.ratioLabel,
    householdLiquid: ratio.householdLiquid,
    unitLabel: morph.type === 'flower_buds' ? 'flores' : 'hojas',
  };
};

// --- Phase 3: Shareable 3-Part Preparation Text ---
export const formatPreparationShareText = (params: {
  plantCommonName: string;
  plantScientificName: string;
  title: string;
  method: string;
  usageScope?: string;
  ingredients: string[];
  steps: string[];
}): string => {
  const header = `ScanHerb • ${params.title}\nEspecie: ${params.plantCommonName} (${params.plantScientificName})\nMétodo: ${params.method}${params.usageScope ? ` • Categoría: ${params.usageScope}` : ''}`;
  const ingList = params.ingredients.map((i) => `- ${i}`).join('\n');
  const stepList = params.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n');
  return `${header}\n\n1. Ingredientes de referencia:\n${ingList}\n\n2. Paso a paso:\n${stepList}\n\n3. ${FIXED_LEGAL_NOTE}`;
};

// --- Parse duration helper for timers ---
export const parseMinutesFromDuration = (timeText?: string): number => {
  if (!timeText) return 5;
  const match = timeText.match(/(\d+)/);
  if (!match) return 5;
  const num = parseInt(match[1], 10);
  if (/hora|hr|\bh\b/i.test(timeText)) {
    return Math.min(240, num * 60);
  }
  return Math.max(1, Math.min(180, num));
};
