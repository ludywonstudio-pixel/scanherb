import {
  PlantAnalysis,
  UserProfile,
  AlchemicalSynthesis,
  Ingredient,
  BotanicalMedicalAnalysis,
  CapturedPlantPhoto,
  PlantIdentifyResponse,
  PlantIdentifyCandidate,
  ScanQuotaStatus,
} from '../types';
import { checkCriticalToxicity, checkInteractions } from './safetyService';
import {
  supabase,
  supabaseUrl,
  supabaseAnonKey,
  isSupabaseConfigured,
  getOrCreateDeviceId,
} from '../lib/supabase';

export type PlantScanErrorCode =
  | 'NETWORK_OFFLINE'
  | 'LOW_CONFIDENCE'
  | 'NOT_A_PLANT'
  | 'QUOTA_EXCEEDED'
  | 'BACKEND_UNCONFIGURED'
  | 'UPSTREAM_ERROR';

export class PlantScanError extends Error {
  code: PlantScanErrorCode;
  quota?: ScanQuotaStatus | null;
  candidates?: PlantIdentifyCandidate[];
  topScore?: number;

  constructor(
    code: PlantScanErrorCode,
    message: string,
    extra?: {
      quota?: ScanQuotaStatus | null;
      candidates?: PlantIdentifyCandidate[];
      topScore?: number;
    },
  ) {
    super(message);
    this.name = 'PlantScanError';
    this.code = code;
    this.quota = extra?.quota ?? null;
    this.candidates = extra?.candidates;
    this.topScore = extra?.topScore;
  }
}

const COMPLIANCE_DISCLAIMER =
  'Nota: Esta información y preparación tienen fines puramente educativos, culturales y de bienestar general; no constituyen consejo médico, diagnóstico ni tratamiento profesional.';

const resolveEffectivePlanTier = (
  profile?: UserProfile,
): 'free' | 'pro_monthly' | 'pro_annual' | 'pro_family' | 'founder' => {
  if (!profile) return 'free';
  if (
    profile.planTier === 'pro_monthly' ||
    profile.planTier === 'pro_annual' ||
    profile.planTier === 'pro_family' ||
    profile.planTier === 'founder'
  ) {
    return profile.planTier;
  }
  return profile.subscriptionStatus === 'premium' ? 'pro_monthly' : 'free';
};

const getAuthHeaders = async (): Promise<Record<string, string>> => {
  const headers: Record<string, string> = {
    apikey: supabaseAnonKey,
  };
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    headers.Authorization = `Bearer ${token || supabaseAnonKey}`;
  } catch {
    headers.Authorization = `Bearer ${supabaseAnonKey}`;
  }
  return headers;
};

const ensureBackendReady = () => {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new PlantScanError(
      'NETWORK_OFFLINE',
      'No tienes conexión a internet. Conéctate para identificar plantas con Pl@ntNet y Gemini.',
    );
  }
  if (!isSupabaseConfigured) {
    throw new PlantScanError(
      'BACKEND_UNCONFIGURED',
      'El servicio de identificación aún no está vinculado a Supabase (faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en el build).',
    );
  }
};

const applyLocalSafetyGuards = (
  analysis: PlantAnalysis,
  profile?: UserProfile,
): PlantAnalysis => {
  const safe: PlantAnalysis = {
    ...analysis,
    precautions: [...(analysis.precautions || [])],
  };

  const criticalToxic = checkCriticalToxicity(safe.scientificName);
  if (criticalToxic) {
    safe.toxicity = criticalToxic.toxicityLevel;
    safe.precautions = [
      ...safe.precautions,
      `ALERTA CRÍTICA: ${criticalToxic.reason}`,
    ];
    safe.safetyFlags = {
      pregnancySafe: false,
      lactationSafe: false,
      childrenSafe: false,
    };
    safe.infusionGuides = [];
    safe.masterPreparations = [];
    safe.natureStatus = {
      isEdible: false,
      isMedicinal: false,
      isToxic: true,
      usageNote: criticalToxic.reason,
    };
  }

  if (profile?.medications && profile.medications.length > 0) {
    const interactions = checkInteractions(profile.medications, safe.commonName);
    if (interactions.length > 0) {
      safe.precautions = [...safe.precautions, ...interactions];
    }
  }

  return safe;
};

