
export interface ScientificLink {
  source: string;
  url: string;
  pubmedId?: string;
}

export interface SafetyFlags {
  pregnancySafe: boolean;
  lactationSafe: boolean;
  childrenSafe: boolean;
}

export interface PreparationStep {
  step: number;
  title: string;
  instruction: string;
  tip?: string;
}

export interface InfusionGuide {
  part: 'Hoja' | 'Flor' | 'Raíz' | 'Corteza' | 'Semilla' | 'Rizoma' | 'Planta entera';
  ratio: string; 
  householdMeasurement: string; 
  time: string;
  temperature: string;
  method:
    | 'Infusión'
    | 'Decocción'
    | 'Maceración en frío'
    | 'Infusión solar'
    | 'Baño de vapor aromático'
    | 'Uso culinario';
  baseGramsDry?: number;
  baseWaterMl?: number;
  baseUnitLabel?: string;
  tempVisualCue?: string;
  flavorProfile?: string[];
  overExtractionTip?: string;
  pairings?: Array<{ name: string; partnerPlant: string; note: string }>;
  shelfLife?: string;
  discardSigns?: string[];
  usageScope?: 'Culinaria' | 'Aromática' | 'Solo uso externo';
  preparationSteps?: PreparationStep[];
  detailedInstructions: string;
  pharmacologyNote: string;
  prosAndCons: string;
}

export interface ActivePrinciple {
  name: string;
  percentage: number;
}

export interface DrugInteraction {
  drug: string;
  effect: string;
  severity: 'Baja' | 'Moderada' | 'Alta';
}

export interface MasterPreparation {
  title: string;
  subtitle: string;
  description: string;
  criticalNote: string;
  iconType: 'aqueous' | 'hydroalcoholic' | 'oil' | 'topical';
  categoryTag?: 'Culinaria' | 'Aromática' | 'Solo uso externo';
  techniqueType?:
    | 'Oleato'
    | 'Oximiel / Vinagre herbal'
    | 'Jarabe / Melito'
    | 'Sal o azúcar aromático'
    | 'Bálsamo cosmético'
    | 'Compresa externa'
    | 'Saquito / Popurrí'
    | 'Extracto tradicional';
  macerationMethods?: {
    cold: { duration: string; durationDays: number; notes: string; equipment: string[] };
    warmBath?: { duration: string; durationDays: number; notes: string; equipment: string[] };
  };
  defaultRatio?: number;
  mediumLabel?: string;
  culturalOrigin?: string;
  shelfLife?: string;
  discardSigns?: string[];
  equipmentNeeded: string[];
  macerationDuration: string;
  expectedYield: string;
  fullStepByStep: string[];
  intendedUse: string; // Refactored from medicalTarget
}

export interface PlantStatusAnalysis {
  isHealthy: boolean;
  status: 'Sana' | 'Enferma' | 'Sospechosa' | 'Plaga detectada';
  issues?: string[];
  recommendation: string; // e.g. "No recolectar para bienestar natural"
}

export interface TutorialStep {
  step: number;
  instruction: string;
}

export interface UsageTutorial {
  title: string;
  description: string;
  tutorialSteps?: string[];
}

export interface DetailedUsage {
  historical: UsageTutorial[]; // Exactly 3
  scientific: UsageTutorial[]; // Exactly 3
  botanicalAdults: UsageTutorial[]; // Exactly 3
  botanicalChildren: UsageTutorial[]; // Exactly 3
}

export interface EthnobotanicalDetail {
  property: string;
  levelOfEvidence: 'Anecdótico' | 'Tradicional' | 'Científico';
  description: string;
  sideEffects?: string[];
  preparationTutorial?: {
    ingredients: string[];
    tools: string[];
    steps: TutorialStep[];
    timeEstimate: string;
  };
}

export interface TraditionalUseDetail {
  use: string;
  history: string; 
  preparation: string; 
  caution?: string;
  modernTutorial?: {
    ingredients: string[];
    tools: string[];
    steps: TutorialStep[];
    timeEstimate: string;
  };
}

export interface AlternativeApplication {
  title: string;
  category: string; 
  description: string;
  ingredients: string[];
  steps: string[];
  tips?: string[];
  edibleStatus?: 'Comestible' | 'Uso Tópico' | 'Tóxico' | 'Uso Medicinal Estricto';
}

export type PlantOrgan = 'leaf' | 'flower' | 'bark' | 'fruit' | 'habit' | 'auto';

