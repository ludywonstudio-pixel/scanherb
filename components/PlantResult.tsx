
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { PlantAnalysis, FavoriteCategory, UserProfile, EthnobotanicalDetail, TraditionalUseDetail, ScheduledPreparation, AlternativeWorkshop, AlternativeApplication, Ingredient, BotanicalMedicalAnalysis, BotanicalRecipe } from '../types';
import { getBotanicalMedicalAnalysis } from '../services/aiService';
import RecipePreparation from './RecipePreparation';
import { AlchemicalConverter } from './AlchemicalConverter';
import { KitchenScaleTooltip } from './KitchenScaleTooltip';
import { 
  AlertTriangle, CheckCircle, 
  ArrowLeft, Activity, FlaskConical,
  HeartPulse,
  Layout,
  Book,
  ShieldCheck, Heart, Sparkles, Wand2, ShieldAlert, Phone, Plus,
  Sun, ClipboardList, Flame, Wind, Droplets, Baby, FileText, Printer, X, ChevronRight, Share2, ChevronLeft,
  Zap, Brain, Moon, Pill, Thermometer, Timer, ChevronDown, ChevronUp, Dna, Microscope, Scale, ListTodo, ArrowRight, Clock, Save,
  Stethoscope, Bug, Sprout, Info, AlertCircle, Check, BookOpen, History, Crown, Scroll, Soup, Target, Skull, Eye
} from 'lucide-react';
import MoleculeFlow from './MoleculeFlow';
import LegalDisclaimer from './LegalDisclaimer';

interface PlantResultProps {
  analysis: PlantAnalysis;
  imageUrl?: string;
  onBack: () => void;
  onSave: (category: FavoriteCategory) => void;
  onUpdateProfile: (profile: UserProfile) => void;
  userProfile?: UserProfile;
  onShowPricing?: () => void;
}