const callBotanicalAi = async <T = any>(
  payload: Record<string, any>,
  profile?: UserProfile,
): Promise<T> => {
  ensureBackendReady();
  const headers = await getAuthHeaders();

  let response: Response;
  try {
    response = await fetch(`${supabaseUrl}/functions/v1/botanical-ai`, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        deviceId: getOrCreateDeviceId(),
        planTier: resolveEffectivePlanTier(profile),
      }),
    });
  } catch (networkErr: any) {
    throw new PlantScanError(
      'NETWORK_OFFLINE',
      'No se pudo contactar con el servidor de ScanHerb. Revisa tu conexión.',
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const code: PlantScanErrorCode =
      response.status === 503 || data?.code === 'BACKEND_UNCONFIGURED'
        ? 'BACKEND_UNCONFIGURED'
        : response.status === 429 || data?.code === 'QUOTA_EXCEEDED'
          ? 'QUOTA_EXCEEDED'
          : 'UPSTREAM_ERROR';

    throw new PlantScanError(
      code,
      data?.message || data?.error || `Error del servidor (${response.status}).`,
      { quota: data?.quota ?? null },
    );
  }

  return data as T;
};

const base64ToJpegBlob = (base64Image: string): Blob => {
  const clean = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'image/jpeg' });
};

/**
 * Primary production scanner: sends 1–5 tagged organ photos via multipart/form-data
 * to Supabase Edge Function `identify-plant` (Pl@ntNet -> Cache -> Gemini 2.5 Flash).
 * Never returns mock/fallback plants on error.
 */
export const identifyPlantMultiOrgan = async (
  photos: CapturedPlantPhoto[],
  options: {
    locationContext?: string;
    profile?: UserProfile;
    language?: string;
  } = {},
): Promise<PlantIdentifyResponse> => {
  if (!photos || photos.length === 0) {
    throw new PlantScanError(
      'NOT_A_PLANT',
      'Captura o selecciona al menos una fotografía clara de la planta.',
    );
  }

  ensureBackendReady();
  const headers = await getAuthHeaders();
  const lang = options.language?.toLowerCase().startsWith('en') ? 'en' : 'es';

  const formData = new FormData();
  photos.slice(0, 5).forEach((photo, idx) => {
    const ext = photo.blob.type === 'image/png' ? 'png' : 'jpg';
    formData.append('images', photo.blob, `organ-${photo.organ}-${idx + 1}.${ext}`);
    formData.append('organs', photo.organ || 'auto');
  });
  formData.append('lang', lang);
  formData.append('device_id', getOrCreateDeviceId());
  formData.append('plan_tier', resolveEffectivePlanTier(options.profile));
  if (options.locationContext) {
    formData.append('location', options.locationContext);
  }

  let response: Response;
  try {
    response = await fetch(`${supabaseUrl}/functions/v1/identify-plant`, {
      method: 'POST',
      headers,
      body: formData,
    });
  } catch {
    throw new PlantScanError(
      'NETWORK_OFFLINE',
      'Sin conexión con el servidor botánico. Verifica tu acceso a internet e inténtalo de nuevo.',
    );
  }

  const data = (await response.json().catch(() => ({}))) as PlantIdentifyResponse;

  if (response.status === 429 || data?.code === 'QUOTA_EXCEEDED' || data?.status === 'quota_exceeded') {
    throw new PlantScanError(
      'QUOTA_EXCEEDED',
      data?.message ||
        'Alcanzaste tus 3 escaneos gratis de hoy. Pásate a ScanHerb Pro o Founder para escaneos ilimitados.',
      { quota: data?.quota ?? null },
    );
  }

  if (response.status === 503 || data?.code === 'BACKEND_UNCONFIGURED') {
    throw new PlantScanError(
      'BACKEND_UNCONFIGURED',
      data?.message || 'Faltan los secretos PLANTNET_API_KEY / GEMINI_API_KEY en Supabase.',
    );
  }

  if (!response.ok) {
    throw new PlantScanError(
      'UPSTREAM_ERROR',
      data?.message || `Error al identificar la planta (HTTP ${response.status}).`,
      { quota: data?.quota ?? null },
    );
  }

  if (data.status === 'identified' && data.analysis) {
    return {
      ...data,
      analysis: applyLocalSafetyGuards(data.analysis, options.profile),
    };
  }

  return data;
};

/**
 * Legacy single-image adapter retained for compatibility; routes directly through
 * `identifyPlantMultiOrgan` with zero mock fallbacks.
 */
export const analyzePlantImage = async (
  base64Image: string,
  locationContext?: string,
  profile?: UserProfile,
  language: string = 'es',
): Promise<PlantAnalysis> => {
  const blob = base64ToJpegBlob(base64Image);
  const res = await identifyPlantMultiOrgan(
    [
      {
        id: 'single-capture',
        organ: 'auto',
        previewUrl: '',
        blob,
      },
    ],
    { locationContext, profile, language },
  );

  if (res.status === 'identified' && res.analysis) {
    return res.analysis;
  }

  if (res.status === 'not_a_plant') {
    throw new PlantScanError(
      'NOT_A_PLANT',
      res.message || 'No se detectó una planta reconocible en la imagen.',
      { quota: res.quota ?? null },
    );
  }

  throw new PlantScanError(
    'LOW_CONFIDENCE',
    res.message || 'La certeza de la identificación fue insuficiente. Añade otra vista (hoja o flor).',
    {
      quota: res.quota ?? null,
      candidates: res.candidates,
      topScore: res.topScore,
    },
  );
};