export interface CapturedPlantPhoto {
  id: string;
  organ: PlantOrgan;
  previewUrl: string;
  blob: Blob;
}

export interface PlantMorphology {
  leaf: string;
  stem: string;
  flower: string;
  habit?: string;
}

export interface ScanQuotaStatus {
  allowed: boolean;
  remaining: number | null;
  daily_limit: number | null;
  daily_used: number;
  monthly_used?: number;
  plan_tier: 'free' | 'pro_monthly' | 'pro_annual' | 'pro_family' | 'founder';
  is_unlimited: boolean;
  reset_at?: string;
}

export interface PlantIdentifyCandidate {
  scientificName: string;
  commonName: string;
  commonNames?: string[];
  family?: string;
  genus?: string;
  score?: number;
  description: string;
  imageUrl?: string;
}

export interface PlantIdentifyResponse {
  status: 'identified' | 'ambiguous' | 'low_confidence' | 'not_a_plant' | 'quota_exceeded';
  code?: string;
  message?: string;
  cached?: boolean;
  topScore?: number;
  candidates?: PlantIdentifyCandidate[];
  analysis?: PlantAnalysis;
  quota?: ScanQuotaStatus | null;
}

export interface PlantAnalysis {
  scientificName: string;
  commonName: string;
  family: string;
  genus?: string;
  description: string;
  morphology?: PlantMorphology;
  plantnetScore?: number;
  organsAnalyzed?: PlantOrgan[];
  verifiedImageUrl?: string;
  cachedFromCatalog?: boolean;
  properties: string[];
  ethnobotanicalProperties: string[];
  ethnobotanicalDetails?: EthnobotanicalDetail[];
  traditionalUses: string[];
  traditionalDetails?: TraditionalUseDetail[]; // New: For interactive history
  detailedUsage?: DetailedUsage; // New: For 3 historical, 3 scientific, 3 botanical (Adults/Kids)
  culinaryUses: string[];
  precautions: string[];
  sideEffects?: string[];
  toxicity: 'Baja' | 'Moderada' | 'Alta' | 'Extrema' | 'Desconocida';
  safetyFlags: SafetyFlags;
  statusAnalysis?: PlantStatusAnalysis;
  scientificEvidence: string;
  scientificLinks: ScientificLink[];
  infusionGuides: InfusionGuide[];
  masterPreparations?: MasterPreparation[];
  natureStatus?: {
    isEdible: boolean;
    isMedicinal: boolean;
    isToxic: boolean;
    usageNote: string;
  };
  clinicalData?: {
    pharmacodynamics: string;
    pharmacokinetics: string;
    clinicalTrialsSummary: string;
    contraindicationsDetailed: string;
    dosageByBodyWeight: string;
    ethnobotanicalValue: string; // New
    alternativeApplications: AlternativeApplication[]; // Updated
  };
  drugInteractions: DrugInteraction[];
  historicalIndications: string[];
  activePrinciples: ActivePrinciple[];
  harvestSeason: {
    months: string[];
    bestTimeOfDay: string;
    instructions: string;
  };
  isExpertVerified: boolean;
  regulatoryData?: {
    phEurMoisture: number;
    phEurAshes: number;
    phEurForeignMatter: number;
    derRatio: number;
    extractDoseMg: number;
  };
}

export interface Ingredient {
  item: string;
  quantity: string;
  unit: string;
  purpose?: string;
}

export interface Recipe {
  id: string;
  name: string;
  purpose: string;
  category: string;
  imageUrl: string;
  ingredients: Ingredient[];
  preparation: string;
  masterNotes: string;
  adultDose: string;
  methodType: string;
}

export type ViewType = 'scanner' | 'codex' | 'search' | 'profile' | 'lab' | 'safety_check' | 'assistant';
export type FavoriteCategory = 'Uso Frecuente' | 'Infusiones y Tés' | 'Uso Culinario' | 'General';

export interface HistoryItem {
  id: string;
  timestamp: number;
  imageUrl: string;
  analysis: PlantAnalysis;
  category: FavoriteCategory;
}

export interface AlchemicalCheckIn {
  timestamp: number;
  note: string;
  observedColor?: string;
  hasShaken: boolean;
}

export interface AlchemicalTask {
  id: string;
  type: 'shake' | 'filter' | 'observe' | 'custom' | 'purity';
  label: string;
  scheduledTime: number;
  isCompleted: boolean;
}

