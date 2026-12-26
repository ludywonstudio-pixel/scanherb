import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlantAnalysis, FavoriteCategory, UserProfile,
  EthnobotanicalDetail, TraditionalUseDetail, ScheduledPreparation,
  Ingredient, PreparationStep, SavedPreparationNote
} from '../types';
import { exportPlantAnalysisToPDF, exportSinglePreparationToPDF } from '../lib/pdfExport';
import {
  ArrowLeft, Printer, Share2, Bookmark, Check, X,
  Sprout, Sparkles, FlaskConical, ShieldCheck, BookOpen,
  Archive, AlertTriangle, Info, ExternalLink,
  ChevronRight, Timer, Baby, Droplets, Flame, Leaf,
  Clock, CheckCircle2, Circle, ChevronLeft, Play, Pause,
  RotateCcw, Maximize2, Star, Sun, Snowflake, ChefHat, FileDown, ShieldAlert
} from 'lucide-react';
import LegalDisclaimer from './LegalDisclaimer';
import { KitchenScaleTooltip } from './KitchenScaleTooltip';
import VerifiedPlantImage from './VerifiedPlantImage';
import HistoricalPrepTools from './preparations/HistoricalPrepTools';
import JarLabelModal, { JarLabelData } from './preparations/JarLabelModal';
import FocusCookingMode from './preparations/FocusCookingMode';
import ToxicSpeciesPrepNotice from './preparations/ToxicSpeciesPrepNotice';
import {
  PORTION_PRESETS,
  PortionPreset,
  scaleIngredientText,
  detectProfileAllergenMatches,
  getDefaultTempVisualCue,
  playGentleTimerChime,
  formatPreparationShareText,
  parseMinutesFromDuration,
} from '../services/preparationUtils';

interface AlchemicalCabinetProps {
  analysis: PlantAnalysis;
  imageUrl?: string;
  onBack: () => void;
  onSave: (category: FavoriteCategory) => void;
  onUpdateProfile: (profile: UserProfile) => void;
  userProfile?: UserProfile;
  onShowPricing?: () => void;
  onAddKarma?: (amount: number) => void;
}

type TabId = 'id' | 'props' | 'prep' | 'safety' | 'data' | 'regulatory';

interface ActiveRecipeState {
  title: string;
  type: 'infusion' | 'master';
  method: string;
  usageScope?: 'Culinaria' | 'Aromática' | 'Solo uso externo';
  timeLabel?: string;
  temperature?: string;
  tempVisualCue?: string;
  flavorProfile?: string[];
  overExtractionTip?: string;
  shelfLife?: string;
  discardSigns?: string[];
  pairings?: Array<{ name: string; partnerPlant: string; note: string }>;
  ingredients: string[] | Ingredient[];
  steps: PreparationStep[] | string[];
  isScalable?: boolean;
}

const getMethodVisualTheme = (method: string) => {
  const m = method.toLowerCase();
  if (m.includes('decocción')) {
    return {
      stripe: 'border-l-[#B45309]',
      headerBg: 'bg-[#FDF3E7]',
      headerBorder: 'border-[#B45309]/15',
      iconBg: 'bg-[#B45309] text-white',
      chip: 'bg-white text-[#B45309] border-[#B45309]/25',
    };
  }
  if (m.includes('frío')) {
    return {
      stripe: 'border-l-[#1B6B7A]',
      headerBg: 'bg-[#EAF5F7]',
      headerBorder: 'border-[#1B6B7A]/15',
      iconBg: 'bg-[#1B6B7A] text-white',
      chip: 'bg-white text-[#1B6B7A] border-[#1B6B7A]/25',
    };
  }
  if (m.includes('solar')) {
    return {
      stripe: 'border-l-[#A67C2E]',
      headerBg: 'bg-[#FBF6EB]',
      headerBorder: 'border-[#A67C2E]/20',
      iconBg: 'bg-[#A67C2E] text-white',
      chip: 'bg-white text-[#8A651F] border-[#A67C2E]/30',
    };
  }
  if (m.includes('vapor')) {
    return {
      stripe: 'border-l-[#2F6B57]',
      headerBg: 'bg-[#ECF5F1]',
      headerBorder: 'border-[#2F6B57]/15',
      iconBg: 'bg-[#2F6B57] text-white',
      chip: 'bg-white text-[#2F6B57] border-[#2F6B57]/25',
    };
  }
  if (m.includes('culinario')) {
    return {
      stripe: 'border-l-[#4D7C0F]',
      headerBg: 'bg-[#F2F7E8]',
      headerBorder: 'border-[#4D7C0F]/15',
      iconBg: 'bg-[#4D7C0F] text-white',
      chip: 'bg-white text-[#4D7C0F] border-[#4D7C0F]/25',
    };
  }
  return {
    stripe: 'border-l-[#1F6F4A]',
    headerBg: 'bg-[#EAF4EE]',
    headerBorder: 'border-[#1F6F4A]/15',
    iconBg: 'bg-[#1F6F4A] text-white',
    chip: 'bg-white text-[#1F6F4A] border-[#1F6F4A]/25',
  };
};

const getMethodIcon = (method: string) => {
  const m = method.toLowerCase();
  if (m.includes('decocción')) return Flame;
  if (m.includes('frío')) return Snowflake;
  if (m.includes('solar')) return Sun;
  if (m.includes('culinario')) return ChefHat;
  return Droplets;
};