export const fetchScanQuota = async (
  profile?: UserProfile,
): Promise<ScanQuotaStatus | null> => {
  if (!isSupabaseConfigured) return null;
  try {
    const data = await callBotanicalAi<{ quota: ScanQuotaStatus }>(
      { action: 'quota_status' },
      profile,
    );
    return data?.quota ?? null;
  } catch {
    return null;
  }
};

export interface PlantNameSearchResult {
  isAmbiguous: boolean;
  analysis?: PlantAnalysis;
  candidates?: PlantIdentifyCandidate[];
}

export const analyzePlantByName = async (
  plantName: string,
  locationContext?: string,
  profile?: UserProfile,
  language: string = 'es',
): Promise<PlantNameSearchResult> => {
  const result = await callBotanicalAi<PlantNameSearchResult>(
    {
      action: 'identify_by_name',
      plantName,
      location: locationContext,
      profile,
      lang: language,
    },
    profile,
  );

  if (!result.isAmbiguous && result.analysis) {
    return {
      isAmbiguous: false,
      analysis: applyLocalSafetyGuards(result.analysis, profile),
    };
  }

  return result;
};

export const searchPlantsBySymptom = async (
  symptom: string,
  locationContext?: string,
  profile?: UserProfile,
  language: string = 'es',
): Promise<PlantAnalysis[]> => {
  const data = await callBotanicalAi<{ plants?: PlantAnalysis[] }>(
    {
      action: 'search_by_purpose',
      query: symptom,
      location: locationContext,
      profile,
      lang: language,
    },
    profile,
  );

  const plants = Array.isArray(data?.plants) ? data.plants : [];
  return plants.map((p) => applyLocalSafetyGuards(p, profile));
};

export const getHerbiAdvice = async (
  _history: any[],
  profile: UserProfile,
  locationContext?: string,
  language: string = 'es',
): Promise<string> => {
  const data = await callBotanicalAi<{ text?: string }>(
    {
      action: 'herbi_advice',
      profile,
      location: locationContext,
      lang: language,
    },
    profile,
  );
  return data?.text || `Explora especies y sus referencias reales en PubMed y Kew Gardens.\n\n*${COMPLIANCE_DISCLAIMER}*`;
};

export const getEndemicPlants = async (
  location: string,
  profile: UserProfile,
  language: string = 'es',
): Promise<PlantAnalysis[]> => {
  const data = await callBotanicalAi<{ plants?: PlantAnalysis[] }>(
    {
      action: 'endemic_plants',
      location,
      profile,
      lang: language,
    },
    profile,
  );
  return Array.isArray(data?.plants) ? data.plants : [];
};

export const getGuardianResponse = async (
  message: string,
  guardian: any,
  profile: UserProfile,
  language: string = 'es',
): Promise<string> => {
  const data = await callBotanicalAi<{ text?: string }>(
    {
      action: 'guardian_chat',
      message,
      guardian,
      profile,
      lang: language,
    },
    profile,
  );
  return data?.text || `No se recibió respuesta del guía botánico.\n\n*${COMPLIANCE_DISCLAIMER}*`;
};

export const getHerbiChatResponse = async (
  messages: { role: 'user' | 'assistant'; content: string }[],
  profile: UserProfile,
  locationContext?: string,
  language: string = 'es',
): Promise<string> => {
  const data = await callBotanicalAi<{ text?: string }>(
    {
      action: 'herbi_chat',
      messages,
      profile,
      location: locationContext,
      lang: language,
    },
    profile,
  );
  return data?.text || `No se recibió respuesta.\n\n*${COMPLIANCE_DISCLAIMER}*`;
};

export const synthesizeAlchemicalFormula = async (
  goal: string,
  plant: string,
  vehicle: string,
  profile: UserProfile,
  language: string = 'es',
): Promise<AlchemicalSynthesis & { ingredients: Ingredient[] }> => {
  return callBotanicalAi<AlchemicalSynthesis & { ingredients: Ingredient[] }>(
    {
      action: 'synthesize_formula',
      goal,
      plant,
      vehicle,
      profile,
      lang: language,
    },
    profile,
  );
};

export const getBotanicalMedicalAnalysis = async (
  plantName: string,
  language: string = 'es',
): Promise<BotanicalMedicalAnalysis> => {
  return callBotanicalAi<BotanicalMedicalAnalysis>({
    action: 'preparations_detail',
    plantName,
    lang: language,
  });
};