export interface ScheduledPreparation {
  id: string;
  title: string;
  plantName: string;
  scientificName?: string;
  startDate: number;
  endDate: number;
  durationDays: number;
  category: MasterPreparation['iconType'];
  categoryTag?: 'Culinaria' | 'Aromática' | 'Solo uso externo';
  medium?: string;
  artisanalRatio?: string;
  dryGrams?: number;
  liquidMl?: number;
  macerationMethod?: 'cold' | 'warm';
  notes: string;
  status: 'macerating' | 'filtering' | 'completed' | 'archived';
  checkIns: AlchemicalCheckIn[];
  ingredients: string[];
  vesselMaterial?: string;
  moonPhaseStart?: string;
  currentPhaseProgress: number; // 0-100
  tasks?: AlchemicalTask[];
}

export interface SavedPreparationNote {
  id: string;
  plantCommonName: string;
  plantScientificName: string;
  title: string;
  type: 'infusion' | 'master';
  method: string;
  usageScope?: 'Culinaria' | 'Aromática' | 'Solo uso externo';
  ingredients: string[];
  steps: string[];
  rating: number; // 1-5
  tastingNote: string;
  savedAt: number;
}

export interface AlternativeWorkshop {
  id: string;
  title: string;
  plantName: string;
  sections: {
    title: string;
    content: string;
    isCompleted: boolean;
  }[];
  materialsNeeded: string[];
  durationEstimated: string;
}

export interface SavedFilter {
  id: string;
  name: string;
  type: 'codex' | 'symptom' | 'scanner';
  filters: any;
  timestamp: number;
}

export interface UserProfile {
  name: string;
  gender: 'Hombre' | 'Mujer' | 'Otro';
  biologicalSex: 'Masculino' | 'Femenino'; 
  isPregnant: boolean;
  pregnancyMonths?: number;
  gestationStage?: 'N/A' | 'Intentando' | 'Primer Trimestre' | 'Segundo Trimestre' | 'Tercer Trimestre';
  hasChildren?: boolean;
  isLactating: boolean;
  age: number;
  weight: number;
  height: number; 
  bloodPressureHabitual?: 'Baja' | 'Normal' | 'Alta';
  bloodType?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Desconocido';
  chronicConditions: string[];
  otherConditions?: string;
  metabolism: 'Lento' | 'Normal' | 'Rápido';
  conditions: string[];
  medications: string[];
  interests: string[];
  allergies: string[];
  botanicalSensitivities: string[]; 
  alchemyLevel: 'Principiante' | 'Intermedio' | 'Avanzado';
  wellbeingGoals: string[];
  onboardingStep?: number;
  onboardingComplete?: boolean;
  interestsDetailed?: string[];
  acceptedTerms?: boolean;
  legalConsentVersion?: string;
  legalConsentTimestamp?: number;
  herbiTone?: 'scientific' | 'ancestral' | 'empathic';
  herbiNotifications?: boolean;
  karma: number;
  level: number;
  streak: number;
  lastActive?: number;
  inventory: string[];
  scheduledPreparations: ScheduledPreparation[];
  activeWorkshops?: AlternativeWorkshop[];
  lastHerbiGiftTime?: number;
  subscriptionStatus: 'free' | 'premium';
  planTier?: 'free' | 'pro_monthly' | 'pro_annual' | 'pro_family' | 'founder';
  dailyEnergyLevel?: string;
  sleepQuality?: string;
  locationContext?: {
    latitude: number;
    longitude: number;
    altitude?: number;
    biome?: string;
  };
  savedFilters?: SavedFilter[];
  savedApplications?: AlternativeApplication[];
  savedSyntheses?: (AlchemicalSynthesis & { id: string; timestamp: number; ingredients: Ingredient[] })[];
  savedPreparations?: SavedPreparationNote[];
}

export interface AlchemicalSynthesis {
  formulaName: string;
  basePlant: string;
  activeCompounds: string[];
  extractionRatio: string;
  macerationTime: string;
  dosageInstructions: string;
  safetyCautions: string[];
  scientificNote: string;
}

export interface BotanicalRecipe {
  categoria: string;
  tipo_metodo: string;
  sintomas_que_alivia: string[];
  receta_paso_a_paso: string;
  dosis_recomendada: string;
  tiempo_conservacion: string;
}

export interface BotanicalMedicalAnalysis {
  planta: {
    nombre_comun: string;
    nombre_cientifico: string;
    advertencias_seguridad: string;
  };
  preparaciones_disponibles: BotanicalRecipe[];
}