const AlchemicalCabinet: React.FC<AlchemicalCabinetProps> = ({
  analysis,
  imageUrl,
  onBack,
  onSave,
  onUpdateProfile,
  userProfile,
  onAddKarma,
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('id');
  const [isSaved, setIsSaved] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedEffect, setSelectedEffect] = useState<EthnobotanicalDetail | null>(null);
  const [selectedTraditional, setSelectedTraditional] = useState<TraditionalUseDetail | null>(null);
  const [cabinetPlantState, setCabinetPlantState] = useState<'dry' | 'fresh'>('dry');
  const [portionPresetId, setPortionPresetId] = useState<PortionPreset['id']>('cup1');
  const [methodFilter, setMethodFilter] = useState<string>('Todas');

  const [prepToSchedule, setPrepToSchedule] = useState<{
    prep: any;
    method: 'cold' | 'warm';
    durationDays: number;
    dryGrams: number;
    liquidMl: number;
    ratioLabel: string;
    medium: string;
  } | null>(null);
  const [scheduleDays, setScheduleDays] = useState(21);
  const [jarLabelData, setJarLabelData] = useState<JarLabelData | null>(null);
  const [jarLabelPayload, setJarLabelPayload] = useState<{
    prep: any;
    method: 'cold' | 'warm';
    durationDays: number;
    dryGrams: number;
    liquidMl: number;
    ratioLabel: string;
    medium: string;
  } | null>(null);

  const [localToast, setLocalToast] = useState<string | null>(null);
  const [activeTimer, setActiveTimer] = useState<{
    active: boolean;
    timeLeft: number;
    durationSeconds: number;
    label: string;
    finished?: boolean;
  } | null>(null);

  const [activeRecipe, setActiveRecipe] = useState<ActiveRecipeState | null>(null);
  const [showFocusMode, setShowFocusMode] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Tasting notes & recipe favorite state
  const [tastingRating, setTastingRating] = useState<number>(5);
  const [tastingNote, setTastingNote] = useState<string>('');
  const [recipeSavedFlag, setRecipeSavedFlag] = useState(false);

  const showToast = (msg: string) => {
    setLocalToast(msg);
    setTimeout(() => setLocalToast(null), 3200);
  };

  // Real working countdown timer with gentle Web Audio chime
  useEffect(() => {
    if (!activeTimer || !activeTimer.active) return;
    if (activeTimer.timeLeft <= 0) {
      playGentleTimerChime();
      setActiveTimer((prev) => (prev ? { ...prev, active: false, finished: true } : null));
      showToast('¡Tiempo completado! Puedes colar tu preparación.');
      return;
    }
    const interval = setInterval(() => {
      setActiveTimer((prev) =>
        prev && prev.active ? { ...prev, timeLeft: Math.max(0, prev.timeLeft - 1) } : prev
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTimer?.active, activeTimer?.timeLeft]);

  const toxLower = String(analysis.toxicity || 'Baja').toLowerCase();
  const isDangerous = toxLower.includes('alta') || toxLower.includes('extrema');
  const isCaution = toxLower.includes('moderad');
  const safetyLabel = isDangerous ? 'Tóxica' : isCaution ? 'Precaución' : 'Apta';
  const safetyBadgeClass = isDangerous
    ? 'bg-red-50 text-red-700 border-red-200'
    : isCaution
    ? 'bg-amber-50 text-amber-800 border-amber-200'
    : 'bg-emerald-50 text-emerald-800 border-emerald-200';

  const activePreset = PORTION_PRESETS.find((p) => p.id === portionPresetId) || PORTION_PRESETS[0];

  const availableMethods = useMemo(() => {
    const methods = Array.from(new Set((analysis.infusionGuides || []).map((g) => g.method)));
    return methods;
  }, [analysis.infusionGuides]);

  const filteredGuides = useMemo(() => {
    const list = analysis.infusionGuides || [];
    if (methodFilter === 'Todas') return list;
    return list.filter((g) => g.method === methodFilter);
  }, [analysis.infusionGuides, methodFilter]);

  const scaledIngredients = useMemo(() => {
    if (!activeRecipe) return [];
    return activeRecipe.ingredients.map((ing) => {
      const raw = typeof ing === 'string' ? ing : `${ing.item} (${ing.quantity} ${ing.unit})`;
      return activeRecipe.isScalable
        ? scaleIngredientText(
            raw,
            activePreset.multiplier,
            cabinetPlantState,
            analysis.scientificName,
            analysis.commonName
          )
        : raw;
    });
  }, [activeRecipe, activePreset.multiplier, cabinetPlantState, analysis.scientificName, analysis.commonName]);

  const normalizedSteps = useMemo(() => {
    if (!activeRecipe) return [];
    const steps = activeRecipe.steps;
    if (typeof steps === 'string') {
      return (steps as string)
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((instruction, idx) => ({ step: idx + 1, instruction }));
    }
    return (steps || []).map((s, idx) =>
      typeof s === 'string' ? { step: idx + 1, instruction: s } : { step: s.step || idx + 1, instruction: s.instruction }
    );
  }, [activeRecipe]);

  const initTimer = (label: string, timeText?: string) => {
    const mins = parseMinutesFromDuration(timeText);
    const seconds = mins * 60;
    setActiveTimer({ active: true, timeLeft: seconds, durationSeconds: seconds, label, finished: false });
  };

  const toggleTimerPause = () => {
    if (!activeTimer) {
      if (activeRecipe) {
        initTimer(activeRecipe.title, activeRecipe.timeLabel);
      }
      return;
    }
    if (activeTimer.timeLeft <= 0) {
      setActiveTimer({
        ...activeTimer,
        timeLeft: activeTimer.durationSeconds,
        active: true,
        finished: false,
      });
      return;
    }
    setActiveTimer({ ...activeTimer, active: !activeTimer.active, finished: false });
  };

  const resetTimer = () => {
    if (!activeTimer) return;
    setActiveTimer({
      ...activeTimer,
      active: false,
      timeLeft: activeTimer.durationSeconds,
      finished: false,
    });
  };

  const handleOpenPairingInAI = (partnerPlant: string, pairingName: string) => {
    onBack();
    navigate('/synthesizer', {
      state: {
        prefillPlants: [analysis.commonName, partnerPlant],
        prefillGoal: pairingName,
      },
    });
  };

  const handleOpenSafetyGuardian = () => {
    onBack();
    navigate('/safety', {
      state: { prefillPlant: analysis.commonName },
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `ScanHerb: ${analysis.commonName}`,
          text: `Explora el perfil botánico de ${analysis.commonName} (${analysis.scientificName}) en ScanHerb.`,
          url: window.location.href,
        });
        return;
      } catch {
        // user cancelled
      }
    }
    showToast(`Referencia de ${analysis.commonName} lista para compartir`);
  };

  const handleShareRecipe = async () => {
    if (!activeRecipe) return;
    const text = formatPreparationShareText({
      plantCommonName: analysis.commonName,
      plantScientificName: analysis.scientificName,
      title: activeRecipe.title,
      method: activeRecipe.method,
      usageScope: activeRecipe.usageScope,
      ingredients: scaledIngredients,
      steps: normalizedSteps.map((s) => s.instruction),
    });

    if (navigator.share) {
      try {
        await navigator.share({ title: activeRecipe.title, text });
        return;
      } catch {
        // cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Receta copiada en formato de 3 partes');
    } catch {
      showToast('No se pudo copiar; puedes exportarla en PDF');
    }
  };

  const handleExportRecipePdf = () => {
    if (!activeRecipe) return;
    exportSinglePreparationToPDF({
      plantCommonName: analysis.commonName,
      plantScientificName: analysis.scientificName,
      title: activeRecipe.title,
      method: activeRecipe.method,
      usageScope: activeRecipe.usageScope,
      portionLabel: activeRecipe.isScalable ? `${activePreset.label} (${activePreset.volumeLabel})` : undefined,
      ingredients: scaledIngredients,
      steps: normalizedSteps.map((s) => s.instruction),
    });
    showToast('PDF de la preparación descargado');
  };

  const handleSaveRecipeFavorite = () => {
    if (!userProfile || !activeRecipe) return;
    const noteEntry: SavedPreparationNote = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      plantCommonName: analysis.commonName,
      plantScientificName: analysis.scientificName,
      title: activeRecipe.title,
      type: activeRecipe.type,
      method: activeRecipe.method,
      usageScope: activeRecipe.usageScope,
      ingredients: scaledIngredients,
      steps: normalizedSteps.map((s) => s.instruction),
      rating: tastingRating,
      tastingNote: tastingNote.trim(),
      savedAt: Date.now(),
    };
    const existing = (userProfile.savedPreparations || []).filter(
      (s) => !(s.title === noteEntry.title && s.plantScientificName === noteEntry.plantScientificName)
    );
    onUpdateProfile({
      ...userProfile,
      savedPreparations: [noteEntry, ...existing],
    });
    onAddKarma?.(20);
    setRecipeSavedFlag(true);
    showToast('Receta y nota de cata guardadas en Favoritos');
  };

  const persistScheduledPrep = (payload: {
    prep: any;
    method: 'cold' | 'warm';
    durationDays: number;
    dryGrams: number;
    liquidMl: number;
    ratioLabel: string;
    medium: string;
  }) => {
    if (!userProfile) return;
    const start = Date.now();
    const newPrep: ScheduledPreparation = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      title: payload.prep.title,
      plantName: analysis.commonName,
      scientificName: analysis.scientificName,
      startDate: start,
      endDate: start + payload.durationDays * 24 * 60 * 60 * 1000,
      durationDays: payload.durationDays,
      category: payload.prep.iconType || 'oil',
      categoryTag: payload.prep.categoryTag || 'Aromática',
      medium: payload.medium,
      artisanalRatio: payload.ratioLabel,
      dryGrams: payload.dryGrams,
      liquidMl: payload.liquidMl,
      macerationMethod: payload.method,
      notes: payload.prep.criticalNote || '',
      status: 'macerating',
      checkIns: [],
      ingredients: payload.prep.equipmentNeeded || [],
      currentPhaseProgress: 0,
    };
    onUpdateProfile({
      ...userProfile,
      scheduledPreparations: [newPrep, ...(userProfile.scheduledPreparations || [])],
    });
    onAddKarma?.(25);
    showToast('Preparación guardada en tu diario de Alquimia');
  };

  const confirmSchedulePrep = () => {
    if (!prepToSchedule) return;
    persistScheduledPrep({ ...prepToSchedule, durationDays: scheduleDays });
    setPrepToSchedule(null);
  };

  const tabs: Array<{ id: TabId; label: string; icon: React.ElementType }> = [
    { id: 'id', label: 'Botánica', icon: Sprout },
    { id: 'props', label: 'Propiedades', icon: Sparkles },
    { id: 'prep', label: 'Preparaciones', icon: FlaskConical },
    { id: 'safety', label: 'Seguridad', icon: ShieldCheck },
    { id: 'data', label: 'Referencias', icon: BookOpen },
    { id: 'regulatory', label: 'Conservación', icon: Archive },
  ];

  const pubmedUrl = `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(analysis.scientificName)}`;
  const kewUrl = `https://powo.science.kew.org/results?q=${encodeURIComponent(analysis.scientificName)}`;

  return (
    <div className="h-full overflow-y-auto bg-[#F5F5F7] text-[#1D1D1F] pb-24">
      {/* Hero Header with Verified Pure-Plant Photo */}
      <div className="relative h-64 sm:h-80 w-full bg-[#1F6F4A]/15 overflow-hidden">
        <VerifiedPlantImage
          commonName={analysis.commonName}
          scientificName={analysis.scientificName}
          customUrl={imageUrl}
          alt={analysis.commonName}
          className="w-full h-full object-cover"
          showBadge
          badgePosition="bottom-right"
          iconSize={64}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/20 pointer-events-none" />

        {/* Top action bar */}
        <div className="absolute top-4 left-0 right-0 px-4 sm:px-6 max-w-3xl mx-auto flex items-center justify-between gap-2 z-20">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white/85 backdrop-blur-md text-[#1D1D1F] flex items-center justify-center shadow-sm hover:bg-white"
            aria-label="Volver"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportPlantAnalysisToPDF(analysis)}
              className="w-10 h-10 rounded-full bg-white/85 backdrop-blur-md text-[#1D1D1F] flex items-center justify-center shadow-sm hover:bg-white"
              aria-label="Exportar PDF"
              title="Exportar PDF"
            >
              <Printer size={17} />
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="w-10 h-10 rounded-full bg-white/85 backdrop-blur-md text-[#1D1D1F] flex items-center justify-center shadow-sm hover:bg-white"
              aria-label="Compartir"
              title="Compartir"
            >
              <Share2 size={17} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isSaved) setShowCategoryModal(true);
              }}
              className={`h-10 px-4 rounded-full text-[13px] font-semibold flex items-center gap-1.5 shadow-sm transition-all ${
                isSaved
                  ? 'bg-[#1F6F4A] text-white'
                  : 'bg-white/90 backdrop-blur-md text-[#1D1D1F] hover:bg-white'
              }`}
            >
              {isSaved ? <Check size={15} /> : <Bookmark size={15} />}
              <span>{isSaved ? 'Guardado' : 'Guardar'}</span>
            </button>
          </div>
        </div>

        {/* Bottom title overlay */}
        <div className="absolute bottom-10 sm:bottom-5 left-0 right-0 px-4 sm:px-6 max-w-3xl mx-auto text-left text-white pointer-events-none">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${safetyBadgeClass}`}>
              {safetyLabel} • Toxicidad {analysis.toxicity}
            </span>
            {analysis.family && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/20 backdrop-blur-md text-white">
                {analysis.family}
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
            {analysis.commonName}
          </h1>
          <p className="text-[15px] italic botanical-font text-white/90 mt-0.5">
            {analysis.scientificName}
          </p>
        </div>
      </div>

      {/* High-toxicity banner */}
      {isDangerous && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4">
          <div className="p-4 rounded-2xl bg-red-600 text-white flex items-start gap-3 text-left shadow-sm">
            <ShieldAlert size={20} className="shrink-0 mt-0.5" />
            <p className="text-[13px] font-medium leading-snug">
              Especie clasificada como altamente tóxica. No recolectar, manipular ni ingerir ninguna parte. Solo referencia educativa preventiva.
            </p>
          </div>
        </div>
      )}

      {/* Sticky Segmented Tabs */}
      <div className="sticky top-0 z-30 apple-glass border-b">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 py-2 overflow-x-auto no-scrollbar flex sm:justify-center gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setActiveRecipe(null);
                }}
                className={`px-3.5 py-2 rounded-full text-[13px] font-medium flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#1F6F4A] text-white shadow-sm'
                    : 'text-[#6E6E73] hover:bg-black/[0.04] hover:text-[#1D1D1F]'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5 text-left">
        <AnimatePresence mode="wait">
          {/* TAB 1: BOTÁNICA */}
          {activeTab === 'id' && (
            <motion.div
              key="id"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className="apple-card p-6 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h2 className="text-[13px] font-semibold text-[#6E6E73]">Descripción botánica</h2>
                  {typeof analysis.plantnetScore === 'number' && analysis.plantnetScore > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF4EE] text-[#1F6F4A] text-[11px] font-semibold">
                      <ShieldCheck size={12} />
                      {Math.round(analysis.plantnetScore * 100)}% certeza taxonómica · Pl@ntNet
                    </span>
                  )}
                </div>
                <p className="text-[15px] text-[#1D1D1F] leading-relaxed">{analysis.description}</p>
                {analysis.organsAnalyzed && analysis.organsAnalyzed.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.organsAnalyzed.map((org, idx) => (
                      <span
                        key={`${org}-${idx}`}
                        className="px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] text-[11px] font-medium"
                      >
                        {org === 'leaf'
                          ? 'Hoja'
                          : org === 'flower'
                            ? 'Flor'
                            : org === 'bark'
                              ? 'Tallo / Corteza'
                              : org === 'fruit'
                                ? 'Fruto'
                                : org === 'habit'
                                  ? 'Planta completa'
                                  : 'Auto'}
                      </span>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-black/[0.06]">
                  <div>
                    <p className="text-[11px] text-[#86868B]">Nombre científico</p>
                    <p className="text-[13px] italic botanical-font font-medium text-[#1D1D1F]">{analysis.scientificName}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#86868B]">Familia</p>
                    <p className="text-[13px] font-medium text-[#1D1D1F]">{analysis.family || 'Documentada'}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#86868B]">Clasificación</p>
                    <p className="text-[13px] font-semibold text-[#1F6F4A]">{safetyLabel}</p>
                  </div>
                </div>
              </div>

              {analysis.morphology && (
                <div className="apple-card p-6 space-y-3">
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#1D1D1F]">Morfología verificada</h3>
                    <p className="text-[13px] text-[#6E6E73]">Rasgos observados en hojas, tallo y flor</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {analysis.morphology.leaf && (
                      <div className="p-3.5 rounded-2xl bg-[#F5F5F7] space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6F4A]">Hoja</p>
                        <p className="text-[13px] text-[#1D1D1F] leading-relaxed">{analysis.morphology.leaf}</p>
                      </div>
                    )}
                    {analysis.morphology.stem && (
                      <div className="p-3.5 rounded-2xl bg-[#F5F5F7] space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6F4A]">Tallo / Corteza</p>
                        <p className="text-[13px] text-[#1D1D1F] leading-relaxed">{analysis.morphology.stem}</p>
                      </div>
                    )}
                    {analysis.morphology.flower && (
                      <div className="p-3.5 rounded-2xl bg-[#F5F5F7] space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6F4A]">Flor</p>
                        <p className="text-[13px] text-[#1D1D1F] leading-relaxed">{analysis.morphology.flower}</p>
                      </div>
                    )}
                    {analysis.morphology.habit && (
                      <div className="p-3.5 rounded-2xl bg-[#F5F5F7] space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1F6F4A]">Porte general</p>
                        <p className="text-[13px] text-[#1D1D1F] leading-relaxed">{analysis.morphology.habit}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {analysis.detailedUsage?.historical?.length ? (
                <div className="apple-card p-6 space-y-4">
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#1D1D1F]">Usos Históricos y Culturales</h3>
                    <p className="text-[13px] text-[#6E6E73]">Infusiones, aromaterapia e historia en la herbolaria</p>
                  </div>
                  <div className="space-y-3">
                    {analysis.detailedUsage.historical.map((item, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-[#F5F5F7] space-y-1">
                        <h4 className="text-[14px] font-semibold text-[#1D1D1F]">{item.title}</h4>
                        <p className="text-[13px] text-[#6E6E73] leading-relaxed">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {analysis.detailedUsage?.scientific?.length ? (
                <div className="apple-card p-6 space-y-4">
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#1D1D1F]">Referencias Científicas</h3>
                    <p className="text-[13px] text-[#6E6E73]">Compuestos documentados y literatura académica (PubMed, Kew Gardens)</p>
                  </div>
                  <div className="space-y-3">
                    {analysis.detailedUsage.scientific.map((item, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-[#EAF4EE]/60 border border-[#1F6F4A]/10 space-y-1">
                        <h4 className="text-[14px] font-semibold text-[#1D1D1F]">{item.title}</h4>
                        <p className="text-[13px] text-[#6E6E73] leading-relaxed">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-amber-300/60 flex items-start gap-3">
                <Baby size={18} className="text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-[13px] font-semibold text-[#6B4E16]">Embarazo, lactancia e infantes</h4>
                  <p className="text-[12px] text-[#4E3A12] leading-relaxed mt-0.5">
                    No se recomienda la automedicación ni preparaciones caseras para bebés, niños pequeños, embarazo, lactancia o uso ocular sin supervisión médica profesional.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: PROPIEDADES */}
          {activeTab === 'props' && (
            <motion.div
              key="props"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className="apple-card p-6 space-y-4">
                <h2 className="text-[17px] font-semibold text-[#1D1D1F]">Atributos botánicos y culturales</h2>
                <div className="divide-y divide-black/[0.06]">
                  {(analysis.ethnobotanicalProperties || analysis.properties || []).map((prop, i) => {
                    const detail = (analysis.ethnobotanicalDetails || []).find((d) => d.property === prop);
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          setSelectedEffect(
                            detail || {
                              property: prop,
                              levelOfEvidence: 'Tradicional',
                              description: `Asociada tradicionalmente en la literatura botánica con el interés en ${prop.toLowerCase()}.`,
                            }
                          )
                        }
                        className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7]/60 px-2 rounded-xl transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center shrink-0">
                            <Leaf size={17} />
                          </span>
                          <div>
                            <p className="text-[15px] font-medium text-[#1D1D1F]">{prop}</p>
                            <p className="text-[12px] text-[#6E6E73]">
                              {detail?.levelOfEvidence || 'Referencia tradicional'}
                            </p>
                          </div>
                        </div>
                        <ChevronRight size={17} className="text-[#86868B]" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {(analysis.traditionalUses || []).length > 0 && (
                <div className="apple-card p-6 space-y-3">
                  <h3 className="text-[16px] font-semibold text-[#1D1D1F]">Usos Históricos y Culturales</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysis.traditionalUses.map((use, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          const det = (analysis.traditionalDetails || []).find((d) => d.use === use);
                          setSelectedTraditional(
                            det || {
                              use,
                              history: `Uso histórico documentado en registros culturales para ${use.toLowerCase()}.`,
                              preparation: 'Preparación tradicional de cocina o infusión general.',
                            }
                          );
                        }}
                        className="px-4 py-2 rounded-full bg-[#F5F5F7] hover:bg-[#EAF4EE] hover:text-[#1F6F4A] text-[13px] font-medium text-[#1D1D1F] transition-colors"
                      >
                        {use}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(analysis.culinaryUses || []).length > 0 && (
                <div className="apple-card p-6 space-y-3">
                  <h3 className="text-[16px] font-semibold text-[#1D1D1F]">Usos culinarios</h3>
                  <ul className="space-y-1.5 text-[14px] text-[#6E6E73]">
                    {analysis.culinaryUses.map((item, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1F6F4A]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 3: PREPARACIONES (Phases 1, 2 & 3) */}
          {activeTab === 'prep' && (
            <motion.div
              key="prep"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              {isDangerous ? (
                <ToxicSpeciesPrepNotice
                  analysis={analysis}
                  pubmedUrl={pubmedUrl}
                  kewUrl={kewUrl}
                />
              ) : !activeRecipe ? (
                <>
                  {/* Traditional Preparations Container (Forest Green band) */}
                  <div className="rounded-3xl bg-white border border-[#1F6F4A]/15 shadow-[0_6px_24px_rgba(31,111,74,0.06)] overflow-hidden">
                    <div className="px-5 sm:px-6 py-4 bg-[#EAF4EE] border-b border-[#1F6F4A]/15 flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-[#1F6F4A] text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Droplets size={19} />
                      </span>
                      <div>
                        <h2 className="text-[18px] font-semibold text-[#1D1D1F] leading-tight">
                          Preparaciones Tradicionales
                        </h2>
                        <p className="text-[12px] text-[#3B5E4C]">
                          Proporción tradicional de referencia para cocina e infusión general, no dosis médicas.
                        </p>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 space-y-4">
                    {/* Culinary Portion Scaler */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                        Escalador de porciones culinarias
                      </p>
                      <div className="apple-segmented grid grid-cols-2 sm:grid-cols-4 gap-1 w-full border border-black/[0.06]">
                        {PORTION_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setPortionPresetId(preset.id)}
                            className={`px-2 py-2 rounded-full text-[12px] font-medium transition-all ${
                              portionPresetId === preset.id
                                ? 'bg-[#1F6F4A] text-white shadow-sm'
                                : 'text-[#6E6E73]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Method filter chips */}
                    {availableMethods.length > 1 && (
                      <div className="flex flex-wrap gap-1.5">
                        {['Todas', ...availableMethods].map((method) => (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setMethodFilter(method)}
                            className={`px-3 py-1 rounded-full text-[12px] font-medium border transition-all ${
                              methodFilter === method
                                ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                                : 'bg-white text-[#1D1D1F] border-black/[0.1]'
                            }`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Cards */}
                    {filteredGuides.length > 0 ? (
                      <div className="space-y-4">
                        {filteredGuides.map((guide, i) => {
                          const Icon = getMethodIcon(guide.method);
                          const mTheme = getMethodVisualTheme(guide.method);
                          const scaledMeasure = scaleIngredientText(
                            guide.householdMeasurement || '1 cucharadita (~1.5 g) por 200 ml',
                            activePreset.multiplier,
                            cabinetPlantState,
                            analysis.scientificName,
                            analysis.commonName
                          );
                          const visualCue = guide.tempVisualCue || getDefaultTempVisualCue(guide.temperature, guide.method);
                          return (
                            <div
                              key={i}
                              className={`rounded-2xl bg-white border border-black/[0.10] border-l-4 ${mTheme.stripe} shadow-[0_3px_14px_rgba(0,0,0,0.05)] overflow-hidden`}
                            >
                              {/* Colored Drawer Header */}
                              <div className={`px-4 py-3.5 ${mTheme.headerBg} border-b ${mTheme.headerBorder} flex items-start justify-between gap-3`}>
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${mTheme.iconBg}`}>
                                    <Icon size={19} />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h4 className="text-[15px] font-semibold text-[#1D1D1F]">
                                        {guide.method} de {guide.part}
                                      </h4>
                                      {guide.usageScope && (
                                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${mTheme.chip}`}>
                                          {guide.usageScope}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[12px] text-[#6E6E73]">
                                      {guide.temperature || '85–90 °C'} • {guide.time || '5–7 min'}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => initTimer(`${guide.method} de ${guide.part}`, guide.time)}
                                  className={`px-3 py-1.5 rounded-full border text-[12px] font-semibold flex items-center gap-1 hover:opacity-90 shrink-0 ${mTheme.chip}`}
                                >
                                  <Play size={12} /> {guide.time || '5 min'}
                                </button>
                              </div>

                              <div className="p-4 space-y-3.5">
                              <p className="text-[13px] text-[#1D1D1F] bg-[#F5F5F7] border border-black/[0.06] rounded-xl p-3">
                                <span className="font-semibold text-[#1F6F4A]">Para {activePreset.label}:</span>{' '}
                                {scaledMeasure}
                              </p>

                              {/* Visual temperature & sensory guide */}
                              <div className="space-y-2 text-[12px]">
                                <p className="text-[#3A3A3C]">
                                  <strong className="text-[#1D1D1F]">Señal visual del agua:</strong> {visualCue}
                                </p>
                                {guide.flavorProfile && guide.flavorProfile.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[#6E6E73] font-medium">Perfil:</span>
                                    {guide.flavorProfile.map((tag) => (
                                      <span key={tag} className={`px-2.5 py-0.5 rounded-full border font-medium text-[11px] ${mTheme.chip}`}>
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {guide.overExtractionTip && (
                                  <p className="text-[#6B4E16] bg-[#FFFBF0] px-3 py-2 rounded-xl border border-amber-200/80">
                                    <strong>Evitar sobre-extracción:</strong> {guide.overExtractionTip}
                                  </p>
                                )}
                              </div>

                              {/* Traditional Pairings */}
                              {guide.pairings && guide.pairings.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                  <p className="text-[11px] font-semibold text-[#6E6E73]">Maridajes aromáticos (abrir en Asistente IA)</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {guide.pairings.map((pair) => (
                                      <button
                                        key={pair.partnerPlant + pair.name}
                                        type="button"
                                        onClick={() => handleOpenPairingInAI(pair.partnerPlant, pair.name)}
                                        className="px-3 py-1.5 rounded-full bg-white border border-[#1F6F4A]/25 text-[#1F6F4A] text-[12px] font-medium hover:bg-[#EAF4EE] flex items-center gap-1"
                                      >
                                        <Sparkles size={12} /> {analysis.commonName} + {pair.partnerPlant}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveRecipe({
                                    title: `${guide.method} de ${guide.part}`,
                                    type: 'infusion',
                                    method: guide.method,
                                    usageScope: guide.usageScope,
                                    timeLabel: guide.time,
                                    temperature: guide.temperature,
                                    tempVisualCue: visualCue,
                                    flavorProfile: guide.flavorProfile,
                                    overExtractionTip: guide.overExtractionTip,
                                    shelfLife: guide.shelfLife,
                                    discardSigns: guide.discardSigns,
                                    pairings: guide.pairings,
                                    ingredients: [
                                      guide.householdMeasurement || '1 cucharadita (~1.5 g) de planta seca',
                                      `${guide.baseWaterMl || 200} ml de agua`,
                                    ],
                                    steps: guide.detailedInstructions,
                                    isScalable: true,
                                  });
                                  setCurrentStepIndex(0);
                                  setCheckedIngredients({});
                                  setRecipeSavedFlag(false);
                                  setTastingNote('');
                                }}
                                className="apple-btn-primary w-full py-2.5 text-[13px]"
                              >
                                Ver paso a paso y modo cocina
                              </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl bg-[#F5F5F7] text-[#6E6E73] text-[13px]">
                        No hay preparaciones listadas para este filtro.
                      </div>
                    )}
                    </div>
                  </div>

                  {/* Historical Preparations Container (Botanical Gold band) */}
                  {(analysis.masterPreparations || []).length > 0 && (
                    <div className="rounded-3xl bg-white border border-[#A67C2E]/25 shadow-[0_6px_24px_rgba(166,124,46,0.08)] overflow-hidden">
                      <div className="px-5 sm:px-6 py-4 bg-[#FBF6EB] border-b border-[#A67C2E]/20 flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-[#A67C2E] text-white flex items-center justify-center shrink-0 shadow-sm">
                          <Archive size={19} />
                        </span>
                        <div>
                          <h3 className="text-[18px] font-semibold text-[#1D1D1F] leading-tight">
                            Otras Preparaciones Históricas
                          </h3>
                          <p className="text-[12px] text-[#7A5C22]">
                            Oficio tradicional, maceración comparativa y calculadora dual (báscula o por hojas).
                          </p>
                        </div>
                      </div>
                      <div className="p-5 sm:p-6 space-y-4">
                        {analysis.masterPreparations!.map((master, i) => (
                          <HistoricalPrepTools
                            key={i}
                            prep={master}
                            plantCommonName={analysis.commonName}
                            plantScientificName={analysis.scientificName}
                            onOpenSteps={(method, dryGrams, liquidMl, ratioLabel) => {
                              setActiveRecipe({
                                title: master.title,
                                type: 'master',
                                method: method === 'warm' ? 'Baño María suave' : 'Maceración en frío',
                                usageScope: master.categoryTag,
                                timeLabel: method === 'warm' ? '120 min' : master.macerationDuration,
                                shelfLife: master.shelfLife,
                                discardSigns: master.discardSigns,
                                ingredients: [
                                  `${dryGrams} g de ${analysis.commonName} seca`,
                                  `${liquidMl} ml de ${master.mediumLabel || 'medio portador'} (${ratioLabel})`,
                                  ...(master.equipmentNeeded || []),
                                ],
                                steps: master.fullStepByStep || [],
                                isScalable: false,
                              });
                              setCurrentStepIndex(0);
                              setCheckedIngredients({});
                              setRecipeSavedFlag(false);
                              setTastingNote('');
                            }}
                            onOpenJarLabel={(payload) => {
                              const start = Date.now();
                              setJarLabelPayload({ prep: master, ...payload });
                              setJarLabelData({
                                title: master.title,
                                plantCommonName: analysis.commonName,
                                plantScientificName: analysis.scientificName,
                                categoryTag: master.categoryTag || 'Aromática',
                                startDate: start,
                                endDate: start + payload.durationDays * 24 * 60 * 60 * 1000,
                                medium: payload.medium,
                                artisanalRatio: payload.ratioLabel,
                                dryGrams: payload.dryGrams,
                                liquidMl: payload.liquidMl,
                                macerationMethod: payload.method,
                                notes: master.criticalNote,
                              });
                            }}
                            onSchedule={(payload) => {
                              setScheduleDays(payload.durationDays);
                              setPrepToSchedule({ prep: master, ...payload });
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* STEP-BY-STEP RECIPE VIEW */
                <div className="apple-card p-5 sm:p-6 space-y-5">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-black/[0.06]">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1F6F4A]">
                        {activeRecipe.method}
                        {activeRecipe.usageScope ? ` • ${activeRecipe.usageScope}` : ''}
                      </p>
                      <h2 className="text-xl font-semibold text-[#1D1D1F]">{activeRecipe.title}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveRecipe(null)}
                      className="w-9 h-9 rounded-full bg-[#F5F5F7] text-[#1D1D1F] flex items-center justify-center shrink-0"
                      aria-label="Cerrar paso a paso"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Contextual Safety Summary Banner */}
                  <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-amber-300/70 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[12px] font-semibold text-[#6B4E16] flex items-center gap-1.5">
                        <ShieldCheck size={15} /> Resumen de seguridad antes de preparar
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenSafetyGuardian}
                        className="text-[11px] font-semibold text-[#1F6F4A] underline underline-offset-2"
                      >
                        Consultar Guardián de Seguridad
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeRecipe.usageScope && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white text-[#1D1D1F] border border-amber-200 text-[11px] font-medium">
                          {activeRecipe.usageScope}
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-full bg-white text-[#6B4E16] border border-amber-200 text-[11px] font-medium">
                        Familia {analysis.family}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white text-[#6B4E16] border border-amber-200 text-[11px] font-medium">
                        Evitar en bebés/embarazo sin médico
                      </span>
                      {(analysis.drugInteractions?.length || 0) > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px] font-semibold">
                          {analysis.drugInteractions.length} posible(s) interacción(es)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Controls: Focus Mode, Share, Export PDF */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setShowFocusMode(true)}
                      className="apple-btn-primary py-2.5 px-2 text-[12px] flex items-center justify-center gap-1.5"
                    >
                      <Maximize2 size={14} /> Modo cocina
                    </button>
                    <button
                      type="button"
                      onClick={handleShareRecipe}
                      className="apple-btn-secondary py-2.5 px-2 text-[12px] flex items-center justify-center gap-1.5"
                    >
                      <Share2 size={14} /> Compartir
                    </button>
                    <button
                      type="button"
                      onClick={handleExportRecipePdf}
                      className="apple-btn-secondary py-2.5 px-2 text-[12px] flex items-center justify-center gap-1.5"
                    >
                      <FileDown size={14} /> PDF
                    </button>
                  </div>

                  {/* Portion Scaler + Fresh/Dry Toggle */}
                  {activeRecipe.isScalable && (
                    <div className="space-y-3">
                      <div className="apple-segmented grid grid-cols-2 sm:grid-cols-4 gap-1 w-full">
                        {PORTION_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setPortionPresetId(preset.id)}
                            className={`px-2 py-1.5 rounded-full text-[12px] font-medium ${
                              portionPresetId === preset.id
                                ? 'bg-white text-[#1D1D1F] shadow-sm'
                                : 'text-[#6E6E73]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="apple-segmented inline-flex">
                          <button
                            type="button"
                            onClick={() => setCabinetPlantState('dry')}
                            className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium ${
                              cabinetPlantState === 'dry' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                            }`}
                          >
                            Planta seca
                          </button>
                          <button
                            type="button"
                            onClick={() => setCabinetPlantState('fresh')}
                            className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium ${
                              cabinetPlantState === 'fresh' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                            }`}
                          >
                            Planta fresca
                          </button>
                        </div>
                        <KitchenScaleTooltip
                          scientificName={analysis.scientificName}
                          commonName={analysis.commonName}
                          state={cabinetPlantState}
                        />
                      </div>
                    </div>
                  )}

                  {/* Embedded Timer Panel (Deep Forest Drawer) */}
                  <div className="p-4 rounded-2xl bg-[#16241D] text-white flex items-center justify-between gap-3 border border-[#1F6F4A]/40">
                    <div className="flex items-center gap-3">
                      <Timer size={22} className={activeTimer?.finished ? 'text-amber-300' : 'text-emerald-400'} />
                      <div>
                        <p className="text-[11px] text-white/70">
                          {activeTimer?.finished ? '¡Reposo finalizado!' : `Temporizador • ${activeRecipe.timeLabel || '5 min'}`}
                        </p>
                        <p className="text-[22px] font-semibold font-mono leading-tight">
                          {activeTimer
                            ? `${Math.floor(activeTimer.timeLeft / 60)}:${String(activeTimer.timeLeft % 60).padStart(2, '0')}`
                            : `${parseMinutesFromDuration(activeRecipe.timeLabel)}:00`}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={toggleTimerPause}
                        className="px-4 py-2 rounded-full bg-[#1F6F4A] text-white text-[12px] font-semibold flex items-center gap-1.5"
                      >
                        {activeTimer?.active ? <Pause size={14} /> : <Play size={14} />}
                        <span>{activeTimer?.active ? 'Pausar' : activeTimer?.finished ? 'Repetir' : 'Iniciar'}</span>
                      </button>
                      {activeTimer && (
                        <button
                          type="button"
                          onClick={resetTimer}
                          className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"
                          aria-label="Reiniciar temporizador"
                        >
                          <RotateCcw size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Checklist with Profile Allergen Alerts */}
                  <div className="space-y-2">
                    <h3 className="text-[13px] font-semibold text-[#6E6E73]">
                      1. Ingredientes de referencia {activeRecipe.isScalable ? `(${activePreset.label})` : ''}
                    </h3>
                    {scaledIngredients.map((label, i) => {
                      const checked = !!checkedIngredients[i];
                      const allergenMatches = detectProfileAllergenMatches(label, analysis, userProfile);
                      const hasAllergen = allergenMatches.length > 0;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setCheckedIngredients((prev) => ({ ...prev, [i]: !prev[i] }))}
                          className={`w-full p-3 rounded-2xl border flex items-start gap-3 text-left transition-colors ${
                            hasAllergen
                              ? 'bg-red-50 border-red-300'
                              : checked
                              ? 'bg-[#EAF4EE]/60 border-[#1F6F4A]/20'
                              : 'bg-[#F5F5F7] border-transparent'
                          }`}
                        >
                          {checked ? (
                            <CheckCircle2 size={18} className="text-[#1F6F4A] shrink-0 mt-0.5" />
                          ) : hasAllergen ? (
                            <AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle size={18} className="text-[#86868B] shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-1 flex-1">
                            <span className={`text-[14px] block ${checked ? 'line-through text-[#6E6E73]' : 'text-[#1D1D1F]'}`}>
                              {label}
                            </span>
                            {hasAllergen && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-semibold">
                                <AlertTriangle size={10} /> Alerta de tu perfil: {allergenMatches.join(', ')}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Step */}
                  {normalizedSteps.length > 0 && (
                    <div className="p-5 rounded-2xl bg-[#1D1D1F] text-white space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-white/70">
                          2. Paso {currentStepIndex + 1} de {normalizedSteps.length}
                        </span>
                      </div>
                      <p className="text-[16px] leading-relaxed">{normalizedSteps[currentStepIndex]?.instruction}</p>
                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          disabled={currentStepIndex === 0}
                          onClick={() => setCurrentStepIndex((p) => Math.max(0, p - 1))}
                          className="flex-1 py-2.5 rounded-xl bg-white/10 text-white text-[13px] font-medium disabled:opacity-30 flex items-center justify-center gap-1"
                        >
                          <ChevronLeft size={16} /> Anterior
                        </button>
                        <button
                          type="button"
                          disabled={currentStepIndex >= normalizedSteps.length - 1}
                          onClick={() => setCurrentStepIndex((p) => Math.min(normalizedSteps.length - 1, p + 1))}
                          className="flex-1 py-2.5 rounded-xl bg-[#1F6F4A] text-white text-[13px] font-medium disabled:opacity-30 flex items-center justify-center gap-1"
                        >
                          Siguiente <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Save Recipe + Tasting Note (Gold Soft Drawer) */}
                  <div className="p-4 rounded-2xl bg-[#FBF6EB] border border-[#A67C2E]/25 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-[13px] font-semibold text-[#1D1D1F]">Guardar receta y nota personal de cata</h4>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setTastingRating(star)}
                            aria-label={`${star} estrellas`}
                          >
                            <Star
                              size={16}
                              className={star <= tastingRating ? 'text-[#A67C2E] fill-[#A67C2E]' : 'text-[#86868B]'}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      value={tastingNote}
                      onChange={(e) => setTastingNote(e.target.value)}
                      placeholder="Ej. Con 6 minutos me quedó más aromática y suave..."
                      className="apple-input w-full px-3.5 py-2.5 text-[13px] h-16 resize-none bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleSaveRecipeFavorite}
                      className={`w-full py-2.5 rounded-2xl text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        recipeSavedFlag
                          ? 'bg-[#EAF4EE] text-[#1F6F4A] border border-[#1F6F4A]/25'
                          : 'apple-btn-primary'
                      }`}
                    >
                      {recipeSavedFlag ? <Check size={15} /> : <Bookmark size={15} />}
                      <span>{recipeSavedFlag ? 'Guardada en Mis Favoritos' : 'Guardar receta en Favoritos'}</span>
                    </button>
                  </div>

                  {/* Shelf Life & Discard Signs */}
                  {activeRecipe.shelfLife && (
                    <div className="p-3.5 rounded-2xl bg-[#EAF4EE]/60 text-[12px] text-[#1D1D1F] space-y-1">
                      <p>
                        <strong>Conservación orientativa:</strong> {activeRecipe.shelfLife}
                      </p>
                      {activeRecipe.discardSigns && activeRecipe.discardSigns.length > 0 && (
                        <p className="text-[#6E6E73]">
                          <strong>Descartar si notas:</strong> {activeRecipe.discardSigns.join(', ')}.
                        </p>
                      )}
                    </div>
                  )}

                  <LegalDisclaimer variant="fixed" />
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 4: SEGURIDAD */}
          {activeTab === 'safety' && (
            <motion.div
              key="safety"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className={`apple-card p-6 space-y-4 ${isDangerous ? 'border-red-300 bg-red-50/40' : ''}`}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[18px] font-semibold text-[#1D1D1F]">Perfil de Seguridad y Toxicidad</h2>
                    <p className="text-[13px] text-[#6E6E73]">Referencia pública informativa</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[12px] font-semibold border ${safetyBadgeClass}`}>
                    {safetyLabel}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-black/[0.06]">
                  <div className="p-3.5 rounded-2xl bg-[#F5F5F7]">
                    <p className="text-[11px] text-[#86868B]">Nivel de toxicidad</p>
                    <p className="text-[16px] font-semibold text-[#1D1D1F] mt-0.5">{analysis.toxicity}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F5F5F7]">
                    <p className="text-[11px] text-[#86868B]">Clasificación</p>
                    <p className="text-[16px] font-semibold text-[#1D1D1F] mt-0.5">{safetyLabel}</p>
                  </div>
                </div>
              </div>

              <div className="apple-card p-6 space-y-2.5">
                <h3 className="text-[15px] font-semibold text-[#1D1D1F] flex items-center gap-2">
                  <Info size={17} className="text-[#1F6F4A]" /> Proporción tradicional de referencia
                </h3>
                <p className="text-[14px] text-[#6E6E73] leading-relaxed">
                  Las proporciones mostradas son referencias generales de cocina e infusión tradicional, no dosis médicas. Consulta siempre a tu médico antes de combinar plantas con medicamentos.
                </p>
                <p className="text-[13px] text-[#6B4E16] bg-[#FFFBF0] p-3.5 rounded-xl border border-amber-300/60">
                  No se recomienda la automedicación ni preparaciones caseras para bebés, niños pequeños, embarazo, lactancia o uso ocular sin supervisión médica profesional.
                </p>
              </div>

              {(analysis.precautions || []).length > 0 && (
                <div className="apple-card p-6 space-y-3">
                  <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Precauciones</h3>
                  <div className="space-y-2.5">
                    {analysis.precautions.map((pre, i) => (
                      <div key={i} className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50/70 border border-red-200/70">
                        <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" />
                        <p className="text-[13px] text-red-900 leading-relaxed">{pre}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(analysis.drugInteractions || []).length > 0 && (
                <div className="apple-card p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Posibles interacciones con medicamentos</h3>
                    <button
                      type="button"
                      onClick={handleOpenSafetyGuardian}
                      className="text-[12px] font-semibold text-[#1F6F4A]"
                    >
                      Abrir Guardián
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {analysis.drugInteractions.map((inter, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-[#F5F5F7] flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[14px] font-semibold text-[#1D1D1F]">{inter.drug}</p>
                          <p className="text-[13px] text-[#6E6E73]">{inter.effect}</p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                          {inter.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 5: REFERENCIAS */}
          {activeTab === 'data' && (
            <motion.div
              key="data"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className="apple-card p-6 space-y-4">
                <div>
                  <h2 className="text-[17px] font-semibold text-[#1D1D1F]">Composición y Referencias</h2>
                  <p className="text-[13px] text-[#6E6E73]">
                    Compuestos documentados en literatura académica. Esta ficha no afirma tratar ni prevenir enfermedades.
                  </p>
                </div>

                {(analysis.activePrinciples || []).length > 0 && (
                  <div className="space-y-3 pt-2">
                    {analysis.activePrinciples.map((ap, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-[13px]">
                          <span className="font-medium text-[#1D1D1F]">{ap.name}</span>
                          <span className="text-[#6E6E73]">{ap.percentage}% (ref.)</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F5F5F7] overflow-hidden">
                          <div
                            className="h-full bg-[#1F6F4A] rounded-full"
                            style={{ width: `${Math.min(100, Math.max(8, ap.percentage * 2))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {analysis.scientificEvidence && (
                  <p className="text-[14px] text-[#6E6E73] leading-relaxed pt-2 border-t border-black/[0.06]">
                    {analysis.scientificEvidence}
                  </p>
                )}
              </div>

              <div className="apple-card p-6 space-y-3">
                <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Fuentes académicas reales</h3>
                <a
                  href={pubmedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#EAF4EE] flex items-center justify-between gap-3 transition-colors"
                >
                  <div>
                    <p className="text-[15px] font-semibold text-[#1D1D1F]">PubMed</p>
                    <p className="text-[12px] text-[#6E6E73]">Literatura académica sobre {analysis.scientificName}</p>
                  </div>
                  <ExternalLink size={17} className="text-[#1F6F4A] shrink-0" />
                </a>
                <a
                  href={kewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#EAF4EE] flex items-center justify-between gap-3 transition-colors"
                >
                  <div>
                    <p className="text-[15px] font-semibold text-[#1D1D1F]">Kew Gardens (POWO)</p>
                    <p className="text-[12px] text-[#6E6E73]">Registro taxonómico oficial</p>
                  </div>
                  <ExternalLink size={17} className="text-[#1F6F4A] shrink-0" />
                </a>
              </div>
            </motion.div>
          )}

          {/* TAB 6: CONSERVACIÓN */}
          {activeTab === 'regulatory' && (
            <motion.div
              key="regulatory"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className="apple-card p-6 space-y-4">
                <div>
                  <h2 className="text-[17px] font-semibold text-[#1D1D1F]">Conservación y cuidados</h2>
                  <p className="text-[13px] text-[#6E6E73]">Guía educativa general para material vegetal seco.</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#F5F5F7]">
                    <p className="text-[11px] text-[#86868B]">Temperatura sugerida</p>
                    <p className="text-[18px] font-semibold text-[#1D1D1F] mt-0.5">15–25 °C</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F5F5F7]">
                    <p className="text-[11px] text-[#86868B]">Humedad relativa</p>
                    <p className="text-[18px] font-semibold text-[#1D1D1F] mt-0.5">&lt; 60 % HR</p>
                  </div>
                </div>
                {analysis.harvestSeason && (
                  <div className="p-4 rounded-2xl bg-[#EAF4EE]/60 space-y-1">
                    <div className="flex items-center gap-2 text-[#1F6F4A]">
                      <Clock size={15} />
                      <h4 className="text-[13px] font-semibold">Época habitual en literatura</h4>
                    </div>
                    <p className="text-[13px] text-[#1D1D1F]">
                      {analysis.harvestSeason.months?.length ? analysis.harvestSeason.months.join(', ') : 'No recolectar'}
                    </p>
                    <p className="text-[12px] text-[#6E6E73]">{analysis.harvestSeason.instructions}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mandatory Fixed Legal Disclaimer on EVERY plant card */}
        <LegalDisclaimer variant="fixed" />
      </div>

      {/* Floating Infusion Timer */}
      <AnimatePresence>
        {activeTimer && !showFocusMode && (
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] w-[calc(100%-2rem)] max-w-sm bg-[#1D1D1F] text-white rounded-2xl p-4 shadow-2xl flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Timer size={20} className={activeTimer.finished ? 'text-amber-300 shrink-0' : 'text-emerald-400 shrink-0'} />
              <div className="text-left min-w-0">
                <p className="text-[11px] text-white/70 truncate">
                  {activeTimer.finished ? '¡Listo!' : activeTimer.label}
                </p>
                <p className="text-[18px] font-semibold font-mono">
                  {Math.floor(activeTimer.timeLeft / 60)}:{String(activeTimer.timeLeft % 60).padStart(2, '0')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleTimerPause}
                className="w-8 h-8 rounded-full bg-[#1F6F4A] flex items-center justify-center"
                aria-label={activeTimer.active ? 'Pausar' : 'Reanudar'}
              >
                {activeTimer.active ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"
                aria-label="Reiniciar"
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                onClick={() => setActiveTimer(null)}
                className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"
                aria-label="Cerrar temporizador"
              >
                <X size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Local Toast */}
      <AnimatePresence>
        {localToast && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[650] px-4 py-2.5 rounded-full bg-[#1D1D1F] text-white text-[13px] font-medium shadow-xl"
          >
            {localToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Focus Cooking Mode */}
      {showFocusMode && activeRecipe && (
        <FocusCookingMode
          title={activeRecipe.title}
          steps={normalizedSteps}
          initialStepIndex={currentStepIndex}
          timer={activeTimer}
          onStartPauseTimer={toggleTimerPause}
          onResetTimer={resetTimer}
          onStepChange={setCurrentStepIndex}
          onClose={() => setShowFocusMode(false)}
        />
      )}

      {/* Jar Label Modal */}
      <AnimatePresence>
        {jarLabelData && (
          <JarLabelModal
            data={jarLabelData}
            onClose={() => {
              setJarLabelData(null);
              setJarLabelPayload(null);
            }}
            onSaveToDiary={() => {
              if (jarLabelPayload) {
                persistScheduledPrep(jarLabelPayload);
                setJarLabelData(null);
                setJarLabelPayload(null);
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* Category Save Modal */}
      <AnimatePresence>
        {showCategoryModal && (
          <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowCategoryModal(false)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl"
            >
              <div className="text-center space-y-1">
                <h3 className="text-lg font-semibold text-[#1D1D1F]">Guardar en favoritos</h3>
                <p className="text-[13px] text-[#6E6E73]">Elige una categoría para {analysis.commonName}</p>
              </div>
              <div className="space-y-2">
                {(['General', 'Uso Frecuente', 'Infusiones y Tés', 'Uso Culinario'] as FavoriteCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      onSave(cat);
                      setIsSaved(true);
                      setShowCategoryModal(false);
                      showToast(`Guardado en ${cat}`);
                    }}
                    className="w-full py-3 px-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#EAF4EE] hover:text-[#1F6F4A] text-[14px] font-medium text-[#1D1D1F] flex items-center justify-between"
                  >
                    <span>{cat}</span>
                    <ChevronRight size={16} className="opacity-50" />
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setShowCategoryModal(false)} className="w-full py-2 text-[13px] text-[#6E6E73]">
                Cancelar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Effect Detail Modal */}
      <AnimatePresence>
        {selectedEffect && (
          <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedEffect(null)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl text-left"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#1F6F4A] text-[11px] font-semibold">
                    {selectedEffect.levelOfEvidence}
                  </span>
                  <h3 className="text-xl font-semibold text-[#1D1D1F] mt-2">{selectedEffect.property}</h3>
                </div>
                <button type="button" onClick={() => setSelectedEffect(null)} className="p-1.5 text-[#86868B]"><X size={18} /></button>
              </div>
              <p className="text-[14px] text-[#6E6E73] leading-relaxed">{selectedEffect.description}</p>
              <LegalDisclaimer variant="fixed" />
              <button type="button" onClick={() => setSelectedEffect(null)} className="apple-btn-primary w-full py-3">
                Cerrar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Traditional Use Modal */}
      <AnimatePresence>
        {selectedTraditional && (
          <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedTraditional(null)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl text-left"
            >
              <div className="flex justify-between items-start gap-2">
                <h3 className="text-xl font-semibold text-[#1D1D1F]">{selectedTraditional.use}</h3>
                <button type="button" onClick={() => setSelectedTraditional(null)} className="p-1.5 text-[#86868B]"><X size={18} /></button>
              </div>
              <p className="text-[14px] text-[#6E6E73] leading-relaxed">{selectedTraditional.history}</p>
              <div className="p-4 rounded-2xl bg-[#F5F5F7]">
                <p className="text-[12px] font-semibold text-[#1D1D1F] mb-1">Referencia tradicional</p>
                <p className="text-[13px] text-[#6E6E73]">{selectedTraditional.preparation}</p>
              </div>
              <LegalDisclaimer variant="fixed" />
              <button type="button" onClick={() => setSelectedTraditional(null)} className="apple-btn-primary w-full py-3">
                Cerrar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Schedule Preparation Modal */}
      <AnimatePresence>
        {prepToSchedule && (
          <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPrepToSchedule(null)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-5 shadow-2xl text-left"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-[#1D1D1F]">Guardar en diario</h3>
                <button type="button" onClick={() => setPrepToSchedule(null)} className="p-1 text-[#86868B]"><X size={18} /></button>
              </div>
              <div className="p-3 rounded-2xl bg-[#F5F5F7] text-[12px] text-[#6E6E73] space-y-0.5">
                <p className="font-semibold text-[#1D1D1F]">{prepToSchedule.prep.title}</p>
                <p>
                  {prepToSchedule.dryGrams} g secos / {prepToSchedule.liquidMl} ml ({prepToSchedule.ratioLabel})
                </p>
                <p>{prepToSchedule.medium}</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[13px]">
                  <span className="text-[#6E6E73]">Días de maceración</span>
                  <span className="font-semibold text-[#1F6F4A]">{scheduleDays} días</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={60}
                  value={scheduleDays}
                  onChange={(e) => setScheduleDays(parseInt(e.target.value))}
                  className="w-full accent-[#1F6F4A]"
                />
              </div>
              <button type="button" onClick={confirmSchedulePrep} className="apple-btn-primary w-full py-3">
                Confirmar y guardar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AlchemicalCabinet;