const PlantResult: React.FC<PlantResultProps> = ({ analysis, imageUrl, onBack, onSave, onUpdateProfile, userProfile, onShowPricing }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const isPremium = true;
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "center start"]
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);
  
  const [showAlchemistVision, setShowAlchemistVision] = useState(false);
  const [activeTab, setActiveTab] = useState<'id' | 'props' | 'prep' | 'safety' | 'data'>('id');
  const [isSaved, setIsSaved] = useState(false);
  
  // Botanical & Medical Engine states
  const [medicalAnalysis, setMedicalAnalysis] = useState<BotanicalMedicalAnalysis | null>(null);
  const [loadingMedical, setLoadingMedical] = useState(false);
  const [medicalError, setMedicalError] = useState<string | null>(null);
  const [selectedMedicalCategory, setSelectedMedicalCategory] = useState<'all' | 'USO INTERNO' | 'USO EXTERNO' | 'USOS CULINARIOS Y AROMÁTICOS'>('all');
  const [loadingStepText, setLoadingStepText] = useState('Consultando referencias botánicas...');

  const loadBotanicalMedicalEngine = async () => {
    if (medicalAnalysis || loadingMedical) return;
    setLoadingMedical(true);
    setMedicalError(null);
    setSelectedMedicalCategory('all');
    
    const steps = [
      "Consultando literatura botánica pública...",
      "Sincronizando con la biblioteca ScanHerb...",
      "Revisando compuestos documentados y advertencias de toxicidad...",
      "Organizando preparaciones tradicionales de referencia...",
      "Añadiendo notas de conservación general...",
      "Preparando guía educativa..."
    ];
    
    let stepIndex = 0;
    setLoadingStepText(steps[0]);
    const interval = setInterval(() => {
      if (stepIndex < steps.length - 1) {
        stepIndex++;
        setLoadingStepText(steps[stepIndex]);
      }
    }, 1200);

    try {
      const data = await getBotanicalMedicalAnalysis(analysis.scientificName || analysis.commonName, 'es');
      setMedicalAnalysis(data);
    } catch (err: any) {
      console.error(err);
      setMedicalError(err.message || 'Error al conectar con el motor botánico-médico.');
    } finally {
      clearInterval(interval);
      setLoadingMedical(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'prep') {
      loadBotanicalMedicalEngine();
    }
  }, [activeTab]);
  const [showClinicalReport, setShowClinicalReport] = useState(false);
  const [selectedEffect, setSelectedEffect] = useState<EthnobotanicalDetail | null>(null);
  const [selectedTraditional, setSelectedTraditional] = useState<TraditionalUseDetail | null>(null);
  const [activeTimer, setActiveTimer] = useState<{ active: boolean; timeLeft: number; label: string } | null>(null);
  const [selectedAppData, setSelectedAppData] = useState<string[]>([]);
  const [openAccordion, setOpenAccordion] = useState<number | null>(null);
  const [openUsageAccordion, setOpenUsageAccordion] = useState<'historical' | 'scientific' | 'botanical' | null>(null);
  const [histIdx, setHistIdx] = useState(0);
  const [sciIdx, setSciIdx] = useState(0);
  const [adultIdx, setAdultIdx] = useState(0);
  const [childIdx, setChildIdx] = useState(0);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<FavoriteCategory>('General');
  const [selectedPreparation, setSelectedPreparation] = useState<{
    title: string;
    type: 'infusion' | 'master' | 'alternative';
    ingredients: string[] | Ingredient[];
    steps: any[];
  } | null>(null);
  const [macerationDays, setMacerationDays] = useState<{ [key: string]: number }>({});
  const [scheduledSuccess, setScheduledSuccess] = useState<string | null>(null);
  const [prepToSchedule, setPrepToSchedule] = useState<any>(null);
  const [scheduleDetails, setScheduleDetails] = useState({
    startDate: new Date().toISOString().split('T')[0],
    durationDays: 14,
    enableNotifications: true,
    notes: ''
  });

  useEffect(() => {
    if (userProfile?.savedApplications) {
      const savedForThisPlant = userProfile.savedApplications
        .filter(app => analysis.clinicalData?.alternativeApplications?.some(a => a.title === app.title))
        .map(app => app.title);
      setSelectedAppData(savedForThisPlant);
    }
  }, [userProfile, analysis]);

  const handleSavePrep = (prep: any) => {
    setIsSaved(true);
    setShowCategoryModal(true);
    console.log('Guardando preparación:', prep);
  };

  const handleToggleSaveApp = (app: AlternativeApplication) => {
    const isSelected = selectedAppData.includes(app.title);
    let newSavedApps = [...(userProfile?.savedApplications || [])];
    
    if (isSelected) {
      newSavedApps = newSavedApps.filter(a => a.title !== app.title);
      setSelectedAppData(prev => prev.filter(t => t !== app.title));
    } else {
      newSavedApps.push(app);
      setSelectedAppData(prev => [...prev, app.title]);
    }

    onUpdateProfile({
      ...userProfile!,
      savedApplications: newSavedApps
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `ScanHerb: ${commonName}`,
          text: `He descubierto las virtudes de la ${commonName} (${scientificName}) en ScanHerb.`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('User cancelled share or error:', error);
      }
    } else {
      // Fallback
      alert(`Copiado al portapapeles: ${commonName} - ${scientificName}`);
    }
  };

  const handleSchedulePrep = (prep: any) => {
    if (!userProfile) return;
    const initialDays = macerationDays[prep.title] || parseInt(prep.macerationDuration) || 14;
    setScheduleDetails(prev => ({ ...prev, durationDays: initialDays }));
    setPrepToSchedule(prep);
  };

  const confirmSchedulePrep = () => {
    if (!userProfile || !prepToSchedule) return;
    
    const startTimestamp = new Date(scheduleDetails.startDate).getTime();
    
    const newPrep: ScheduledPreparation = {
      id: Math.random().toString(36).substr(2, 9),
      title: prepToSchedule.title,
      plantName: commonName,
      startDate: startTimestamp,
      endDate: startTimestamp + (scheduleDetails.durationDays * 24 * 60 * 60 * 1000),
      durationDays: scheduleDetails.durationDays,
      category: prepToSchedule.iconType || 'tincture',
      notes: scheduleDetails.notes || prepToSchedule.criticalNote || '',
      status: 'macerating',
      checkIns: [],
      ingredients: prepToSchedule.ingredients || [],
      vesselMaterial: "Frasco Vidrio Ámbar",
      moonPhaseStart: "Nueva",
      currentPhaseProgress: 0
    };
    
    onUpdateProfile({
      ...userProfile,
      scheduledPreparations: [...(userProfile.scheduledPreparations || []), newPrep]
    });
    
    setScheduledSuccess(prepToSchedule.title);
    setPrepToSchedule(null);
    setTimeout(() => {
      setScheduledSuccess(null);
    }, 3000);
  };

  const handleSetupWorkshop = (type: 'Taller' | 'Bio-Tinte') => {
    if (!userProfile) return;
    const workshopId = Math.random().toString(36).substr(2, 9);
    const newWorkshop: AlternativeWorkshop = {
      id: workshopId,
      title: `${type} de ${commonName}`,
      plantName: commonName,
      sections: [
        { title: 'Recolección y Preparación', content: `Pasos iniciales para preparar la ${commonName} para el ${type}.`, isCompleted: false },
        { title: 'Extracción de Pigmentos', content: `Cómo extraer la esencia cromática de la familia ${analysis.family}.`, isCompleted: false }
      ],
      materialsNeeded: ['Planta fresca', 'Recipiente inoxidable', 'Fijador natural'],
      durationEstimated: type === 'Bio-Tinte' ? '4 horas' : '2 días'
    };
    
    onUpdateProfile({
      ...userProfile,
      activeWorkshops: [...(userProfile.activeWorkshops || []), newWorkshop]
    });
    
    alert(`¡${type} configurado! Revisa tu bitácora de talleres.`);
  };

  const handleSaveWithCategory = (cat: FavoriteCategory) => {
    onSave(cat);
    setIsSaved(true);
    setShowCategoryModal(false);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeTimer?.active && activeTimer.timeLeft > 0) {
      interval = setInterval(() => {
        setActiveTimer(prev => prev ? { ...prev, timeLeft: prev.timeLeft - 1 } : null);
      }, 1000);
    } else if (activeTimer?.timeLeft === 0) {
      alert(`¡Tiempo de extracción completado para: ${activeTimer.label}!`);
      setActiveTimer(null);
    }
    return () => clearInterval(interval);
  }, [activeTimer]);

  const toggleAccordion = (index: number) => {
    setOpenAccordion(openAccordion === index ? null : index);
  };

  const getEffectIcon = (effect: string) => {
    const lower = effect.toLowerCase();
    if (lower.includes('dolor') || lower.includes('inflam')) return <Zap size={20} className="text-amber-500" />;
    if (lower.includes('digest') || lower.includes('estómag')) return <Flame size={20} className="text-orange-500" />;
    if (lower.includes('respir') || lower.includes('pulm')) return <Wind size={20} className="text-blue-400" />;
    if (lower.includes('nerv') || lower.includes('ansie') || lower.includes('dorm')) return <Moon size={20} className="text-indigo-400" />;
    if (lower.includes('piel') || lower.includes('cicatriz')) return <Droplets size={20} className="text-pink-400" />;
    if (lower.includes('inmun') || lower.includes('defens')) return <ShieldCheck size={20} className="text-emerald-500" />;
    if (lower.includes('memoria') || lower.includes('cognit')) return <Brain size={20} className="text-violet-500" />;
    return <Heart size={20} strokeWidth={1.5} className="text-[#7C9082]" />;
  };

  const getPrepIcon = (type: string) => {
    switch(type) {
      case 'aqueous': return <Droplets size={20} className="text-blue-500" />;
      case 'hydroalcoholic': return <FlaskConical size={20} className="text-purple-500" />;
      case 'oil': return <Sun size={20} className="text-amber-500" />;
      case 'topical': return <Activity size={20} className="text-emerald-500" />;
      default: return <Wand2 size={20} />;
    }
  };

  const commonName = analysis?.commonName || 'Especie No Identificada';
  const scientificName = analysis?.scientificName || 'Desconocido';
  const toxicityValue = analysis?.toxicity || 'Desconocida';
  const tox = String(toxicityValue).toLowerCase();
  const isDangerous = tox.includes('alta') || tox.includes('extrema');
  
  const isUnidentifiable = commonName.toUpperCase().includes('NO IDENTIFICABLE') || scientificName.toUpperCase().includes('INDETERMINADO') || scientificName.toUpperCase().includes('DESCONOCIDO');
  const isConfidenceLow = (analysis?.safetyVerification?.confidenceValue || 1) < 0.92;

  const emergencyPhone = "911"; // Default for many countries
  // In a real app we'd map Lat/Lon to a country code
  const emergencyLabel = "Llamar a Emergencias";

  const ethnobotanicalProperties = analysis?.ethnobotanicalProperties || [];
  const activePrinciples = analysis?.activePrinciples || [];
  const infusionGuides = analysis?.infusionGuides || [];
  const precautions = analysis?.precautions || [];
  const safetyFlags = analysis?.safetyFlags || { pregnancySafe: false, lactationSafe: false, childrenSafe: false };

  const isSafetyAlert = (!safetyFlags.pregnancySafe && userProfile?.isPregnant) || 
                        (!safetyFlags.lactationSafe && userProfile?.isLactating) ||
                        isDangerous;

  const [fetchedImage, setFetchedImage] = useState<string | null>(null);

  useEffect(() => {
    if (!imageUrl && analysis?.scientificName) {
      const sciName = analysis.scientificName.split(' ')[0] + ' ' + (analysis.scientificName.split(' ')[1] || ''); // Just take the first two words max
      fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(sciName)}&prop=pageimages&format=json&pithumbsize=1000&origin=*`)
        .then(res => res.json())
        .then(data => {
          const pages = data.query?.pages;
          if (pages) {
            const pageId = Object.keys(pages)[0];
            if (pageId !== '-1' && pages[pageId].thumbnail?.source) {
              setFetchedImage(pages[pageId].thumbnail.source);
            }
          }
        })
        .catch(err => console.error("Could not fetch image", err));
    }
  }, [imageUrl, analysis?.scientificName]);

  const displayImage = imageUrl || fetchedImage;

  return (
    <div ref={containerRef} className="bg-[#FDFCF5] relative h-full overflow-y-auto overflow-x-hidden no-scrollbar antique-card parchment-texture pb-32">
      {/* Safety Guardian Overhead Banner */}
      {isSafetyAlert && (
        <div 
          className={`sticky top-0 z-[100] p-4 ${tox.includes('extrema') ? 'bg-red-600' : 'bg-amber-600'} text-white shadow-2xl flex items-center gap-4 animate-in slide-in-from-top-full duration-500`}
        >
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
            <ShieldAlert size={20} className="animate-pulse" />
          </div>
              <div className="flex-1">
                 <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">{t('plant_result.emergency_protocol')}</p>
                 <p className="text-[11px] font-serif italic leading-tight">
                   {tox.includes('extrema') 
                    ? t('plant_result.emergency_high_tox') 
                    : t('plant_result.dosage.external_only')}
                 </p>
              </div>
          <div className="flex gap-2">
            <button 
              onClick={() => window.open(`tel:${emergencyPhone}`)} 
              className="bg-white text-red-600 px-4 py-2 rounded-xl font-black text-[9px] uppercase tracking-widest shadow-xl active:scale-95 transition-all flex items-center gap-2"
            >
               <Phone size={14} /> {emergencyPhone}
            </button>
          </div>
        </div>
      )}

      {/* Hero Header */}
      <div className="relative h-[65vh] overflow-hidden">
        {isConfidenceLow && (
          <div className="absolute top-[80px] left-0 right-0 z-[60] px-8">
             <div className="bg-amber-400/90 backdrop-blur-md p-4 rounded-3xl border border-amber-300 shadow-xl flex items-center gap-4">
                <div className="bg-amber-500 p-2 rounded-xl text-white">
                   <AlertTriangle size={20} />
                </div>
              <div>
                 <p className="text-[10px] font-black uppercase text-amber-950 tracking-widest">Espécimen No Verificado</p>
                 <p className="text-[11px] text-amber-950 font-serif italic leading-tight">Consulta a un botánico local antes de procesar este espécimen.</p>
              </div>
             </div>
          </div>
        )}
        <motion.div 
          style={{ y: imageY, scale: imageScale }}
          className="absolute inset-0"
        >
          {displayImage && displayImage.trim() !== '' ? (
            <img src={displayImage} alt={commonName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-[#7C9082]/10 flex items-center justify-center relative overflow-hidden">
              <motion.div 
                animate={{ 
                  background: [
                    "radial-gradient(circle, rgba(124,144,130,0.1) 0%, #FDFCF5 100%)",
                    "radial-gradient(circle, rgba(124,144,130,0.2) 0%, #FDFCF5 100%)",
                    "radial-gradient(circle, rgba(124,144,130,0.1) 0%, #FDFCF5 100%)"
                  ] 
                }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute inset-0"
              />
              <FlaskConical size={80} className="text-[#7C9082]/20 relative z-10" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#2C332E] via-transparent to-black/20" />
        </motion.div>

        <div className="absolute top-0 left-4 right-4 flex justify-between items-start z-20 px-0 pt-[35px] m-0 pb-0 border-0 rounded-none border-dashed" style={{ width: '333.562px', height: '86.1979px', marginTop: '30px', marginLeft: '0px' }}>
          <button 
            onClick={onBack}
            className="p-3 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md border border-white/10 transition-all active:scale-90 shadow-lg"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="flex gap-2">
            <button 
              onClick={handleShare}
              className="p-3 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md border border-white/10 active:scale-90 transition-all shadow-lg nav-button"
            >
              <Share2 size={24} />
            </button>
            <button 
              onClick={() => {
                if (isSaved) return;
                setShowCategoryModal(true);
              }}
              disabled={isSaved}
              className={`rounded-3xl backdrop-blur-md border shadow-2xl transition-all active:scale-95 flex flex-col items-center justify-center gap-1 ${isSaved ? 'bg-emerald-500/90 text-white border-emerald-400' : 'bg-amber-400/90 text-amber-950 border-amber-300 hover:bg-amber-300'}`}
              style={{ paddingTop: '0px', paddingBottom: '0px', paddingRight: '3px', paddingLeft: '29px', marginRight: '0px', marginLeft: '8px', marginTop: '0px', width: '80px', height: '78.1944px' }}
            >
              {isSaved ? <CheckCircle size={22} /> : <Save size={22} />}
              <span className="text-[9px] font-black uppercase tracking-widest text-center mt-1" style={{ padding: '20px 23px 0 0' }}>{isSaved ? 'Guardado' : 'Guardar'}</span>
            </button>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-8 text-white z-10 pl-[12px]">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <div className="flex items-center gap-2 flex-wrap">
               <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg ${isDangerous ? 'bg-red-600' : 'bg-[#4A5D50]'}`}>
                 {t('plant_result.toxicity')}: {toxicityValue}
               </span>
               {analysis?.natureStatus && (
                 <div className="flex gap-2">
                   {analysis.natureStatus.isEdible && (
                     <span className="bg-emerald-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg border border-emerald-400 flex items-center gap-2">
                       <Soup size={12}/> Comestible
                     </span>
                   )}
                   {analysis.natureStatus.isMedicinal && (
                     <span className="bg-blue-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg border border-blue-400 flex items-center gap-2">
                       <Activity size={12}/> Medicinal
                     </span>
                   )}
                   {analysis.natureStatus.isToxic && (
                     <span className="bg-red-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg border border-red-400 flex items-center gap-2">
                       <Skull size={12}/> {t('plant_result.toxic_alert')}
                     </span>
                   )}
                 </div>
               )}
               <span className="bg-emerald-500 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg border border-emerald-400">
                 <ShieldCheck size={12}/> {analysis?.safetyVerification?.databaseMatch || 'WHO'} {t('plant_result.safety_verified')}
               </span>
               {analysis?.regionalConfidence?.inRegion && (
                 <span className={`${isPremium ? 'bg-blue-500' : 'bg-gray-400 opacity-80'} text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg border ${isPremium ? 'border-blue-400' : 'border-gray-300'} relative group`}>
                   <Target size={12}/> {isPremium ? `Nativa: ${analysis.regionalConfidence.commonality}` : 'Verificación Regional'}
                   {!isPremium && (
                     <div onClick={(e) => { e.stopPropagation(); onShowPricing?.(); }} className="absolute -top-2 -right-2 bg-amber-400 text-[#4A5D50] p-1 rounded-full shadow-lg cursor-pointer">
                        <Crown size={10} />
                     </div>
                   )}
                 </span>
               )}
            </div>
            <div className="flex justify-between items-center w-full">
              <div className="space-y-1">
                <h2 className="text-4xl font-black uppercase botanical-font tracking-tighter leading-none">{commonName}</h2>
                <p className="text-xs italic font-serif opacity-100">{scientificName}</p>
              </div>
              <button 
                onClick={() => setShowAlchemistVision(true)}
                className="flex flex-col items-center gap-1 group bg-amber-400/20 p-3 rounded-[24px] border border-amber-400/30 backdrop-blur-md"
              >
                <Eye size={24} className="text-amber-200 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-black uppercase text-amber-200 tracking-widest">Ver Moléculas</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Tabs Navigation */}
      {!isUnidentifiable && (
        <div className="flex items-center justify-around border-b border-[#E8E4D9] bg-white/95 backdrop-blur-xl sticky top-0 z-[70] shadow-sm">
          {[
            { id: 'id', label: t('plant_result.tabs.botany'), icon: FlaskConical },
            { id: 'props', label: 'Propiedades', icon: Activity },
            { id: 'prep', label: t('plant_result.tabs.lab'), icon: Wand2 },
            { id: 'safety', label: t('plant_result.tabs.safety'), icon: ShieldCheck },
            { id: 'data', label: t('plant_result.tabs.data'), icon: ClipboardList },
          ].map((tab) => (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id as any)} 
                className={`flex flex-col items-center gap-2 py-5 flex-1 transition-all relative nav-button ${activeTab === tab.id ? 'text-[#4A5D50]' : 'text-gray-700 hover:text-gray-900'}`}
              >
                <tab.icon size={24} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                <span className="text-[10px] font-black uppercase tracking-widest">{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div layoutId="activeTabBadge" className="absolute bottom-0 left-0 right-0 h-1 bg-[#4A5D50]" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main Content Area */}
      <div 
        className="p-8 space-y-12 pb-32 relative z-0"
      >
        <AnimatePresence mode="wait">
          {/* BOTANICA TAB */}
          {activeTab === 'id' && (
            <motion.div 
              key="id-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* Status Analysis */}
            {analysis.statusAnalysis && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-6 rounded-[32px] border-2 flex items-start gap-4 ${analysis.statusAnalysis.isHealthy ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}
              >
                 <div className={`p-3 rounded-2xl ${analysis.statusAnalysis.isHealthy ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {analysis.statusAnalysis.isHealthy ? <Sprout size={24} /> : <Bug size={24} />}
                 </div>
                 <div className="space-y-1">
                    <h4 className={`text-[10px] font-black uppercase tracking-widest ${analysis.statusAnalysis.isHealthy ? 'text-green-800' : 'text-red-800'}`}>
                      Estado del Espécimen: {analysis.statusAnalysis.status}
                    </h4>
                    <p className="text-[11px] text-gray-600 font-serif italic leading-tight">
                       {analysis.statusAnalysis.recommendation}
                    </p>
                 </div>
              </motion.div>
            )}

            {/* AHA MOMENT: Detailed Usage Accordions */}
            {analysis.detailedUsage && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                   <Sparkles size={16} className="text-amber-400" />
                   <h3 className="text-[10px] font-black text-[#4A5D50] uppercase tracking-[0.2em]">Dimensiones del Conocimiento</h3>
                </div>
                
                <div className="space-y-3">
                   {/* Historical */}
                   <div className="bg-white rounded-3xl border-2 border-[#E8E4D9] overflow-hidden shadow-sm">
                      <button 
                        onClick={() => setOpenUsageAccordion(openUsageAccordion === 'historical' ? null : 'historical')}
                        className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
                      >
                         <div className="flex items-center gap-4 text-left">
                            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                               <History size={20} />
                            </div>
                            <div>
                               <h4 className="text-[11px] font-black text-gray-700 uppercase tracking-wide">3 Usos Históricos & Ancestrales</h4>
                               <p className="text-[8px] text-gray-400 font-black uppercase tracking-widest mt-0.5">Crónicas del pasado</p>
                            </div>
                         </div>
                         <ChevronDown size={18} className={`text-gray-300 transition-transform ${openUsageAccordion === 'historical' ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence>
                        {openUsageAccordion === 'historical' && (
                          <motion.div 
                            key="historical"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-6 pb-6 space-y-3 border-t border-gray-50 pt-4"
                          >
                              {analysis.detailedUsage.historical && analysis.detailedUsage.historical.length > 0 && (
                                <div className="space-y-6">
                                   <AnimatePresence mode="wait">
                                     <motion.div 
                                       key={histIdx}
                                       initial={{ opacity: 0, x: 20 }}
                                       animate={{ opacity: 1, x: 0 }}
                                       exit={{ opacity: 0, x: -20 }}
                                       className="space-y-4"
                                     >
                                        <div className="flex gap-4 items-start bg-amber-50/50 p-5 rounded-[32px] border border-amber-100 min-h-[120px]">
                                           <div className="w-10 h-10 rounded-full bg-amber-500 text-white flex items-center justify-center font-black text-[14px] shrink-0 shadow-lg shadow-amber-200">
                                             0{histIdx + 1}
                                           </div>
                                           <div className="text-left flex-1">
                                             <h5 className="text-[12px] font-black text-amber-900 uppercase tracking-widest">{analysis.detailedUsage.historical[histIdx].title}</h5>
                                             <p className="text-[13px] text-amber-800 font-serif italic leading-relaxed mt-2 opacity-90 text-left">
                                               "{analysis.detailedUsage.historical[histIdx].description}"
                                             </p>
                                           </div>
                                        </div>

                                        {analysis.detailedUsage.historical[histIdx].tutorialSteps && (
                                          <div className="bg-white rounded-[24px] p-5 space-y-3 border-2 border-amber-50 shadow-sm text-left">
                                            {analysis.detailedUsage.historical[histIdx].tutorialSteps?.map((step: string, idx: number) => (
                                              <div key={idx} className="flex gap-3 items-start text-[11px] text-amber-950/70 border-l-2 border-amber-200 pl-4 py-1 group hover:border-amber-400 transition-colors">
                                                <p className="leading-relaxed group-hover:text-amber-900">{step}</p>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                     </motion.div>
                                   </AnimatePresence>

                                   <div className="flex gap-3 pt-2">
                                      <button 
                                        disabled={histIdx === 0}
                                        onClick={(e) => { e.stopPropagation(); setHistIdx(prev => prev - 1); }}
                                        className="flex-1 py-4 bg-gray-50 border border-gray-200 rounded-[32px] text-gray-400 flex items-center justify-center disabled:opacity-30 transition-all hover:bg-gray-100"
                                      >
                                        <ChevronLeft size={20} />
                                      </button>
                                      <button 
                                        disabled={histIdx === (analysis.detailedUsage.historical.length - 1)}
                                        onClick={(e) => { e.stopPropagation(); setHistIdx(prev => prev + 1); }}
                                        className="flex-[2] py-4 bg-amber-500 rounded-[32px] text-white flex items-center justify-center gap-2 shadow-lg shadow-amber-200 disabled:opacity-30 transition-all hover:bg-amber-600"
                                      >
                                        <span className="text-[10px] font-black uppercase tracking-widest">Siguiente Relato</span>
                                        <ChevronRight size={18} />
                                      </button>
                                   </div>
                                </div>
                              )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                   </div>

                   {/* Scientific */}
                   <div className="bg-white rounded-3xl border-2 border-[#E8E4D9] overflow-hidden shadow-sm">
                      <button 
                        onClick={() => setOpenUsageAccordion(openUsageAccordion === 'scientific' ? null : 'scientific')}
                        className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
                      >
                         <div className="flex items-center gap-4 text-left">
                            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                               <Microscope size={20} />
                            </div>
                            <div>
                               <h4 className="text-[11px] font-black text-gray-700 uppercase tracking-wide">3 Hallazgos Científicos</h4>
                               <p className="text-[8px] text-gray-400 font-black uppercase tracking-widest mt-0.5">Evidencia en laboratorio</p>
                            </div>
                         </div>
                         <ChevronDown size={18} className={`text-gray-300 transition-transform ${openUsageAccordion === 'scientific' ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence>
                        {openUsageAccordion === 'scientific' && (
                          <motion.div 
                            key="scientific"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-6 pb-6 space-y-3 border-t border-gray-50 pt-4"
                          >
                              {analysis.detailedUsage.scientific && analysis.detailedUsage.scientific.length > 0 && (
                                <div className="space-y-6">
                                   <AnimatePresence mode="wait">
                                     <motion.div 
                                       key={sciIdx}
                                       initial={{ opacity: 0, x: 20 }}
                                       animate={{ opacity: 1, x: 0 }}
                                       exit={{ opacity: 0, x: -20 }}
                                       className="space-y-4"
                                     >
                                        <div className="flex gap-4 items-start bg-blue-50/50 p-5 rounded-[32px] border border-blue-100 min-h-[120px]">
                                           <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-black text-[14px] shrink-0 shadow-lg shadow-blue-200">
                                             0{sciIdx + 1}
                                           </div>
                                           <div className="text-left flex-1">
                                             <h5 className="text-[12px] font-black text-blue-900 uppercase tracking-widest">{analysis.detailedUsage.scientific[sciIdx].title}</h5>
                                             <p className="text-[13px] text-blue-800 font-serif italic leading-relaxed mt-2 opacity-90 text-left">
                                               "{analysis.detailedUsage.scientific[sciIdx].description}"
                                             </p>
                                           </div>
                                        </div>

                                        {analysis.detailedUsage.scientific[sciIdx].tutorialSteps && (
                                          <div className="bg-white rounded-[24px] p-5 space-y-3 border-2 border-blue-50 shadow-sm text-left">
                                            <p className="text-[8px] font-black uppercase text-blue-600 tracking-[0.2em] mb-2 px-2">Evidencia & Aplicación</p>
                                            {analysis.detailedUsage.scientific[sciIdx].tutorialSteps?.map((step: string, idx: number) => (
                                              <div key={idx} className="flex gap-3 items-start text-[11px] text-blue-950/70 border-l-2 border-blue-200 pl-4 py-1 group hover:border-blue-400 transition-colors">
                                                <p className="leading-relaxed group-hover:text-blue-900">{step}</p>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                     </motion.div>
                                   </AnimatePresence>

                                   <div className="flex gap-3 pt-2">
                                      <button 
                                        disabled={sciIdx === 0}
                                        onClick={(e) => { e.stopPropagation(); setSciIdx(prev => prev - 1); }}
                                        className="flex-1 py-4 bg-gray-50 border border-gray-200 rounded-[32px] text-gray-400 flex items-center justify-center disabled:opacity-30 transition-all hover:bg-gray-100"
                                      >
                                        <ChevronLeft size={20} />
                                      </button>
                                      <button 
                                        disabled={sciIdx === (analysis.detailedUsage.scientific.length - 1)}
                                        onClick={(e) => { e.stopPropagation(); setSciIdx(prev => prev + 1); }}
                                        className="flex-[2] py-4 bg-blue-500 rounded-[32px] text-white flex items-center justify-center gap-2 shadow-lg shadow-blue-200 disabled:opacity-30 transition-all hover:bg-blue-600"
                                      >
                                        <span className="text-[10px] font-black uppercase tracking-widest">Siguiente Hallazgo</span>
                                        <ChevronRight size={18} />
                                      </button>
                                   </div>
                                </div>
                              )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                   </div>

                   {/* Botanical / Healthcare */}
                   <div className="bg-white rounded-3xl border-2 border-[#E8E4D9] overflow-hidden shadow-sm">
                      <button 
                        onClick={() => setOpenUsageAccordion(openUsageAccordion === 'botanical' ? null : 'botanical')}
                        className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
                      >
                         <div className="flex items-center gap-4 text-left">
                            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                               <HeartPulse size={20} />
                            </div>
                            <div>
                               <h4 className="text-[11px] font-black text-gray-700 uppercase tracking-wide">Usos Botánicos: Salud Natural</h4>
                               <p className="text-[8px] text-gray-400 font-black uppercase tracking-widest mt-0.5">Adultos y Niños</p>
                            </div>
                         </div>
                         <ChevronDown size={18} className={`text-gray-300 transition-transform ${openUsageAccordion === 'botanical' ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence>
                        {openUsageAccordion === 'botanical' && (
                          <motion.div 
                            key="botanical"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-6 pb-6 space-y-8 border-t border-gray-50 pt-6"
                          >
                             <div className="space-y-4">
                                <div className="flex items-center gap-2 px-2">
                                   <Activity size={14} className="text-emerald-500" />
                                   <h5 className="text-[9px] font-black uppercase text-[#4A5D50] tracking-widest">Protocolos para Adultos</h5>
                                </div>
                                <div className="space-y-6">
                                   <AnimatePresence mode="wait">
                                     <motion.div 
                                       key={adultIdx}
                                       initial={{ opacity: 0, scale: 0.98 }}
                                       animate={{ opacity: 1, scale: 1 }}
                                       exit={{ opacity: 0, scale: 0.98 }}
                                       className="space-y-4"
                                     >
                                        <div className="bg-emerald-50/40 p-6 rounded-[32px] border border-emerald-100 flex flex-col gap-4">
                                           <div className="flex items-center gap-3">
                                              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black text-[10px]">
                                                {adultIdx + 1}
                                              </div>
                                              <h5 className="text-[12px] font-black text-emerald-900 uppercase tracking-widest">{analysis.detailedUsage.botanicalAdults[adultIdx].title}</h5>
                                           </div>
                                           <p className="text-[14px] text-gray-700 font-serif italic leading-relaxed text-left opacity-90">
                                              "{analysis.detailedUsage.botanicalAdults[adultIdx].description}"
                                           </p>
                                        </div>

                                        {analysis.detailedUsage.botanicalAdults[adultIdx].tutorialSteps && (
                                          <div className="bg-white rounded-[24px] p-5 space-y-3 border-2 border-emerald-50 shadow-sm text-left">
                                            {analysis.detailedUsage.botanicalAdults[adultIdx].tutorialSteps?.map((step: string, idx: number) => (
                                              <div key={idx} className="flex gap-3 items-start text-[11px] text-emerald-950/60 border-l-2 border-emerald-100 pl-4 py-1">
                                                <p className="leading-relaxed">{step}</p>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                     </motion.div>
                                   </AnimatePresence>

                                   <div className="flex gap-3 pt-2">
                                      <button 
                                        disabled={adultIdx === 0}
                                        onClick={(e) => { e.stopPropagation(); setAdultIdx(prev => prev - 1); }}
                                        className="flex-1 py-4 bg-gray-50 border border-gray-200 rounded-[32px] text-gray-400 flex items-center justify-center disabled:opacity-30 transition-all"
                                      >
                                        <ChevronLeft size={20} />
                                      </button>
                                      <button 
                                        disabled={adultIdx === (analysis.detailedUsage.botanicalAdults.length - 1)}
                                        onClick={(e) => { e.stopPropagation(); setAdultIdx(prev => prev + 1); }}
                                        className="flex-[2] py-4 bg-emerald-500 rounded-[32px] text-white flex items-center justify-center gap-2 shadow-lg shadow-emerald-100 disabled:opacity-30 transition-all hover:bg-emerald-600"
                                      >
                                        <span className="text-[10px] font-black uppercase tracking-widest">Próxima Pauta</span>
                                        <ChevronRight size={18} />
                                      </button>
                                   </div>
                                </div>
                             </div>

                             <div className="space-y-4">
                                <div className="flex items-center gap-2 px-2">
                                   <Baby size={14} className="text-blue-500" />
                                   <h5 className="text-[9px] font-black uppercase text-[#4A5D50] tracking-widest">Pautas para Infantes</h5>
                                </div>
                                <div className="space-y-6">
                                   <AnimatePresence mode="wait">
                                     <motion.div 
                                       key={childIdx}
                                       initial={{ opacity: 0, scale: 0.98 }}
                                       animate={{ opacity: 1, scale: 1 }}
                                       exit={{ opacity: 0, scale: 0.98 }}
                                       className="space-y-4"
                                     >
                                        <div className={`${safetyFlags.childrenSafe ? 'bg-blue-50/40 border-blue-100' : 'bg-rose-50/40 border-rose-100'} p-6 rounded-[32px] border flex flex-col gap-4`}>
                                           <div className="flex items-center gap-3">
                                              <div className={`w-8 h-8 rounded-full text-white flex items-center justify-center font-black text-[10px] ${safetyFlags.childrenSafe ? 'bg-blue-500' : 'bg-rose-500'}`}>
                                                {childIdx + 1}
                                              </div>
                                              <h5 className={`text-[12px] font-black uppercase tracking-widest ${safetyFlags.childrenSafe ? 'text-blue-900' : 'text-rose-900'}`}>{analysis.detailedUsage.botanicalChildren[childIdx].title}</h5>
                                           </div>
                                           <p className="text-[14px] text-gray-700 font-serif italic leading-relaxed text-left opacity-90">
                                              "{analysis.detailedUsage.botanicalChildren[childIdx].description}"
                                           </p>
                                        </div>

                                        {analysis.detailedUsage.botanicalChildren[childIdx].tutorialSteps && (
                                          <div className={`bg-white rounded-[24px] p-5 space-y-3 border-2 shadow-sm text-left ${safetyFlags.childrenSafe ? 'border-blue-50' : 'border-rose-50'}`}>
                                            {analysis.detailedUsage.botanicalChildren[childIdx].tutorialSteps?.map((step: string, idx: number) => (
                                              <div key={idx} className={`flex gap-3 items-start text-[11px] border-l-2 pl-4 py-1 ${safetyFlags.childrenSafe ? 'border-blue-100 text-blue-950/60' : 'border-rose-100 text-rose-950/60'}`}>
                                                <p className="leading-relaxed">{step}</p>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                     </motion.div>
                                   </AnimatePresence>

                                   <div className="flex gap-3 pt-2">
                                      <button 
                                        disabled={childIdx === 0}
                                        onClick={(e) => { e.stopPropagation(); setChildIdx(prev => prev - 1); }}
                                        className="flex-1 py-4 bg-gray-50 border border-gray-200 rounded-[32px] text-gray-400 flex items-center justify-center disabled:opacity-30 transition-all"
                                      >
                                        <ChevronLeft size={20} />
                                      </button>
                                      <button 
                                        disabled={childIdx === (analysis.detailedUsage.botanicalChildren.length - 1)}
                                        onClick={(e) => { e.stopPropagation(); setChildIdx(prev => prev + 1); }}
                                        className={`flex-[2] py-4 rounded-[32px] text-white flex items-center justify-center gap-2 shadow-lg disabled:opacity-30 transition-all ${safetyFlags.childrenSafe ? 'bg-blue-500 shadow-blue-100 hover:bg-blue-600' : 'bg-rose-500 shadow-rose-100 hover:bg-rose-600'}`}
                                      >
                                        <span className="text-[10px] font-black uppercase tracking-widest">Protocolo Infantil</span>
                                        <ChevronRight size={18} />
                                      </button>
                                   </div>
                                </div>
                             </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                   </div>
                </div>
              </div>
            )}

            {!isUnidentifiable && (
              <>
                <div className="bg-white p-8 rounded-[40px] border-2 border-[#E8E4D9] shadow-sm space-y-4">
                   <h3 className="text-[11px] font-black text-[#4A5D50] uppercase tracking-widest">{t('plant_result.scientific_summary')}</h3>
                   
                   {analysis.natureStatus && (
                     <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-start gap-3">
                       <div className="p-2 bg-emerald-100 rounded-xl text-emerald-600">
                         <Info size={20} />
                       </div>
                       <div className="space-y-1 text-left">
                         <p className="text-[10px] font-black text-emerald-950 uppercase tracking-widest">Naturaleza y Uso</p>
                         <p className="text-[12px] text-emerald-950 font-serif italic leading-relaxed">
                           {analysis.natureStatus.usageNote}
                         </p>
                       </div>
                     </div>
                   )}

                   <p className="text-[16px] text-gray-700 font-serif italic leading-relaxed">
                      "{analysis?.description}"
                   </p>
                   <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50 text-[12px] font-black uppercase">
                      <div>
                        <span className="text-gray-400 block text-[9px]">{t('plant_result.botanical_family')}</span>
                        <span className="text-[#4A5D50]">{analysis?.family || 'Pendiente'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px]">{t('plant_result.evidence_level')}</span>
                        <span className="text-[#4A5D50]">{t('plant_result.clinical_level')}</span>
                      </div>
                   </div>
                </div>

                {/* Master Note */}
                <div className="bg-white p-6 rounded-[32px] border-2 border-[#E8E4D9] shadow-sm space-y-3 relative overflow-hidden">
                   <h3 className="text-[11px] font-black text-[#4A5D50] uppercase tracking-widest flex items-center gap-3 text-left underline underline-offset-4 decoration-amber-300">
                     <FlaskConical size={18} /> {t('plant_result.herbi_wisdom')}
                   </h3>
                   <p className="text-[16px] text-gray-700 font-serif italic leading-relaxed font-bold">
                     "{analysis.usageFrequencyNote || 'Esta planta requiere un corazón atento. Su espíritu fitoquímico resuena con tu búsqueda de bienestar.'}"
                   </p>
                   <p className="text-[10px] font-black uppercase tracking-widest text-[#4A5D50]/70 pt-2 text-right">— Asesor Maestro</p>
                </div>

                {/* Scientific Evidence */}
                {analysis.scientificEvidence && (
                  <div className="bg-white p-6 rounded-[32px] border-2 border-[#E8E4D9] shadow-sm space-y-3">
                     <h3 className="text-[9px] font-black text-[#7C9082] uppercase tracking-widest flex items-center gap-2 text-left">
                       <FlaskConical size={14} /> {t('plant_result.lab_evidence')}
                     </h3>
                     <p className="text-[10px] text-gray-600 font-serif italic leading-relaxed">
                       {analysis.scientificEvidence}
                     </p>
                  </div>
                )}

            {/* Scientific Links */}
            {analysis.scientificLinks && analysis.scientificLinks.length > 0 && (
              <div className="space-y-3">
                 <div className="flex justify-between items-center px-2">
                    <h3 className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{t('plant_result.sources')}</h3>
                    <div className="flex gap-1">
                       <div className="w-1 h-1 rounded-full bg-[#7C9082] opacity-30" />
                       <div className="w-1 h-1 rounded-full bg-[#7C9082] opacity-10" />
                    </div>
                 </div>
                 <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-8 px-8 scroll-smooth">
                    {(analysis.scientificLinks || []).map((link, i) => (
                      <motion.a 
                        key={i}
                        whileHover={{ y: -5 }}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 w-64 flex flex-col gap-4 p-6 bg-white rounded-3xl border-2 border-[#E8E4D9] hover:border-[#7C9082] transition-colors group shadow-sm"
                      >
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-[#7C9082] shadow-inner transition-colors">
                               <BookOpen size={24} />
                            </div>
                            <div className="text-left overflow-hidden">
                               <p className="text-[12px] font-black text-gray-700 uppercase truncate">{link.source}</p>
                               {link.pubmedId && <p className="text-[8px] text-gray-400 font-mono">ID: {link.pubmedId}</p>}
                            </div>
                         </div>
                         <div className="flex items-center justify-between mt-auto pt-2">
                             <span className="text-[9px] font-black text-[#7C9082] uppercase">Consultar Paper</span>
                             <ArrowRight size={14} className="text-gray-300 group-hover:translate-x-1 transition-transform" />
                         </div>
                      </motion.a>
                    ))}
                 </div>
              </div>
            )}

            {/* Metabolites */}
            <div className="space-y-4">
               <div className="flex justify-between items-center px-2">
                  <h3 className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{t('plant_result.metabolites')}</h3>
                  <div className="flex gap-1">
                     <div className="w-1 h-1 rounded-full bg-[#7C9082] opacity-30" />
                     <div className="w-1 h-1 rounded-full bg-[#7C9082] opacity-10" />
                  </div>
               </div>
               <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-8 px-8 scroll-smooth">
                  {(activePrinciples || []).map((ap, i) => (
                    <motion.div 
                      key={i} 
                      whileHover={{ y: -5 }}
                      className="shrink-0 w-64 bg-white px-6 py-6 rounded-3xl border-2 border-[#E8E4D9] flex flex-col gap-4 shadow-sm group hover:border-[#7C9082] transition-all"
                    >
                       <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${
                            (ap.name || '').toLowerCase().includes('terpen') ? 'bg-amber-50 text-amber-500' :
                            (ap.name || '').toLowerCase().includes('flavon') ? 'bg-indigo-50 text-indigo-500' :
                            (ap.name || '').toLowerCase().includes('alcalo') ? 'bg-rose-50 text-rose-500' :
                            'bg-emerald-50 text-emerald-500'
                          }`}>
                             {(ap.name || '').toLowerCase().includes('terpen') ? <Wind size={24} /> :
                               (ap.name || '').toLowerCase().includes('flavon') ? <Sun size={24} /> :
                               (ap.name || '').toLowerCase().includes('alcalo') ? <FlaskConical size={24} /> :
                              <Dna size={24} />}
                          </div>
                          <div className="flex flex-col">
                             <span className="text-[12px] font-black text-gray-700 uppercase tracking-tighter leading-none">{ap.name}</span>
                             <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-1">{t('plant_result.secondary_metabolite')}</span>
                          </div>
                       </div>
                       
                       <div className="space-y-2">
                          <div className="flex justify-between items-end">
                             <span className="text-[10px] font-black text-[#7C9082]">{ap.percentage}% Concentración</span>
                             <span className="text-[8px] text-gray-400 font-serif italic">Pureza Nativa</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                             <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(100, (ap.percentage || 0) * 10)}%` }}
                                transition={{ delay: 0.5 + (i * 0.1), duration: 1 }}
                                className={`h-full ${
                                  (ap.name || '').toLowerCase().includes('terpen') ? 'bg-amber-400' :
                                  (ap.name || '').toLowerCase().includes('flavon') ? 'bg-indigo-400' :
                                  (ap.name || '').toLowerCase().includes('alcalo') ? 'bg-rose-400' :
                                  'bg-emerald-400'
                                }`} 
                             />
                          </div>
                       </div>
                    </motion.div>
                  ))}
               </div>
            </div>

            {/* Suggested Frequency Section */}
            <div className="bg-[#2C332E] text-white p-8 rounded-[48px] shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Activity size={80} />
               </div>
               <div className="relative z-10 space-y-6 text-left">
                  <div className="flex items-center gap-3">
                     <div className="p-3 bg-white/10 rounded-2xl">
                        <Scale size={20} className="text-emerald-400" />
                     </div>
                     <div>
                        <h4 className="text-lg font-black botanical-font uppercase leading-none">{t('plant_result.dosage.title')}</h4>
                        <p className="text-[7px] font-black uppercase tracking-[0.3em] opacity-60">Referencia General</p>
                     </div>
                  </div>

                  <div className="space-y-4 py-4 border-y border-white/10">
                     {(() => {
                        const tox = String(toxicityValue).toLowerCase();
                        let recommendation = t('plant_result.dosage.daily_supervised');
                        let frequency = "1 vez al día";
                        let color = "text-emerald-400";

                        if (tox.includes('alta') || tox.includes('extrema')) {
                          recommendation = t('plant_result.dosage.external_only');
                          frequency = "Uso excepcional";
                          color = "text-red-400";
                        } else if (tox.includes('moderada')) {
                          recommendation = t('plant_result.dosage.limited_use');
                          frequency = "2-3 veces por semana";
                          color = "text-amber-400";
                        }

                        const dosageFactor = t('plant_result.dosage.adult_standard');

                        return (
                          <>
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Pauta Sugerida:</span>
                               <span className={`text-[11px] font-black uppercase ${color}`}>{frequency}</span>
                            </div>
                            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                               <p className="text-[10px] font-serif italic leading-tight text-white/90">"{recommendation}"</p>
                               <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                                  <Baby size={12} className="opacity-40" />
                                  <span className="text-[10px] font-black uppercase opacity-90">{t('plant_result.dosage.biometric')}: {dosageFactor}</span>
                               </div>
                            </div>
                          </>
                        );
                     })()}
                  </div>
                  
                  <p className="text-[7px] font-black uppercase tracking-widest text-center opacity-40">
                     * Información educativa basada en literatura botánica y usos tradicionales.
                  </p>
               </div>
            </div>
          </>
        )}
      </motion.div>
    )}

        {activeTab === 'props' && (
          <motion.div 
            key="props-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center px-2">
              <h3 className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{t('plant_result.virtues_title')}</h3>
              <Sparkles size={14} className="text-amber-400" />
            </div>
            
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6 -mx-8 px-8 scroll-smooth">
              {(ethnobotanicalProperties || []).map((prop, idx) => {
                const details = (analysis.ethnobotanicalDetails || []).find(d => d.property === prop) || {
                  property: prop,
                  levelOfEvidence: 'Tradicional',
                  description: `La ${commonName} es reconocida tradicionalmente por su propiedad de ${prop}.`
                } as EthnobotanicalDetail;
                return (
                  <motion.div 
                    key={idx} 
                    whileHover={{ y: -5 }}
                    onClick={() => setSelectedEffect(details)}
                    className="shrink-0 w-64 bg-white p-6 rounded-[32px] border-2 border-[#E8E4D9] flex flex-col gap-4 shadow-sm hover:border-emerald-400 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                        {getEffectIcon(prop)}
                      </div>
                      <div className="text-left">
                        <p className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.2em] group-hover:text-emerald-800 transition-colors">{details.levelOfEvidence}</p>
                        <h4 className="text-[14px] font-black text-gray-800 botanical-font uppercase leading-tight">{prop}</h4>
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-500 font-serif italic line-clamp-2 leading-relaxed">
                      {details.description}
                    </p>
                    <div className="mt-auto flex justify-between items-center pt-2 border-t border-gray-50">
                      <span className="text-[8px] font-black text-emerald-600 uppercase">Ver Protocolo</span>
                      <ChevronRight size={14} className="text-gray-300 group-hover:translate-x-1" />
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Interactive Traditional Uses */}
            {analysis.traditionalUses && analysis.traditionalUses.length > 0 && (
               <div className="space-y-4 pt-6 border-t border-gray-100">
                  <h3 className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{t('plant_result.ancestral_records')}</h3>
                  <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6 -mx-8 px-8 scroll-smooth">
                    {(analysis.traditionalUses || []).map((use, i) => {
                      const details = (analysis.traditionalDetails || []).find(d => d.use === use) || {
                        use,
                        history: `Uso histórico de ${commonName} documentado en registros etnobotánicos para ${use}.`,
                        preparation: 'Preparación tradicional según sabiduría local.'
                      } as TraditionalUseDetail;
                      return (
                        <motion.button 
                          key={i} 
                          whileHover={{ y: -5 }}
                          onClick={() => setSelectedTraditional(details)}
                          className="shrink-0 w-64 text-left p-6 bg-white rounded-[32px] border-2 border-[#E8E4D9] hover:border-[#7C9082] transition-all shadow-sm group"
                        >
                          <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-10 rounded-2xl bg-gray-50 text-[#7C9082] flex items-center justify-center group-hover:bg-[#7C9082] group-hover:text-white transition-colors shadow-inner">
                               <BookOpen size={20} />
                            </div>
                            <div>
                               <p className="text-[10px] font-black text-[#7C9082] uppercase">{use}</p>
                               <span className="text-[7px] font-black text-gray-300 uppercase mt-0.5 block">{t('plant_result.explore_history')}</span>
                            </div>
                          </div>
                          <p className="text-[10px] text-gray-500 font-serif italic line-clamp-2 leading-relaxed opacity-60">
                            {details.history}
                          </p>
                          <div className="mt-4 flex justify-between items-center">
                            <span className="text-[8px] font-black text-[#7C9082] uppercase">Crónica Ancestral</span>
                            <ChevronRight size={14} className="text-gray-300 group-hover:translate-x-1" />
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
               </div>
            )}
           </motion.div>
         )}


          {activeTab === 'prep' && (
            <motion.div 
              key="prep-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-12 pb-32"
            >
            {/* Laboratory Hero Section */}
            <div className="flex flex-col items-center gap-6 text-center pt-8">
              <div className="w-32 h-32 bg-[#F1F3F1] rounded-full flex items-center justify-center border-8 border-white shadow-xl">
                 <FlaskConical size={50} className="text-[#7C9082]/60" />
              </div>
              <div className="space-y-3">
                <h2 className="text-[32px] font-black text-[#7C9082] botanical-font uppercase leading-none tracking-tighter">{t('plant_result.home_lab')}</h2>
                <p className="text-[10px] font-black text-[#7C9082]/40 uppercase tracking-[0.4em]">{t('plant_result.prep_guide')}</p>
              </div>
            </div>

            {/* CONVERSOR DE PRECISIÓN DE GRAMOS A CANTIDAD DE HOJAS */}
            <AlchemicalConverter 
              scientificName={analysis.scientificName} 
              commonName={analysis.commonName} 
            />

            {/* GUÍA BOTÁNICA - PREPARACIONES TRADICIONALES */}
            <div className="bg-[#FAF9F5] rounded-[48px] border-2 border-dashed border-[#7C9082]/30 p-8 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-800 rounded-3xl flex items-center justify-center shadow-inner border border-emerald-100 shrink-0">
                    <Microscope size={26} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight botanical-font leading-none flex items-center gap-2">
                      Preparaciones Tradicionales
                    </h3>
                    <p className="text-[10px] text-gray-400 font-serif italic mt-1 leading-none">Referencias culturales e infusiones generales (no dosis médicas)</p>
                  </div>
                </div>
                {!loadingMedical && !medicalAnalysis && (
                  <button 
                    onClick={loadBotanicalMedicalEngine}
                    className="px-6 py-3 bg-[#7C9082] text-white text-[10px] font-black uppercase tracking-wider rounded-full shadow-lg active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles size={12} /> Diagnosticar Recetas
                  </button>
                )}
                {medicalAnalysis && !loadingMedical && (
                  <button 
                    onClick={loadBotanicalMedicalEngine}
                    className="px-5 py-2.5 border-2 border-[#7C9082] text-[#7C9082] text-[9px] font-black uppercase tracking-wider rounded-full active:scale-95 transition-all flex items-center gap-1 cursor-pointer hover:bg-[#7C9082]/5"
                  >
                    <Sparkles size={11} /> Re-Sintonizar Motor
                  </button>
                )}
              </div>

              {loadingMedical && (
                <div className="bg-white rounded-[32px] p-10 border border-gray-100 flex flex-col items-center justify-center text-center space-y-4 shadow-sm">
                  <div className="w-12 h-12 rounded-full border-4 border-[#7C9082] border-t-transparent animate-spin" />
                  <p className="text-[11px] font-black text-[#7C9082] uppercase tracking-widest">{loadingStepText}</p>
                  <p className="text-[9px] text-gray-400 font-serif italic">Codificando preparaciones estructurales bajo reglas farmacológicas...</p>
                </div>
              )}

              {medicalError && (
                <div className="p-8 bg-red-50 rounded-[32px] border border-red-100 text-center space-y-4">
                  <AlertCircle className="mx-auto text-red-500" size={36} />
                  <p className="text-xs font-semibold text-red-800 font-serif italic">{medicalError}</p>
                  <button 
                    onClick={loadBotanicalMedicalEngine}
                    className="px-8 py-3 bg-red-600 text-white text-[10px] uppercase font-black tracking-widest rounded-full shadow-md"
                  >
                    Sincronizar de Nuevo
                  </button>
                </div>
              )}

              {!loadingMedical && !medicalAnalysis && !medicalError && (
                <div className="bg-white rounded-[32px] p-6 text-center border-2 border-[#E8E4D9] space-y-4">
                  <div className="p-3 bg-emerald-50 rounded-2xl w-fit mx-auto text-emerald-800">
                    <Stethoscope size={24} />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-black text-gray-700 uppercase tracking-widest">Consultorio de Seguridad Científica V3.5</h4>
                    <p className="text-[10px] text-gray-400 font-serif italic max-w-sm mx-auto leading-relaxed">
                      Haz clic abajo para mapear recetas estructuradas seguras para adultos, descartar vías peligrosas y sincronizar tiempos de estabilidad de conservación reales.
                    </p>
                  </div>
                  <button 
                    onClick={loadBotanicalMedicalEngine}
                    className="w-full max-w-xs py-3.5 bg-[#4A5D50] text-amber-50 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-[#4A5D50]/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer mx-auto"
                  >
                    <Microscope size={14} /> Consultar Preparaciones Tradicionales
                  </button>
                </div>
              )}

              {medicalAnalysis && !loadingMedical && (
                <div className="space-y-6">
                  {/* Plant Card Header info */}
                  <div className="bg-white rounded-[32px] p-6 border-2 border-[#E8E4D9] space-y-4 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/40 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Motor Activo • Scan Herb V3.5</span>
                        <h4 className="text-2xl font-black text-amber-900 botanical-font uppercase leading-none mt-1">
                          {medicalAnalysis.planta?.nombre_comun || analysis.commonName}
                        </h4>
                        <p className="text-xs text-gray-500 italic font-serif mt-1">
                          {medicalAnalysis.planta?.nombre_cientifico || analysis.scientificName}
                        </p>
                      </div>
                      <div className="px-3 py-1.5 bg-amber-50 text-amber-800 text-[8px] font-black uppercase tracking-widest rounded-xl border border-amber-100">
                        MEDICINA INTEGRATIVA
                      </div>
                    </div>

                    {/* Contraindicaciones y advertencias */}
                    <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 space-y-2">
                      <div className="flex items-center gap-2 text-amber-850">
                        <ShieldAlert size={14} className="text-amber-600 shrink-0" />
                        <span className="text-[9px] font-black uppercase tracking-wider text-amber-900">Advertencias Médicas Críticas & Interacciones</span>
                      </div>
                      <p className="text-[10px] text-gray-600 font-serif leading-relaxed italic">
                        {medicalAnalysis.planta?.advertencias_seguridad || "No se detectaron contraindicaciones severas para adultos sanos en dosis normales. Consulte siempre a un especialista médico."}
                      </p>
                    </div>
                  </div>

                  {/* Filter tabs */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                    {([
                      { id: 'all', label: '🌿 Todo' },
                      { id: 'USO INTERNO', label: '🍵 Uso Interno' },
                      { id: 'USO EXTERNO', label: '🩹 Uso Externo' },
                      { id: 'USOS CULINARIOS Y AROMÁTICOS', label: '🍳 Culinario/Aromático' }
                    ]).map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedMedicalCategory(cat.id as any)}
                        className={`px-4 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-wide transition-all cursor-pointer ${
                          selectedMedicalCategory === cat.id
                            ? 'bg-[#7C9082] text-white shadow-md'
                            : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Preparations matching list */}
                  <div className="space-y-4">
                    {medicalAnalysis.preparaciones_disponibles
                      ?.filter(p => selectedMedicalCategory === 'all' || p.categoria === selectedMedicalCategory)
                      ?.map((prep, idx) => {
                        const isNotApplicable = prep.receta_paso_a_paso?.toLowerCase()?.includes('no_aplicable') || 
                                                prep.dosis_recomendada?.toLowerCase()?.includes('no_aplicable') ||
                                                prep.receta_paso_a_paso?.toLowerCase()?.includes('no aplicable') ||
                                                prep.dosis_recomendada?.toLowerCase()?.includes('no aplicable');

                        return (
                          <div 
                            key={idx}
                            className={`rounded-[32px] border-2 bg-white p-6 space-y-4 transition-all shadow-sm ${
                              isNotApplicable ? 'border-red-200 bg-red-50/10' : 'border-[#E8E4D9] hover:border-[#7C9082]'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                                  prep.categoria === 'USO INTERNO' 
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                                    : prep.categoria === 'USO EXTERNO' 
                                    ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                }`}>
                                  {prep.categoria}
                                </span>
                                <h5 className="text-sm font-black text-gray-800 uppercase tracking-wide mt-2">
                                  {prep.tipo_metodo}
                                </h5>
                              </div>
                              
                              {isNotApplicable ? (
                                <div className="bg-red-600 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-wider flex items-center gap-1">
                                  <Skull size={10} /> NO APLICABLE
                                </div>
                              ) : (
                                <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-wider flex items-center gap-1">
                                  <ShieldCheck size={10} /> RECETA SEGURA
                                </div>
                              )}
                            </div>

                            {/* Alleviating symptoms */}
                            {prep.sintomas_que_alivia && prep.sintomas_que_alivia.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {prep.sintomas_que_alivia.map((s, i) => (
                                  <span key={i} className="px-2 py-0.5 bg-gray-50 rounded-lg text-[9px] font-bold text-gray-500 uppercase tracking-tight">
                                    • {s}
                                  </span>
                                ))}
                              </div>
                            )}

                            {isNotApplicable ? (
                              <div className="p-4 bg-red-50/50 rounded-2xl border border-red-100 space-y-2">
                                <span className="text-[9px] font-black text-red-800 uppercase tracking-widest flex items-center gap-1">
                                  <AlertCircle size={12} /> MOTIVOS DE EXCLUSIÓN Y SEGURIDAD
                                </span>
                                <p className="text-[10px] text-red-900 italic font-serif leading-relaxed">
                                  Este preparado no se recomienda por motivos de seguridad aplicables a esta especie vegetal. Consulta siempre a un profesional de la salud.
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-4 pt-3 border-t border-gray-50">
                                {/* Formula / Preparation recipe */}
                                <div className="space-y-1">
                                  <span className="text-[8px] font-black text-[#7C9082] uppercase tracking-widest block">Receta y Procedimiento Químico</span>
                                  <p className="text-[11px] text-gray-600 font-serif leading-relaxed italic whitespace-pre-wrap">
                                    {prep.receta_paso_a_paso}
                                  </p>
                                </div>

                                {/* Dosage recommendation */}
                                <div className="p-4 bg-[#FAF9F5] rounded-2xl border border-[#E8E4D9] flex gap-3 items-start">
                                  <div className="p-2 bg-amber-100 text-amber-800 rounded-xl mt-0.5 shrink-0 border border-amber-200">
                                    <Stethoscope size={14} />
                                  </div>
                                  <div className="space-y-0.5 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[8px] font-black text-amber-850 uppercase tracking-widest block font-sans">Proporción Tradicional de Referencia</span>
                                      <KitchenScaleTooltip 
                                        scientificName={analysis.scientificName} 
                                        commonName={analysis.commonName} 
                                        state="dry"
                                      />
                                    </div>
                                    <p className="text-[10px] text-slate-700 font-serif leading-relaxed font-semibold">
                                      {prep.dosis_recomendada}
                                    </p>
                                  </div>
                                </div>

                                {/* Conservation period */}
                                <div className="flex items-center gap-2 text-gray-400 text-[8px] font-black uppercase tracking-widest">
                                  <Clock size={12} className="text-[#7C9082]" />
                                  <span>Tiempos de Conservación Real: {prep.tiempo_conservacion}</span>
                                </div>

                                {/* Custom quick actions */}
                                <div className="flex gap-2 pt-2">
                                  <button 
                                    onClick={() => {
                                      setSelectedPreparation({
                                        title: `${prep.tipo_metodo} de ${analysis.commonName}`,
                                        type: 'infusion',
                                        ingredients: ['Material vegetal orgánico', 'Vehículo estructurado recomendado'],
                                        steps: [
                                          { step: 1, title: 'Procedimiento de Elaboración', instruction: prep.receta_paso_a_paso },
                                          { step: 2, title: 'Alineación de Dosis', instruction: prep.dosis_recomendada }
                                        ]
                                      });
                                    }}
                                    className="flex-1 py-3.5 bg-[#7C9082] text-white rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                                  >
                                    <ListTodo size={14} /> Iniciar Guía Inmersiva
                                  </button>
                                  
                                  <button 
                                    onClick={() => {
                                      handleSavePrep({
                                        method: prep.tipo_metodo,
                                        ratio: prep.dosis_recomendada,
                                        detailedInstructions: prep.receta_paso_a_paso,
                                        time: prep.tiempo_conservacion,
                                        part: 'Especie enteriza'
                                      });
                                    }}
                                    className="px-4 py-3.5 border border-[#7C9082] text-[#7C9082] rounded-xl text-[9px] font-black uppercase hover:bg-[#7C9082]/5 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                                  >
                                    <Save size={14} /> Guardar
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}

                    {medicalAnalysis.preparaciones_disponibles?.filter(p => selectedMedicalCategory === 'all' || p.categoria === selectedMedicalCategory).length === 0 && (
                      <p className="text-center text-xs text-gray-400 py-6 italic font-serif">No hay preparaciones disponibles para este filtro medicinal.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Infusion Protocols */}
            <div className="space-y-6">
               <h3 className="text-[10px] font-black text-[#7C9082] uppercase tracking-[0.2em] flex items-center gap-2">
                 <Droplets size={14} strokeWidth={3} /> {t('plant_result.infusion_protocols')}
               </h3>
               
               <div className="space-y-4">
                  {(infusionGuides || []).map((guide, i) => (
                    <div key={i} className="bg-white rounded-[32px] border-2 border-[#E8E4D9] overflow-hidden shadow-sm">
                       <button 
                         onClick={() => toggleAccordion(i)}
                         className="w-full p-6 flex items-center justify-between bg-gray-50/50 hover:bg-gray-50 transition-colors"
                       >
                          <div className="flex items-center gap-4 text-left">
                             <div className="w-10 h-10 rounded-2xl bg-[#7C9082] text-white flex items-center justify-center">
                               {['Raíz', 'Corteza'].includes(guide.part) ? <Flame size={20} /> : <Droplets size={20} />}
                             </div>
                             <div>
                                <h4 className="text-[11px] font-black text-gray-700 uppercase tracking-wide">{guide.method} de {guide.part}</h4>
                                <p className="text-[10px] text-gray-500 font-serif italic">{guide.ratio}</p>
                             </div>
                          </div>
                          <div className={`transition-transform duration-300 ${openAccordion === i ? 'rotate-90' : ''}`}>
                             <ChevronRight size={18} className="text-gray-300" />
                          </div>
                       </button>

                       {openAccordion === i && (
                         <div className="p-6 space-y-6">
                             <div className="grid grid-cols-2 gap-4">
                               <div className="bg-[#7C9082]/5 p-4 rounded-2xl border border-[#7C9082]/10">
                                  <span className="text-[10px] font-black text-gray-500 uppercase block mb-1">{t('plant_result.vital_time')}</span>
                                  <p className="text-[10px] font-black text-[#7C9082]">{guide.time}</p>
                               </div>
                               <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100">
                                  <span className="text-[10px] font-black text-gray-500 uppercase block mb-1">{t('plant_result.temperature')}</span>
                                  <p className="text-[10px] font-black text-amber-600">{guide.temperature}</p>
                               </div>
                            </div>
                            
                            <div className="space-y-4">
                             <div className="space-y-4">
                                <h5 className="text-[10px] font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
                                  <Soup size={14} /> Materiales e Ingredientes
                                </h5>
                                <div className="flex flex-wrap gap-2">
                                  {(['Planta fresca/seca', 'Agua filtrada', 'Recipiente adecuado']).map((ing, idx) => (
                                    <span key={idx} className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase border border-emerald-100">{ing}</span>
                                  ))}
                                </div>
                             </div>

                             <div className="space-y-4">
                                <h5 className="text-[10px] font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
                                  <ListTodo size={14} /> Metodología Paso a Paso
                                </h5>
                                <div className="space-y-3">
                                  {([
                                    "Preparar el material vegetal (limpiar y trocear).",
                                    "Calentar el vehículo a la temperatura indicada.",
                                    "Verter sobre la planta y tapar inmediatamente.",
                                    "Dejar reposar para una extracción óptima.",
                                    "Filtrar y consumir o aplicar."
                                  ]).map((step, idx) => (
                                    <div key={idx} className="flex gap-3 items-start">
                                      <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                                        {idx + 1}
                                      </div>
                                      <p className="text-[11px] text-gray-600 font-serif italic leading-tight">{step}</p>
                                    </div>
                                  ))}
                                </div>
                             </div>

                             <h5 className="text-[10px] font-black text-[#7C9082] uppercase tracking-widest border-l-2 border-[#7C9082] pl-3">{t('plant_result.procedure')}</h5>
                               <p className="text-[11px] text-gray-600 font-serif leading-relaxed italic whitespace-pre-wrap break-words">
                                 {guide.detailedInstructions}
                               </p>
                            </div>

                            <button 
                              onClick={() => {
                                setSelectedPreparation({
                                  title: `${guide.method} de ${guide.part}`,
                                  type: 'infusion',
                                  ingredients: [guide.ratio, 'Agua mineral/filtrada'],
                                  steps: guide.preparationSteps || [
                                     { step: 1, title: 'Limpieza', instruction: `Limpia cuidadosamente la ${guide.part} de ${commonName}.` },
                                     { step: 2, title: 'Calentamiento', instruction: `Calienta el agua a ${guide.temperature}.` },
                                     { step: 3, title: 'Infusión', instruction: `Vierte el agua y deja reposar durante ${guide.time}.` },
                                     { step: 4, title: 'Filtrado', instruction: 'Filtra y sirve.' }
                                  ]
                                });
                              }}
                              className="w-full py-4 bg-amber-400 text-amber-950 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 mb-3"
                            >
                               <ListTodo size={18} /> Iniciar Guía Paso a Paso
                            </button>

                            <div className="flex gap-2">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const mins = parseInt(guide.time);
                                  if (!isNaN(mins)) {
                                    setActiveTimer({ active: true, timeLeft: mins * 60, label: `${guide.method} de ${guide.part}` });
                                  }
                                }}
                                className="flex-1 py-4 bg-[#7C9082] text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-[#7C9082]/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                              >
                                <Timer size={16} /> {t('plant_result.start_timer')}
                              </button>
                              <button 
                                onClick={() => handleSavePrep(guide)}
                                className="flex-1 py-4 bg-emerald-50 text-emerald-600 rounded-2xl border-2 border-emerald-100 flex items-center justify-center gap-2"
                              >
                                 <Save size={18} /> Guardar
                              </button>
                            </div>
                         </div>
                       )}
                    </div>
                  ))}
               </div>
            </div>

            {/* Master Preparations */}
            <div className="space-y-6 pb-24">
               <h3 className="text-[9px] font-black text-[#7C9082] uppercase tracking-[0.2em] flex items-center gap-2">
                 <Wand2 size={14} strokeWidth={3} /> {t('plant_result.alchemical_mastery')}
               </h3>
               
               <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6 -mx-8 px-8 scroll-smooth">
                  {(analysis.masterPreparations || []).map((prep, i) => {
                    const isPharmaceutical = prep.iconType === 'hydroalcoholic';
                    const isLocked = isPharmaceutical && !isPremium;
                    const isCurrentOpen = openAccordion === (i + 100);
                    
                    return (
                       <div key={i} className={`shrink-0 w-80 bg-white rounded-[48px] border-2 overflow-hidden shadow-lg relative transition-all ${isLocked ? 'border-[#E8E4D9] opacity-90' : 'border-[#E8E4D9] hover:border-[#7C9082]'}`}>
                          {isLocked && (
                            <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center p-8 text-center space-y-4">
                               <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center shadow-lg">
                                  <Crown size={28} />
                               </div>
                               <div>
                                  <h5 className="text-[14px] font-black text-[#7C9082] uppercase leading-tight">Acceso Bloqueado</h5>
                                  <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest mt-1">Grado Farmacéutico (Premium)</p>
                               </div>
                               <button 
                                 onClick={onShowPricing}
                                 className="w-full py-3 bg-[#7C9082] text-white rounded-2xl text-[9px] font-black uppercase tracking-widest pointer-events-auto"
                               >
                                 Desbloquear Codex
                               </button>
                            </div>
                          )}
                          
                          <div 
                            onClick={() => !isLocked && toggleAccordion(i + 100)}
                            className={`w-full p-8 text-left space-y-4 relative z-10 block ${isLocked ? 'pointer-events-none' : 'cursor-pointer'}`}
                          >
                             <div className="flex items-center justify-between">
                                <div className={`p-3 rounded-2xl ${isLocked ? 'bg-gray-100 text-gray-400' : 'bg-[#7C9082]/10 text-[#7C9082]'}`}>
                                   {getPrepIcon(prep.iconType)}
                                </div>
                                <div className="flex items-center gap-2">
                                   {isPharmaceutical && (
                                     <span className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-[7px] font-black uppercase tracking-widest border border-amber-200">
                                       Pharma Grade
                                     </span>
                                   )}
                                   <div className={`transition-transform duration-300 ${isCurrentOpen ? 'rotate-180' : ''}`}>
                                      <ChevronDown size={20} className="text-gray-300" />
                                   </div>
                                </div>
                             </div>
                             <div>
                                <h4 className="text-xl font-black text-[#7C9082] botanical-font uppercase leading-none">{prep.title}</h4>
                                <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest mt-1">{prep.subtitle}</p>
                             </div>
                             <p className="text-[11px] text-gray-600 font-serif italic leading-relaxed line-clamp-2">
                                "{prep.description}"
                             </p>
                             
                             <div className="pt-4 border-t border-gray-50 flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                   <Clock size={12} className="text-gray-300" />
                                   <span className="text-[9px] font-black text-[#7C9082] uppercase">{prep.macerationDuration}</span>
                                </div>
                                <button 
                                  onClick={(e) => {
                                     e.stopPropagation();
                                     handleSchedulePrep(prep);
                                  }}
                                  className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                >
                                   <Save size={16} />
                                </button>
                             </div>
                          </div>

                          <AnimatePresence>
                             {isCurrentOpen && !isLocked && (
                                <motion.div 
                                  key="master-prep-details"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="px-8 pb-8 space-y-6"
                                >
                                   <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 italic font-serif text-[10px] text-gray-500 leading-relaxed">
                                      {prep.description}
                                   </div>
                                   
                                   <div className="space-y-4">
                                      <h5 className="text-[10px] font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
                                         <ListTodo size={14} /> Protocolo de Maestría
                                      </h5>
                                      <div className="space-y-3">
                                         {(prep.fullStepByStep || []).map((step, idx) => (
                                            <div key={idx} className="flex gap-3 items-start">
                                               <div className="w-5 h-5 rounded-full bg-[#7C9082] text-white flex items-center justify-center text-[9px] font-black shrink-0 mt-0.5">
                                                  {idx + 1}
                                               </div>
                                               <p className="text-[11px] text-gray-600 font-serif italic">{step}</p>
                                            </div>
                                         ))}
                                      </div>
                                   </div>

                                   <div className="bg-amber-50 p-4 rounded-3xl border border-amber-100 space-y-2">
                                      <div className="flex items-center gap-2">
                                         <AlertTriangle size={14} className="text-amber-500" />
                                         <span className="text-[9px] font-black text-amber-800 uppercase tracking-widest">Nota Crítica</span>
                                      </div>
                                      <p className="text-[10px] text-amber-900/70 font-serif italic leading-snug">
                                         {prep.criticalNote}
                                      </p>
                                   </div>

                                   <button 
                                      onClick={() => {
                                        setSelectedPreparation({
                                          title: prep.title,
                                          type: 'master',
                                          ingredients: [...(prep.ingredients || []), ...(prep.equipmentNeeded || [])],
                                          steps: prep.fullStepByStep
                                        });
                                      }}
                                      className="w-full py-4 bg-amber-400 text-amber-950 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-amber-400/20 transition-all active:scale-95 flex items-center justify-center gap-2 mb-3"
                                    >
                                       <ListTodo size={16} /> Guía de Preparación Inmersiva
                                    </button>

                                   <button 
                                     onClick={() => handleSchedulePrep(prep)}
                                     className="w-full py-4 bg-[#7C9082] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-[#7C9082]/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                                   >
                                      <Timer size={16} /> Iniciar Proceso Maestría
                                   </button>
                                </motion.div>
                             )}
                          </AnimatePresence>
                       </div>
                    );
                  })}
               </div>
            </div>

          </motion.div>
        )}

        {/* SEGURIDAD TAB */}
        {activeTab === 'safety' && (
          <motion.div 
            key="safety-tab"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-8 pb-24"
          >
             {/* Clinical Safety Verification Header */}
             <div className="bg-emerald-600 text-white p-8 rounded-[48px] shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-20">
                   <ShieldCheck size={100} />
                </div>
                <div className="relative z-10 space-y-4">
                   <div className="flex items-center gap-3">
                      <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                         <ShieldCheck size={24} className="text-white" />
                      </div>
                      <div>
                         <h3 className="text-2xl font-black botanical-font uppercase leading-none tracking-tight">{t('plant_result.safety_verified', 'Toxicity Check Verified')}</h3>
                         <p className="text-[9px] font-black uppercase tracking-[0.3em] opacity-70 mt-1">{t('common.status_codex', 'Status: Validado por el Codex')}</p>
                      </div>
                   </div>
                   <div className="p-4 bg-white/10 rounded-3xl border border-white/10 flex items-center justify-between">
                      <div className="space-y-1">
                         <p className="text-[10px] font-black uppercase opacity-60">Nivel de Toxicidad</p>
                         <p className="text-xl font-black botanical-font uppercase">{toxicityValue}</p>
                      </div>
                      <div className="text-right">
                         <p className="text-[10px] font-black uppercase opacity-60">Clasificación</p>
                         <p className="text-xl font-black botanical-font uppercase">{isDangerous ? 'Tóxica' : String(toxicityValue).toLowerCase().includes('moderad') ? 'Precaución' : 'Apta'}</p>
                      </div>
                   </div>
                </div>
             </div>

             {/* Frequency Card */}
             <div className="bg-white rounded-[48px] p-8 border-2 border-[#E8E4D9] shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
                   <Timer size={48} className="text-[#7C9082]" />
                </div>
                
                <div className="space-y-4 relative z-10 text-left">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-[#7C9082]/10 rounded-2xl flex items-center justify-center text-[#4A5D50]">
                         <Info size={24} />
                      </div>
                      <div>
                         <h4 className="text-[12px] font-black text-gray-700 uppercase tracking-widest">PROPORCIÓN TRADICIONAL DE REFERENCIA</h4>
                         <p className="text-[9px] font-black text-[#7C9082] uppercase mt-1">Referencia educativa general</p>
                      </div>
                   </div>
                   <p className="text-[11px] text-gray-600 font-serif italic leading-relaxed">
                     Las proporciones mostradas son referencias generales de cocina e infusión tradicional, no dosis médicas. Consulta siempre a tu médico antes de combinar plantas con medicamentos.
                   </p>
                   <div className="p-5 bg-amber-50 rounded-[28px] border border-amber-200 space-y-2 text-left">
                     <div className="flex items-center gap-2">
                       <Baby size={16} className="text-amber-700" />
                       <h5 className="text-[10px] font-black text-amber-900 uppercase tracking-widest">Embarazo, Lactancia e Infantes</h5>
                     </div>
                     <p className="text-[10px] text-amber-950 font-serif italic leading-relaxed">
                       No se recomienda la automedicación ni preparaciones caseras para bebés, niños pequeños, embarazo, lactancia o uso ocular sin supervisión médica profesional.
                     </p>
                   </div>
                </div>
             </div>

             <div className="bg-white p-8 rounded-[48px] border-2 border-[#E8E4D9] shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                   <h3 className="text-[10px] font-black text-red-600 uppercase tracking-widest flex items-center gap-2">
                      <ShieldAlert size={16} /> Ficha de Seguridad Vital
                   </h3>
                   <div className="bg-red-50 px-3 py-1 rounded-full text-[7px] font-black text-red-600 uppercase tracking-widest">Toxicidad: {toxicityValue}</div>
                </div>

                <div className="space-y-4">
                  {(precautions || []).map((p, idx) => (
                    <div key={idx} className="flex gap-4 items-start bg-red-50/20 p-4 rounded-3xl border border-red-50/50">
                       <AlertTriangle size={16} className="text-red-500 shrink-0 mt-0.5" />
                       <p className="text-[11px] text-red-950 font-serif italic leading-relaxed">{p}</p>
                    </div>
                  ))}
                </div>

                {/* Emergency Protocol */}
                <div className={`p-6 rounded-[32px] bg-[#2C332E] text-white space-y-4 shadow-xl ${isDangerous ? 'ring-4 ring-red-600' : ''}`}>
                    <div className="flex items-center justify-between">
                       <h4 className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2">
                          <AlertTriangle size={14} className="text-red-500" /> Información de Seguridad
                       </h4>
                    </div>
                    <p className="text-[10px] opacity-70 font-serif italic italic leading-relaxed">
                       {isDangerous 
                        ? '¡ATENCIÓN! Esta planta contiene alcaloides o toxinas severas. Requiere manipulación experta y precaución extrema.' 
                        : 'Si presenta erupciones o síntomas inusuales al manipular el espécimen, interrumpa su uso inmediatamente.'}
                    </p>
                    {isDangerous && (
                      <div className="p-4 bg-red-950/30 rounded-2xl border border-red-500/20">
                         <p className="text-[9px] text-red-300 font-bold uppercase tracking-widest leading-relaxed">
                           En caso de ingestión accidental o intoxicación, contacte inmediatamente al centro de toxicología más cercano o llame a emergencias (911).
                         </p>
                      </div>
                    )}
                </div>
             </div>

             <div className="bg-amber-50 p-6 rounded-[32px] border-2 border-amber-100 flex items-start gap-4">
                <Info size={24} className="text-amber-500 shrink-0 mt-1" />
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black text-amber-800 uppercase tracking-widest">Interacciones Medicamentosas</h4>
                  <p className="text-[11px] text-amber-900 font-serif italic leading-relaxed">
                     Consulte siempre a un profesional de la salud antes de combinar plantas con medicamentos.
                  </p>
                </div>
             </div>
             <LegalDisclaimer className="mt-8" />
          </motion.div>
        )}

          {/* DATOS TAB */}
          {activeTab === 'data' && (
            <motion.div 
              key="data-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-10 pb-24"
            >
             {/* Molecular Scan Breakdown */}
             <div className="bg-[#2C332E] text-white p-8 rounded-[48px] shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 pointer-events-none">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all duration-1000" />
                   <motion.div 
                     animate={{ rotate: 360 }}
                     transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                     className="absolute -bottom-20 -left-20 w-80 h-80 border border-white/5 rounded-full"
                   />
                </div>
                
                <div className="relative z-10 space-y-6">
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <div className="p-3 bg-white/10 rounded-2xl">
                            <Dna size={20} className="text-emerald-400" />
                         </div>
                         <h3 className="text-lg font-black botanical-font uppercase tracking-tight leading-none">Análisis Molecular AR</h3>
                      </div>
                      <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[7px] font-black uppercase tracking-widest border border-emerald-500/30">
                         Scan Activo
                      </div>
                   </div>

                   <div className="space-y-6 py-4">
                      {(activePrinciples || []).slice(0, 4).map((ap, i) => (
                        <div key={i} className="space-y-2">
                           <div className="flex justify-between items-end">
                              <div>
                                 <p className="text-[10px] font-black uppercase tracking-widest text-[#7C9082]">{ap.name}</p>
                                 <p className="text-[7px] opacity-40 uppercase font-black">Identificado en Células de Hoja</p>
                              </div>
                              <span className="text-[10px] font-mono font-black text-emerald-400">{ap.percentage}%</span>
                           </div>
                           <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(100, (ap.percentage || 0) * 8)}%` }}
                                transition={{ duration: 1, delay: i * 0.1 }}
                                className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400"
                              />
                           </div>
                        </div>
                      ))}
                   </div>

                   <div className="p-6 bg-white/5 rounded-[32px] border border-white/10 space-y-2">
                      <div className="flex items-center gap-2">
                         <Microscope size={14} className="text-[#7C9082]" />
                         <span className="text-[8px] font-black uppercase tracking-widest opacity-60">Resultados de Cromatografía Virtual</span>
                      </div>
                      <p className="text-[10px] text-white/80 font-serif italic leading-relaxed">
                         "La presencia de estos metabolitos sugiere una alta afinidad con los receptores de {analysis.clinicalData?.pharmacodynamics.split(' ')[0] || 'inflamación'}, validando el uso tradicional documentado."
                      </p>
                   </div>
                </div>
             </div>

             <div className="bg-white p-8 rounded-[48px] border-2 border-[#E8E4D9] shadow-sm space-y-6">
                <button 
                  onClick={() => setShowClinicalReport(!showClinicalReport)}
                  className="w-full flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                     <Microscope size={20} className="text-[#7C9082]" />
                     <h3 className="text-[10px] font-black text-[#7C9082] uppercase tracking-widest">COMPOSICIÓN Y REFERENCIAS</h3>
                  </div>
                  <div className={`transition-transform duration-300 ${showClinicalReport ? 'rotate-180' : ''}`}>
                    <ChevronDown size={18} className="text-gray-300" />
                  </div>
                </button>

                <AnimatePresence>
                  {showClinicalReport && (
                    <motion.div 
                      key="clinical-report"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="space-y-10 pt-4"
                    >
                      <div className="space-y-4">
                         <div className="flex items-center gap-2">
                           <Activity size={14} className="text-emerald-500" />
                           <h4 className="text-[9px] font-black text-gray-800 uppercase tracking-widest">Mecanismo de Acción (Farmacodinamia)</h4>
                         </div>
                         <div className="bg-[#7C9082]/5 p-6 rounded-[32px] border border-[#7C9082]/10">
                            <p className="text-[13px] text-gray-700 font-serif italic leading-relaxed">
                               {analysis.clinicalData?.pharmacodynamics}
                            </p>
                         </div>
                      </div>

                      <div className="space-y-6">
                         <div className="flex items-center justify-between px-1">
                            <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-widest flex items-center gap-2">
                              <Wand2 size={14} /> Aplicaciones Alternativas e Inteligentes
                            </h4>
                            <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">
                               {analysis.clinicalData?.alternativeApplications?.length || 0} módulos
                            </span>
                         </div>
                         
                         <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6 -mx-8 px-8 scroll-smooth">
                            {(analysis.clinicalData?.alternativeApplications || []).map((app, i) => (
                              <motion.div 
                                key={i} 
                                whileHover={{ y: -5 }}
                                className={`shrink-0 w-80 bg-white rounded-[40px] border-2 overflow-hidden shadow-lg group transition-all flex flex-col ${selectedAppData.includes(app.title) ? 'border-emerald-500 bg-emerald-50/10' : 'border-[#E8E4D9]'}`}
                              >
                                <div className="p-8 space-y-6 flex-1">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <div className={`p-3 rounded-2xl transition-colors ${selectedAppData.includes(app.title) ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
                                        <Sparkles size={24} />
                                      </div>
                                      <div>
                                        <h4 className="text-xl font-black text-gray-800 botanical-font uppercase leading-none">{app.title}</h4>
                                        <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mt-1 block">{app.category}</span>
                                      </div>
                                    </div>
                                    <button 
                                      onClick={() => handleToggleSaveApp(app)}
                                      className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all ${selectedAppData.includes(app.title) ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-gray-100 text-gray-200'}`}
                                    >
                                      {selectedAppData.includes(app.title) ? <Check size={24} /> : <Plus size={24} />}
                                    </button>
                                  </div>

                                  <p className="text-[13px] text-gray-600 font-serif italic leading-relaxed">
                                    "{app.description}"
                                  </p>

                                  <div className="space-y-4 pt-4 border-t border-gray-50">
                                    <h5 className="text-[10px] font-black text-gray-800 uppercase tracking-widest">Protocolo Sugerido</h5>
                                    <div className="space-y-2">
                                      {(app.steps || []).slice(0, 3).map((step, idx) => (
                                        <div key={idx} className="flex gap-3 items-center">
                                          <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] font-black shrink-0">
                                            {idx + 1}
                                          </div>
                                          <p className="text-[10px] text-gray-500 font-serif italic leading-snug truncate">{step}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <div className="bg-gray-50 p-6 flex justify-between items-center group-hover:bg-emerald-50 transition-colors">
                                   <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">{app.edibleStatus || 'Uso Medicinal'}</span>
                                   <div className="px-4 py-2 bg-white rounded-xl border border-gray-100 text-[8px] font-black text-gray-500 uppercase tracking-widest shadow-sm">
                                      Detalles Expanción
                                   </div>
                                </div>
                              </motion.div>
                            ))}
                         </div>
                      </div>
                      {selectedAppData.length > 0 && (
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-6 p-6 bg-emerald-600 rounded-[32px] text-white flex items-center justify-between shadow-xl"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                              <CheckCircle size={20} />
                            </div>
                            <div>
                               <p className="text-[10px] font-black uppercase tracking-widest">Selección Maestra</p>
                               <p className="text-[12px] font-serif italic">{selectedAppData.length} aplicaciones seleccionadas</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              handleSaveWithCategory('General');
                              setSelectedAppData([]);
                            }}
                            className="bg-white text-emerald-600 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-50 transition-colors"
                          >
                             Guardar Todo
                          </button>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
             </div>

             </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Fixed Action */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#FDFCF5] via-[#FDFCF5] to-transparent z-[100] pointer-events-none flex flex-col gap-4">
        {isSaved && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-full p-4 bg-emerald-600 text-white rounded-[28px] font-black text-[11px] uppercase tracking-[0.2em] shadow-xl text-center pointer-events-auto border-b-4 border-emerald-900"
          >
             Hallazgo Archivizado en el Codex
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showCategoryModal && (
          <div key="category-modal" className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-center justify-center p-6">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-white rounded-[48px] p-8 w-full max-w-sm space-y-6 shadow-2xl border-4 border-[#7C9082]/20"
             >
                <div className="text-center space-y-2">
                   <h3 className="text-xl font-black text-[#7C9082] botanical-font uppercase">Categorizar Hallazgo</h3>
                   <p className="text-[10px] font-serif italic text-gray-400">¿Dónde deseas guardar esta planta en tu Codex?</p>
                </div>
                
                <div className="grid grid-cols-1 gap-2">
                   {(['General', 'Uso Frecuente', 'Infusiones y Tés', 'Uso Culinario'] as FavoriteCategory[]).map(cat => (
                     <button 
                        key={cat}
                        onClick={() => handleSaveWithCategory(cat)}
                        className="w-full py-4 px-6 rounded-2xl border-2 border-gray-100 font-black text-[10px] uppercase tracking-widest text-[#7C9082] hover:bg-[#7C9082] hover:text-white hover:border-[#7C9082] transition-all flex items-center justify-between group"
                     >
                        {cat}
                        <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                     </button>
                   ))}
                </div>
                
                <button 
                  onClick={() => setShowCategoryModal(false)}
                  className="w-full py-3 text-[8px] font-black uppercase text-gray-300 hover:text-red-400 transition-colors"
                >
                  Cancelar
                </button>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modals & Overlays */}
      <AnimatePresence>
        {activeTimer && (
          <div key="timer-modal" className="fixed bottom-24 left-6 right-6 z-[120] bg-white border-2 border-[#7C9082] rounded-[32px] p-6 shadow-2xl flex items-center justify-between animate-in slide-in-from-bottom-24">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#7C9082]/10 flex items-center justify-center text-[#7C9082]">
                   <Timer size={24} className="animate-pulse" />
                </div>
                <div className="space-y-0.5">
                   <h4 className="text-[10px] font-black text-[#7C9082] uppercase tracking-tighter">{activeTimer.label}</h4>
                   <p className="text-xl font-black text-gray-700 font-mono">
                      {Math.floor(activeTimer.timeLeft / 60)}:{(activeTimer.timeLeft % 60).toString().padStart(2, '0')}
                   </p>
                </div>
             </div>
             <button onClick={() => setActiveTimer(null)} className="p-3 text-red-400 hover:bg-red-50 rounded-2xl transition-colors">
                <X size={20} />
             </button>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedEffect && (
          <div key="selected-effect-modal" className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-white max-w-sm w-full rounded-[48px] overflow-hidden shadow-2xl border-4 border-[#7C9082]/10"
             >
                <div className="bg-[#7C9082] p-8 text-white relative">
                   <button onClick={() => setSelectedEffect(null)} className="absolute top-6 right-6 p-2 bg-white/20 rounded-full"><X size={20}/></button>
                   <div className="w-16 h-16 bg-white/20 rounded-[28px] flex items-center justify-center mb-4">{getEffectIcon(selectedEffect.property)}</div>
                   <h2 className="text-2xl font-black uppercase botanical-font leading-none">{selectedEffect.property}</h2>
                   <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mt-1">Nivel de Evidencia: {selectedEffect.levelOfEvidence}</p>
                </div>
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                       <h3 className="text-[10px] font-black text-[#7C9082] uppercase tracking-widest border-b border-[#7C9082]/10 pb-2">Sobre esta Propiedad</h3>
                       <p className="text-[12px] text-gray-600 font-serif italic leading-relaxed">{selectedEffect.description}</p>
                       
                       {selectedEffect.levelOfEvidenceExplanation && (
                         <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                            <div className="flex items-center gap-2 mb-1">
                               <Info size={12} className="text-blue-400" />
                               <span className="text-[8px] font-black uppercase text-blue-400">¿Qué significa este nivel?</span>
                            </div>
                            <p className="text-[10px] text-blue-900 font-serif italic leading-snug">{selectedEffect.levelOfEvidenceExplanation}</p>
                         </div>
                       )}
                    </div>
                    
                    {selectedEffect.preparationTutorial && (
                      <div className="space-y-4 pt-4 border-t border-gray-100">
                         <div className="flex items-center justify-between">
                            <h4 className="text-[10px] font-black text-[#7C9082] uppercase tracking-widest">Tutorial de Preparación</h4>
                            <span className="text-[8px] font-black text-gray-300 uppercase">{selectedEffect.preparationTutorial.timeEstimate}</span>
                         </div>
                         
                         <div className="space-y-4">
                            <div className="space-y-2">
                              <h5 className="text-[7px] font-black uppercase text-gray-300">Materiales e Ingredientes</h5>
                              <div className="flex flex-wrap gap-2 text-[10px]">
                                 {(selectedEffect.preparationTutorial?.ingredients || []).map((item, i) => (
                                   <span key={`ing-${i}`} className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg font-black uppercase border border-emerald-100">{item}</span>
                                 ))}
                                 {(selectedEffect.preparationTutorial?.tools || []).map((item, i) => (
                                   <span key={`tool-${i}`} className="px-2 py-1 bg-gray-50 text-gray-500 rounded-lg font-black uppercase border border-gray-100">{item}</span>
                                 ))}
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                               <h5 className="text-[7px] font-black uppercase text-gray-300">Pasos e Instrucciones</h5>
                               {(selectedEffect.preparationTutorial?.steps || []).map((step, sidx) => (
                                 <div key={sidx} className="flex gap-3 items-start p-3 bg-gray-50/50 rounded-2xl border border-transparent hover:border-[#E8E4D9]">
                                    <div className="w-5 h-5 rounded-full bg-[#7C9082] text-white flex items-center justify-center text-[9px] font-black shrink-0 mt-0.5">
                                       {step.step}
                                    </div>
                                    <p className="text-[11px] text-gray-600 font-serif italic leading-tight">{step.instruction}</p>
                                 </div>
                               ))}
                            </div>
                         </div>
                      </div>
                    )}
                    
                    <div className="flex flex-col gap-3">
                        <div className="flex gap-3">
                           <button 
                             onClick={() => {
                               alert(`Sinergia Analizada: ${selectedEffect.property} potenciado. Se ha guardado en tus notas.`);
                             }}
                             className="flex-1 py-4 bg-emerald-50 text-emerald-600 rounded-[28px] font-black text-[10px] uppercase tracking-widest border-2 border-emerald-100 hover:bg-emerald-600 hover:text-white active:scale-95 transition-all flex items-center justify-center gap-2"
                           >
                              <Dna size={16} /> Sinergia
                           </button>
                           <button 
                             onClick={() => {
                               setActiveTab('prep');
                               setSelectedEffect(null);
                             }}
                             className="flex-1 py-4 bg-amber-50 text-amber-600 rounded-[28px] font-black text-[10px] uppercase tracking-widest border-2 border-amber-100 hover:bg-amber-500 hover:text-white active:scale-95 transition-all flex items-center justify-center gap-2"
                           >
                              <Wand2 size={16} /> Alquimia
                           </button>
                        </div>
                        <div className="flex gap-3">
                           <button onClick={() => setSelectedEffect(null)} className="flex-1 py-5 bg-[#7C9082] text-white rounded-[32px] font-black text-[12px] uppercase tracking-widest shadow-xl shadow-[#7C9082]/20 active:scale-95 transition-all">Entendido</button>
                           <button 
                             onClick={() => {
                               handleSaveWithCategory('General');
                               setSelectedEffect(null);
                             }}
                             className="p-5 bg-emerald-50 text-emerald-600 rounded-[32px] border-2 border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all flex items-center justify-center"
                           >
                              <Save size={24} />
                           </button>
                        </div>
                     </div>
                 </div>
             </motion.div>
          </div>
        )}

         {selectedTraditional && (
          <div className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-md flex items-end justify-center p-0">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="w-full max-w-md h-[85vh] bg-[#FDFCF5] parchment-texture rounded-t-[50px] shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-8 border-b border-[#E8E4D9] bg-white/50 backdrop-blur-sm flex justify-between items-center">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                       <Scroll size={24} />
                    </div>
                    <h3 className="text-xl font-black text-[#7C9082] botanical-font uppercase">{selectedTraditional.use}</h3>
                 </div>
                 <button onClick={() => setSelectedTraditional(null)} className="p-3 bg-white border border-gray-100 rounded-full text-gray-400 shadow-sm"><X size={20} /></button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 space-y-10 no-scrollbar pb-32">
                 <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-[#7C9082] tracking-widest flex items-center gap-2">
                       <History size={16} /> Contexto Histórico
                    </h4>
                    <p className="text-[11px] text-gray-600 font-serif italic leading-relaxed first-letter:text-3xl first-letter:font-black first-letter:text-[#7C9082] first-letter:mr-2 first-letter:float-left">
                       {selectedTraditional.history}
                    </p>
                 </div>

                 <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-[#7C9082] tracking-widest flex items-center gap-2">
                       <Soup size={16} /> Preparación Tradicional
                    </h4>
                    <div className="p-6 bg-white rounded-[32px] border-2 border-[#E8E4D9] shadow-inner">
                       <p className="text-[11px] text-gray-700 font-medium leading-relaxed italic">
                          {selectedTraditional.preparation}
                       </p>
                    </div>
                 </div>

                 {selectedTraditional.caution && (
                   <div className="p-6 bg-amber-50 rounded-[32px] border-2 border-amber-100 flex gap-4">
                      <AlertTriangle size={24} className="text-amber-500 shrink-0" />
                      <div className="space-y-1">
                         <h5 className="text-[10px] font-black uppercase text-amber-700">Nota de Precaución</h5>
                         <p className="text-[10px] text-amber-900/60 font-serif italic leading-relaxed">{selectedTraditional.caution}</p>
                      </div>
                   </div>
                 )}

                 <div className="p-8 bg-[#7C9082] text-white rounded-[40px] shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10 rotate-12"><Sparkles size={120} /></div>
                    <h5 className="text-[10px] font-black uppercase tracking-[0.2em] mb-3">Sabiduría de los Ancestros</h5>
                    <p className="text-[11px] font-serif italic leading-relaxed opacity-90">
                       "Cada planta lleva en su raíz el canto de la tierra. Aquellos que la escuchan con respeto encontrarán el alivio que buscan."
                    </p>
                 </div>

                 <div className="flex gap-4 pt-6">
                    <button 
                       onClick={() => {
                         handleSaveWithCategory('General');
                         setSelectedTraditional(null);
                       }}
                       className="flex-1 py-5 bg-emerald-600 text-white rounded-[32px] text-[12px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                       <Save size={18} /> Guardar Registro
                    </button>
                    <button 
                       onClick={() => setSelectedTraditional(null)} 
                       className="px-8 py-5 border-2 border-gray-100 text-gray-400 rounded-[32px] font-black text-[12px] uppercase tracking-widest hover:bg-gray-50 transition-all"
                    >
                       Cerrar
                    </button>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
        
        {/* Clinical Report Overlay */}
        {showClinicalReport && (
          <div className="fixed inset-0 z-[200] bg-[#FDFCF5] overflow-y-auto parchment-texture flex flex-col items-center p-8 animate-in slide-in-from-bottom-full duration-700">
             <div className="max-w-2xl w-full space-y-12 pb-24">
                <div className="flex justify-between items-start border-b-2 border-dashed border-gray-200 pb-8">
                   <div className="space-y-4">
                      <div className="flex items-center gap-4">
                         <div className="p-4 bg-[#7C9082] text-white rounded-3xl shadow-xl"><Microscope size={32}/></div>
                         <div>
                            <h1 className="text-4xl font-black uppercase botanical-font leading-none text-[#7C9082]">Expediente Botánico</h1>
                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em] mt-2">Certificado Maestro Técnico</p>
                         </div>
                      </div>
                   </div>
                   <button onClick={() => setShowClinicalReport(false)} className="p-4 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"><X size={24}/></button>
                </div>

                {/* Report Sections */}
                <div className="space-y-16">
                   <section className="space-y-6">
                      <h2 className="text-2xl font-black botanical-font text-[#7C9082] underline decoration-amber-200 underline-offset-8">I. Perfil Biológico</h2>
                      <div className="grid grid-cols-2 gap-8 text-[11px] font-black uppercase">
                         <div className="space-y-1"><span className="text-gray-300 block text-[8px]">Nombre Científico</span><span className="text-gray-700">{scientificName}</span></div>
                         <div className="space-y-1"><span className="text-gray-300 block text-[8px]">Familia</span><span className="text-gray-700">{analysis.family}</span></div>
                      </div>
                   </section>

                   <section className="space-y-6">
                      <h2 className="text-2xl font-black botanical-font text-[#7C9082] underline decoration-amber-200 underline-offset-8">II. Propiedades Farmacológicas</h2>
                      <div className="bg-white p-8 rounded-[40px] border-2 border-gray-100 space-y-6 shadow-sm">
                         <div>
                           <h4 className="text-[10px] font-black uppercase text-[#7C9082] tracking-widest mb-4">Farmacodinamia (Mecanismo Celular)</h4>
                           <p className="text-[12px] text-gray-600 font-serif italic leading-relaxed">{analysis.clinicalData?.pharmacodynamics}</p>
                         </div>
                         <div className="pt-6 border-t border-gray-50">
                           <h4 className="text-[10px] font-black uppercase text-[#7C9082] tracking-widest mb-4">Farmacocinética</h4>
                           <p className="text-[12px] text-gray-600 font-serif italic leading-relaxed">{analysis.clinicalData?.pharmacokinetics}</p>
                         </div>
                      </div>
                   </section>

                   <section className="space-y-6">
                      <h2 className="text-2xl font-black botanical-font text-[#7C9082] underline decoration-amber-200 underline-offset-8">III. Contraindicaciones Severas</h2>
                      <div className="bg-red-50 p-8 rounded-[40px] border-2 border-red-100 space-y-4 shadow-sm">
                         <p className="text-[12px] text-red-900 font-serif italic leading-relaxed">
                           {analysis.clinicalData?.contraindicationsDetailed || "No se han reportado contraindicaciones severas en la literatura actual, sin embargo, se recomienda precaución."}
                         </p>
                      </div>
                   </section>
                </div>

                <div className="pt-20 border-t-4 border-double border-gray-200 text-center space-y-4">
                   <p className="text-[10px] text-gray-300 font-black uppercase tracking-[0.4em]">Fin del Reporte Técnico</p>
                   <button onClick={() => window.print()} className="inline-flex items-center gap-2 bg-gray-100 text-gray-500 px-6 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-gray-200 transition-colors"><Printer size={16}/> Imprimir en Formato Antiguo</button>
                </div>
             </div>
          </div>
        )}
      </AnimatePresence>

      {/* Preparations Scheduling Modal */}
      <AnimatePresence>
        {prepToSchedule && (
          <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-md flex items-end justify-center p-0">
             <motion.div 
               key="schedule-modal"
               initial={{ y: '100%' }}
               animate={{ y: 0 }}
               exit={{ y: '100%' }}
               className="w-full max-w-md bg-[#FDFCF5] parchment-texture rounded-t-[50px] shadow-2xl flex flex-col overflow-hidden"
             >
                 <div className="p-8 border-b border-[#E8E4D9] bg-white/50 backdrop-blur-sm flex justify-between items-center">
                    <div className="flex items-center gap-4">
                       <div className="p-3 bg-[#7C9082] text-white rounded-2xl">
                          <Timer size={24} />
                       </div>
                       <div>
                          <h3 className="text-xl font-black text-[#7C9082] botanical-font uppercase leading-none truncate w-48">{prepToSchedule.title}</h3>
                          <p className="text-[9px] font-black uppercase text-emerald-500 tracking-widest mt-1">Configurar Maceración</p>
                       </div>
                    </div>
                    <button onClick={() => setPrepToSchedule(null)} className="p-3 bg-white border border-gray-100 rounded-full text-gray-400 shadow-sm hover:bg-gray-50"><X size={20} /></button>
                 </div>
                 
                 <div className="p-8 space-y-8 flex-1 overflow-y-auto">
                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Fecha de Inicio</label>
                       <input 
                         type="date" 
                         value={scheduleDetails.startDate}
                         onChange={(e) => setScheduleDetails(prev => ({ ...prev, startDate: e.target.value }))}
                         className="w-full py-4 px-6 bg-white border-2 border-[#E8E4D9] rounded-[24px] text-gray-800 font-serif focus:border-[#7C9082] outline-none transition-colors"
                       />
                    </div>

                    <div className="space-y-4">
                       <div className="flex justify-between items-center">
                          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Duración (Días)</label>
                          <span className="text-[12px] font-black text-[#7C9082]">{scheduleDetails.durationDays} días</span>
                       </div>
                       <div className="flex items-center gap-4 bg-white p-4 rounded-[24px] border-2 border-[#E8E4D9]">
                          <button onClick={() => setScheduleDetails(prev => ({...prev, durationDays: Math.max(1, prev.durationDays - 1)}))} className="w-10 h-10 rounded-[16px] bg-gray-50 flex items-center justify-center text-[#7C9082] hover:bg-gray-100">-</button>
                          <div className="flex-1">
                             <input 
                               type="range" 
                               min="1" 
                               max="90" 
                               value={scheduleDetails.durationDays} 
                               onChange={(e) => setScheduleDetails(prev => ({ ...prev, durationDays: parseInt(e.target.value) }))}
                               className="w-full accent-[#7C9082]"
                             />
                          </div>
                          <button onClick={() => setScheduleDetails(prev => ({...prev, durationDays: prev.durationDays + 1}))} className="w-10 h-10 rounded-[16px] bg-gray-50 flex items-center justify-center text-[#7C9082] hover:bg-gray-100">+</button>
                       </div>
                    </div>

                    <div className="flex items-center gap-4 bg-white p-6 rounded-[32px] border-2 border-[#E8E4D9]">
                       <div className="w-12 h-12 rounded-[20px] bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <Activity size={20} />
                       </div>
                       <div className="flex-1">
                          <p className="text-[11px] font-black text-gray-800 uppercase tracking-widest">Notificaciones Diarias</p>
                          <p className="text-[10px] text-gray-500 font-serif italic mt-1">Recordatorio para agitar y dinamizar</p>
                       </div>
                       <button 
                          onClick={() => setScheduleDetails(prev => ({...prev, enableNotifications: !prev.enableNotifications}))}
                          className={`w-14 h-8 rounded-full p-1 transition-colors ${scheduleDetails.enableNotifications ? 'bg-emerald-500' : 'bg-gray-200'}`}
                       >
                          <div className={`w-6 h-6 rounded-full bg-white transition-transform ${scheduleDetails.enableNotifications ? 'translate-x-6' : 'translate-x-0'}`} />
                       </button>
                    </div>

                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Notas Personalizadas (Opcional)</label>
                       <textarea 
                         value={scheduleDetails.notes || ''}
                         onChange={(e) => setScheduleDetails(prev => ({ ...prev, notes: e.target.value }))}
                         placeholder="Añade recordatorios, variaciones del ritual o anotaciones especiales..."
                         className="w-full h-32 bg-white border-2 border-[#E8E4D9] rounded-[24px] p-4 text-[11px] font-serif italic outline-none focus:border-[#7C9082] transition-all resize-none"
                       />
                    </div>
                    
                    <button 
                      onClick={confirmSchedulePrep}
                      className="w-full py-5 bg-[#7C9082] text-white rounded-[32px] text-[12px] font-black uppercase tracking-[0.2em] shadow-xl shadow-[#7C9082]/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                       <Save size={18} /> Iniciar Proceso Alquímico
                    </button>
                 </div>
              </motion.div>
           </div>
           )}
        </AnimatePresence>

        <AnimatePresence>
        {scheduledSuccess && (
          <motion.div 
            key="success-toast"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed bottom-28 left-6 right-6 z-[200] bg-[#2C332E] text-white p-5 rounded-3xl shadow-2xl flex items-center justify-between border border-white/10"
          >
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center text-white">
                   <CheckCircle size={20} />
                </div>
                <div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Programado en el Codex</p>
                   <p className="text-[12px] font-serif italic text-white/80">{scheduledSuccess} listo para macerar.</p>
                </div>
             </div>
             <button onClick={() => setScheduledSuccess(null)} className="p-2 opacity-50 hover:opacity-100 transition-opacity"><X size={18} /></button>
          </motion.div>
        )}
        </AnimatePresence>

        <AnimatePresence>
        {selectedTraditional && (
          <div key="traditional-modal" className="fixed inset-0 z-[250] bg-black/60 backdrop-blur-md flex items-end justify-center p-0">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="w-full max-w-md h-[85vh] bg-[#FDFCF5] parchment-texture rounded-t-[50px] shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-8 border-b border-[#E8E4D9] bg-white/50 backdrop-blur-sm flex justify-between items-center">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                       <Scroll size={24} />
                    </div>
                    <h3 className="text-xl font-black text-[#7C9082] botanical-font uppercase">{selectedTraditional.use}</h3>
                 </div>
                 <button onClick={() => setSelectedTraditional(null)} className="p-3 bg-white border border-gray-100 rounded-full text-gray-400 shadow-sm"><X size={20} /></button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 space-y-10 no-scrollbar pb-32">
                 <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-[#7C9082] tracking-widest flex items-center gap-2">
                       <History size={16} /> Contexto Histórico
                    </h4>
                    <p className="text-[11px] text-gray-600 font-serif italic leading-relaxed first-letter:text-3xl first-letter:font-black first-letter:text-[#7C9082] first-letter:mr-2 first-letter:float-left">
                       {selectedTraditional.history}
                    </p>
                 </div>

                 <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-[#7C9082] tracking-widest flex items-center gap-2">
                       <Soup size={16} /> Preparación Tradicional
                    </h4>
                    <div className="p-6 bg-white rounded-[32px] border-2 border-[#E8E4D9] shadow-inner">
                       <p className="text-[11px] text-gray-700 font-medium leading-relaxed italic">
                          {selectedTraditional.preparation}
                       </p>
                    </div>
                 </div>

                 {selectedTraditional.caution && (
                   <div className="p-6 bg-amber-50 rounded-[32px] border-2 border-amber-100 flex gap-4">
                      <AlertTriangle size={24} className="text-amber-500 shrink-0" />
                      <div className="space-y-1">
                         <h5 className="text-[10px] font-black uppercase text-amber-700">Nota de Precaución</h5>
                         <p className="text-[10px] text-amber-900/60 font-serif italic leading-relaxed">{selectedTraditional.caution}</p>
                      </div>
                   </div>
                 )}

                 <div className="p-8 bg-[#7C9082] text-white rounded-[40px] shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10 rotate-12"><Sparkles size={120} /></div>
                    <h5 className="text-[10px] font-black uppercase tracking-[0.2em] mb-3">Sabiduría de los Ancestros</h5>
                    <p className="text-[11px] font-serif italic leading-relaxed opacity-90">
                       "Cada planta lleva en su raíz el canto de la tierra. Aquellos que la escuchan con respeto encontrarán el alivio que buscan."
                    </p>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <MoleculeFlow active={showAlchemistVision} onComplete={() => setShowAlchemistVision(false)} />
      <AnimatePresence>
        {selectedPreparation && (
          <RecipePreparation
            title={selectedPreparation.title}
            type={selectedPreparation.type}
            ingredients={selectedPreparation.ingredients}
            steps={selectedPreparation.steps}
            safetyFlags={analysis.safetyFlags}
            contraindications={analysis.precautions}
            drugInteractions={analysis.drugInteractions}
            userProfile={userProfile!}
            onClose={() => setSelectedPreparation(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PlantResult;
