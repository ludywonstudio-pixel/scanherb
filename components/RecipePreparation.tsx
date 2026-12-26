
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, Circle, AlertTriangle, ShieldCheck, 
  Clock, Thermometer, MapPin, ExternalLink, 
  ChevronLeft, ChevronRight, Maximize2, Minimize2,
  Trash2, Bell, HeartPulse, Info, FlaskConical
} from 'lucide-react';
import { 
  UserProfile, PreparationStep, InfusionGuide, 
  MasterPreparation, Ingredient, DrugInteraction 
} from '../types';
import LegalDisclaimer from './LegalDisclaimer';

interface RecipePreparationProps {
  title: string;
  type: 'infusion' | 'master' | 'alternative';
  ingredients: string[] | Ingredient[];
  steps: PreparationStep[] | string[];
  safetyFlags?: {
    pregnancySafe: boolean;
    lactationSafe: boolean;
    childrenSafe: boolean;
  };
  contraindications?: string[];
  drugInteractions?: DrugInteraction[];
  onClose: () => void;
  userProfile: UserProfile;
}

const RecipePreparation: React.FC<RecipePreparationProps> = ({
  title,
  type,
  ingredients,
  steps,
  safetyFlags,
  contraindications,
  drugInteractions,
  onClose,
  userProfile
}) => {
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isImmersive, setIsImmersive] = useState(false);

  // Normalize ingredients
  const normalizedIngredients = useMemo(() => {
    return ingredients.map((ing, idx) => {
      const name = typeof ing === 'string' ? ing : `${ing.item} (${ing.quantity} ${ing.unit})`;
      const cleanName = typeof ing === 'string' ? ing : ing.item;
      
      const isAllergen = userProfile.allergies.some(a => 
        cleanName.toLowerCase().includes(a.toLowerCase()) || 
        a.toLowerCase().includes(cleanName.toLowerCase())
      ) || userProfile.botanicalSensitivities.some(s => 
        cleanName.toLowerCase().includes(s.toLowerCase())
      );

      return { id: idx, name, cleanName, isAllergen };
    });
  }, [ingredients, userProfile]);

  // Normalize steps
  const normalizedSteps = useMemo(() => {
    if (typeof steps === 'string') {
      const splitSteps = steps.split(/[.\n!?;]/).filter(s => s.trim().length > 5);
      return splitSteps.map((s, idx) => ({
        step: idx + 1,
        title: `Paso ${idx + 1}`,
        instruction: s.trim()
      }));
    }
    return steps.map((s, idx) => {
      if (typeof s === 'string') {
        return { step: idx + 1, title: `Paso ${idx + 1}`, instruction: s };
      }
      return s;
    });
  }, [steps]);

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleStep = (idx: number) => {
    setCompletedSteps(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const progress = (Object.keys(completedSteps).filter(k => completedSteps[Number(k)]).length / normalizedSteps.length) * 100;

  const currentStep = normalizedSteps[currentStepIndex];

  const handleNearbyEmergency = (type: 'hospital' | 'pharmacy') => {
    const query = type === 'hospital' ? 'hospitales+cerca' : 'farmacias+cerca';
    window.open(`https://www.google.com/maps/search/${query}`, '_blank');
  };

  return (
    <div className={`fixed inset-0 z-[600] flex flex-col ${isImmersive ? 'bg-white' : 'bg-stone-50/95 backdrop-blur-sm'}`}>
      {/* Header */}
      <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-white shadow-sm shrink-0">
        <button onClick={onClose} className="p-2 -ml-2 text-stone-500">
          <ChevronLeft size={24} />
        </button>
        <div className="text-center flex-1 mx-4">
          <h2 className="text-[10px] font-black uppercase text-[#10B981] tracking-[0.2em] flex items-center justify-center gap-2">
            <Clock size={12} /> PASOS DEL GRIAL
          </h2>
          <h1 className="text-sm font-black text-stone-800 uppercase truncate max-w-[200px]">{title}</h1>
        </div>
        <button 
          onClick={() => setIsImmersive(!isImmersive)} 
          className="p-2 text-[#7C9082] bg-[#7C9082]/10 rounded-full"
        >
          {isImmersive ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
        <div className={`max-w-xl mx-auto px-6 py-8 space-y-10 ${isImmersive ? 'py-12' : ''}`}>
          
          {/* Progress Visual Timeline */}
          <div className="space-y-4">
             <div className="flex justify-between items-end">
                <span className="text-[9px] font-black text-stone-400 uppercase tracking-widest">Progreso Alquímico</span>
                <span className="text-xs font-black text-[#7C9082]">{Math.round(progress)}%</span>
             </div>
             <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-gradient-to-r from-[#7C9082] to-emerald-500"
                />
             </div>
             <div className="flex justify-between px-1">
                {normalizedSteps.map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${i <= currentStepIndex ? 'bg-[#7C9082]' : 'bg-stone-200'}`} 
                  />
                ))}
             </div>
          </div>

          {/* Checklist de Ingredientes */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <FlaskConical size={16} className="text-[#7C9082]" />
              <h3 className="text-[10px] font-black uppercase text-stone-400 tracking-widest">Lista de Preparación</h3>
            </div>
            
            <div className="grid gap-3">
              {normalizedIngredients.map((ing, i) => (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleIngredient(i)}
                  className={`flex items-center gap-4 p-4 rounded-[24px] border-2 transition-all text-left ${
                    checkedIngredients[i] 
                      ? 'bg-emerald-50 border-emerald-100 opacity-60' 
                      : ing.isAllergen ? 'bg-red-50 border-red-200 shadow-lg shadow-red-500/10' : 'bg-white border-stone-100 shadow-sm'
                  }`}
                >
                  <div className={`shrink-0 ${checkedIngredients[i] ? 'text-emerald-500' : ing.isAllergen ? 'text-red-500' : 'text-stone-300'}`}>
                    {checkedIngredients[i] ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  </div>
                  <div className="flex-1">
                    <p className={`text-xs font-medium ${checkedIngredients[i] ? 'line-through text-stone-400' : 'text-stone-700'}`}>
                      {ing.name}
                    </p>
                    {ing.isAllergen && !checkedIngredients[i] && (
                      <span className="inline-flex items-center gap-1 mt-1 text-[8px] font-black uppercase text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                        <AlertTriangle size={10} /> Alérgeno Detectado
                      </span>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </section>

          {/* Structured Step Guide - Pasos del Grial Aesthetic */}
          <section className="space-y-6">
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStepIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#1E2421] border border-white/10 rounded-[48px] p-10 space-y-8 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                    <FlaskConical size={120} className="text-white" />
                  </div>

                  <div className="flex items-center justify-between relative z-10">
                    <div className="w-12 h-12 bg-[#10B981] text-[#1E2421] rounded-full flex items-center justify-center font-black text-base shadow-lg shadow-[#10B981]/20">
                      {currentStep.step}
                    </div>
                  </div>

                  <div className="space-y-6 py-4 relative z-10">
                    <h4 className="text-2xl font-black text-white uppercase tracking-widest">
                      PASO {currentStep.step}
                    </h4>
                    <p className="text-stone-300 font-serif italic text-lg leading-relaxed">
                      "{currentStep.instruction}"
                    </p>
                  </div>

                  {/* Validate Button - Only on Final Step */}
                  {currentStepIndex === normalizedSteps.length - 1 && (
                    <motion.button
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => {
                        toggleStep(currentStepIndex);
                        setTimeout(onClose, 800);
                      }}
                      className="w-full py-5 bg-[#10B981] text-white rounded-[24px] text-[11px] font-black uppercase tracking-[0.15em] shadow-xl shadow-[#10B981]/20 transition-all hover:scale-[1.02] active:scale-95 flex flex-col items-center justify-center gap-1 border-2 border-emerald-400/30"
                    >
                      <span>VALIDAR PROCESO</span>
                      <span>COMPLETO REALIZADO</span>
                    </motion.button>
                  )}

                  {/* Navigation Buttons Inside Card */}
                  <div className="flex gap-4 pt-4 relative z-10">
                    <button
                      disabled={currentStepIndex === 0}
                      onClick={() => setCurrentStepIndex(prev => prev - 1)}
                      className="flex-1 py-4 bg-white/5 border-2 border-white/10 rounded-[32px] text-stone-400 flex items-center justify-center disabled:opacity-10 transition-all active:scale-95 hover:bg-white/10"
                    >
                      <ChevronLeft size={24} />
                      <span className="text-[9px] font-black uppercase tracking-widest ml-1">Anterior</span>
                    </button>
                    <button
                      disabled={currentStepIndex === normalizedSteps.length - 1}
                      onClick={() => {
                        toggleStep(currentStepIndex);
                        setCurrentStepIndex(prev => prev + 1);
                      }}
                      className="flex-1 py-4 bg-white/10 border-2 border-[#10B981]/30 rounded-[32px] text-[#10B981] flex items-center justify-center disabled:opacity-10 transition-all active:scale-95 hover:bg-[#10B981]/10 shadow-lg shadow-[#10B981]/5"
                    >
                      <span className="text-[9px] font-black uppercase tracking-widest mr-1">Siguiente</span>
                      <ChevronRight size={24} />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* Protocolo de Uso Responsable (Safety) */}
          <section className="bg-stone-900 rounded-[48px] p-8 text-white space-y-6">
             <div className="flex items-center gap-3">
                <ShieldCheck size={28} className="text-[#A7C4B5]" />
                <div>
                   <h3 className="text-[9px] font-black text-[#A7C4B5] uppercase tracking-[0.3em]">Sistema de Seguridad</h3>
                   <h4 className="text-lg font-black uppercase tracking-tight">Panel Responsable</h4>
                </div>
             </div>

             <div className="space-y-4">
                <div className="p-4 bg-white/5 border border-white/10 rounded-[24px] space-y-2">
                   <p className="text-[10px] font-black text-[#A7C4B5] uppercase">Cuándo suspender el uso:</p>
                   <p className="text-[11px] font-serif italic text-stone-400">Si experimentas taquicardias, erupciones cutáneas, dolor abdominal intenso o mareos, detén el uso inmediatamente y consulta a un profesional.</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                   <div className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1 bg-white/5 border border-white/10 ${!safetyFlags?.pregnancySafe ? 'opacity-30' : ''}`}>
                      <Bell size={14} className={safetyFlags?.pregnancySafe ? 'text-emerald-400' : 'text-stone-500'} />
                      <span className="text-[7px] font-black uppercase">Embarazo</span>
                   </div>
                   <div className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1 bg-white/5 border border-white/10 ${!safetyFlags?.lactationSafe ? 'opacity-30' : ''}`}>
                      <Bell size={14} className={safetyFlags?.lactationSafe ? 'text-emerald-400' : 'text-stone-500'} />
                      <span className="text-[7px] font-black uppercase">Lactancia</span>
                   </div>
                   <div className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-1 bg-white/5 border border-white/10 ${!safetyFlags?.childrenSafe ? 'opacity-30' : ''}`}>
                      <Bell size={14} className={safetyFlags?.childrenSafe ? 'text-emerald-400' : 'text-stone-500'} />
                      <span className="text-[7px] font-black uppercase">Niños</span>
                   </div>
                </div>
             </div>

             {/* Alertas Médicas Específicas */}
             <div className="space-y-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                   <HeartPulse size={16} className="text-red-400" />
                   <span className="text-[9px] font-black text-red-100 uppercase tracking-widest">Acceso Rápido de Emergencia</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                   <button 
                    onClick={() => handleNearbyEmergency('hospital')}
                    className="flex items-center justify-center gap-2 py-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-[9px] font-black uppercase active:scale-95 transition-all"
                   >
                      <MapPin size={12} /> Hospitales
                   </button>
                   <button 
                    onClick={() => handleNearbyEmergency('pharmacy')}
                    className="flex items-center justify-center gap-2 py-3 bg-[#A7C4B5]/10 border border-[#A7C4B5]/20 rounded-2xl text-[#A7C4B5] text-[9px] font-black uppercase active:scale-95 transition-all"
                   >
                      <ExternalLink size={12} /> Farmacias
                   </button>
                </div>
             </div>
          </section>

          {/* Extra Notes */}
          {contraindications && contraindications.length > 0 && (
            <div className="p-6 bg-red-50 rounded-[32px] border border-red-100 space-y-3">
                  <div className="flex items-center gap-2 text-red-600 font-black text-[9px] uppercase tracking-widest">
                     <AlertTriangle size={14} /> Contraindicaciones
                  </div>
                  <ul className="space-y-1">
                     {contraindications.map((c, i) => (
                       <li key={i} className="text-[11px] font-serif italic text-red-800 leading-relaxed">• {c}</li>
                     ))}
                  </ul>
            </div>
          )}

          <LegalDisclaimer variant="fixed" />
          <div className="h-12" />
        </div>
      </div>
      
      {/* Finalize Button */}
      {progress === 100 && (
        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="p-4 bg-white border-t border-stone-100 absolute bottom-0 left-0 right-0 z-10"
        >
          <button
            onClick={onClose}
            className="w-full py-4 bg-[#7C9082] text-white rounded-[32px] text-xs font-black uppercase tracking-widest shadow-xl shadow-[#7C9082]/20 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheck size={20} /> Preparación Finalizada
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default RecipePreparation;
