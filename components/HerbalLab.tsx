
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Beaker, Droplets, Flame, Clock, ShieldCheck, Sparkles, 
  Wand2, Info, ArrowRight, Baby, ChefHat, Heart, 
  Activity, X, Scale, Scroll, Microscope, Zap, 
  Wind, Loader2, Thermometer, FlaskConical, ClipboardList,
  ChevronRight, Timer, CheckCircle, Calendar, Crown
} from 'lucide-react';
import { UserProfile } from '../types';
import { synthesizeAlchemicalFormula } from '../services/aiService';
import { useTranslation } from 'react-i18next';
import LegalDisclaimer from './LegalDisclaimer';

interface HerbalLabProps {
  userProfile?: UserProfile;
  onAddKarma?: (amount: number) => void;
  onShowPricing?: () => void;
}

const HerbalLab: React.FC<HerbalLabProps> = ({ userProfile, onAddKarma, onShowPricing }) => {
  const { t, i18n } = useTranslation();
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [alchemicalResult, setAlchemicalResult] = useState<any>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  const isPremium = true;

  const startSynthesis = async () => {
    if (!userProfile) return;
    
    if (!isPremium) {
      if (onShowPricing) onShowPricing();
      return;
    }

    setIsSynthesizing(true);
    setAlchemicalResult(null);
    try {
      const goal = userProfile.interests[0] || "Bienestar general";
      const result = await synthesizeAlchemicalFormula(goal, "Sinergia Sugerida", "Extracto Alquímico", userProfile, i18n.language);
      setAlchemicalResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSynthesizing(false);
    }
  };


  const methods = [
    {
      id: 'infusion',
      title: 'Infusión vs Decocción',
      subtitle: 'Extracción Acuosa',
      icon: Wind,
      color: 'text-[#7C9082]',
      bg: 'bg-[#7C9082]/10',
      desc: 'La diferencia crítica: partes blandas vs partes duras.',
      maestroNote: 'Nunca hiervas las flores (pétalos); sus aceites volátiles escapan al primer hervor. Las raíces requieren tiempo para que sus ligninas liberen el principio activo.',
      details: [
        { label: 'Infusión', part: 'Hojas y Flores', temp: '90°C (No hervir)', time: '5-10 min', instruction: 'Verter agua caliente sobre la planta y tapar.' },
        { label: 'Decocción', part: 'Raíces y Cortezas', temp: '100°C (Hervir)', time: '15-20 min', instruction: 'Cocer la planta directamente en el agua.' }
      ]
    },
    {
      id: 'tincture',
      title: 'EXTRACTO TRADICIONAL',
      subtitle: 'Referencia Histórica',
      icon: FlaskConical,
      color: 'text-[#4A5D50]',
      bg: 'bg-[#4A5D50]/10',
      desc: 'Referencia histórica y de preparación general',
      maestroNote: 'En la herbolaria histórica, los extractos se conservaban en frascos oscuros lejos de la luz solar. Esta guía tiene fines puramente educativos y culturales.',
      steps: [
        'Proporción tradicional de referencia: 1 parte de planta seca por 5 de vehículo.',
        'Picar la planta seca de manera uniforme.',
        'Mantener en lugar fresco y oscuro según la referencia histórica.',
        'Agitar suavemente de forma periódica.',
        'Filtrar con tela limpia y conservar en frasco ámbar etiquetado.'
      ]
    },
    {
      id: 'oleate',
      title: 'Oleato Solar',
      subtitle: 'Extracción en Aceite',
      icon: Droplets,
      color: 'text-amber-500',
      bg: 'bg-amber-50',
      desc: 'Ideal para bálsamos corporales y cosmética.',
      maestroNote: 'El sol de mediodía "cocina" la planta suavemente. Si usas Caléndula, asegúrate de que esté completamente seca o el agua restante pudrirá el aceite en 3 días.',
      steps: [
        'Llenar 3/4 de un frasco con planta seca.',
        'Cubrir totalmente con aceite de oliva o almendras.',
        'Método Solar: 40 días al sol y sereno (protegido de humedad).',
        'Método Baño María: 4 horas a fuego mínimo (40°C max).',
        'Filtrar y añadir Vitamina E para conservar.'
      ]
    },
    {
      id: 'cataplasm',
      title: 'Cataplasma Tradicional',
      subtitle: 'Uso Tópico Tradicional',
      icon: Zap,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50',
      desc: 'Referencia histórica de preparación externa en herbolaria.',
      maestroNote: 'Referencia cultural e histórica de uso externo. No aplicar sobre heridas abiertas ni ojos y consulta siempre a un profesional de la salud.',
      steps: [
        'Reunir material vegetal limpio y debidamente identificado por un experto.',
        'Triturar suavemente en un mortero con agua tibia.',
        'Colocar la pasta sobre un paño limpio de algodón o lino.',
        'Retirar pasado un tiempo breve y enjuagar con agua tibia.',
        'Suspender si aparece cualquier molestia o enrojecimiento.'
      ]
    }
  ];

  return (
    <div className="p-8 pb-32 antique-card min-h-screen parchment-texture no-scrollbar">
      <div className="text-center mb-10">
        <div className="inline-block p-6 bg-[#7C9082]/10 rounded-[40px] mb-4 border-2 border-[#7C9082]/20">
           <Beaker size={48} strokeWidth={1} className="text-[#7C9082] botanical-icon" />
        </div>
        <h2 className="text-3xl font-black text-[#7C9082] tracking-tighter botanical-font uppercase">Laboratorio en Casa</h2>
        <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.4em] mt-2">Guía Maestra de Preparación</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-gradient-to-br from-[#4A5D50] to-[#7C9082] p-8 rounded-[48px] shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 rotate-12 group-hover:scale-150 transition-transform duration-1000"><Sparkles size={160}/></div>
          <div className="relative z-10 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-2xl font-black text-white botanical-font uppercase">ASISTENTE BOTÁNICO IA</h3>
                <p className="text-[9px] font-black text-white/70 uppercase tracking-widest">Combinaciones Aromáticas e Infusiones {!isPremium && <span className="text-amber-300 ml-2">◆ PRO</span>}</p>
              </div>
              <Wand2 className="text-white animate-pulse" size={32} />
            </div>
            <p className="text-[10px] text-white/80 font-serif italic leading-relaxed max-w-[85%]">
              Explora combinaciones aromáticas e infusiones tradicionales con el Codex de ScanHerb.
            </p>
            <button 
              onClick={startSynthesis}
              disabled={isSynthesizing}
              className={`w-full py-4 ${!isPremium ? 'bg-amber-400 text-amber-900' : 'bg-white text-[#4A5D50]'} rounded-[28px] text-[10px] font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2`}
            >
              {isSynthesizing ? <Loader2 size={18} className="animate-spin" /> : (
                <>
                  {!isPremium && <Crown size={16} />}
                  <Sparkles size={16} /> 
                  {!isPremium ? 'Desbloquear Codex Premium' : 'Crear Fórmula Única'}
                </>
              )}
            </button>
          </div>
        </div>

        {alchemicalResult && (
          <div className="bg-white p-8 rounded-[48px] border-2 border-[#7C9082]/20 shadow-2xl animate-in zoom-in-95 duration-500">
            <div className="flex justify-between items-center mb-6">
               <h4 className="text-xl font-black text-[#4A5D50] botanical-font uppercase tracking-tighter">{alchemicalResult.formulaName}</h4>
               <button onClick={() => setAlchemicalResult(null)} className="text-gray-300"><X size={20}/></button>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-[8px] font-black uppercase text-gray-400">Ingredientes Maestros</p>
                <div className="flex flex-wrap gap-2">
                  {alchemicalResult.ingredients?.map((ing: string, i: number) => (
                    <span key={i} className="bg-[#7C9082]/10 text-[#4A5D50] px-4 py-2 rounded-2xl text-[9px] font-black uppercase border border-[#7C9082]/10">{ing}</span>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[8px] font-black uppercase text-gray-400">Preparación Alquímica</p>
                <p className="text-[11px] text-gray-700 font-serif italic leading-relaxed border-l-4 border-[#4A5D50] pl-4">{alchemicalResult.preparation}</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-3xl border border-amber-100">
                <p className="text-[9px] text-amber-800 font-serif italic leading-relaxed">
                  <span className="font-black uppercase text-[8px] block mb-1">Nota Cultural:</span>
                  {alchemicalResult.synergyNote}
                </p>
              </div>
              <LegalDisclaimer variant="fixed" />
            </div>
          </div>
        )}

        {methods.map((m) => (
          <button 
            key={m.id}
            onClick={() => setSelectedMethod(m.id)}
            className="bg-white p-6 rounded-[40px] border-2 border-[#E8E4D9] flex items-center gap-6 shadow-sm hover:border-[#7C9082] hover:shadow-xl transition-all text-left group"
          >
            <div className={`w-16 h-16 ${m.bg} ${m.color} rounded-3xl flex items-center justify-center border border-gray-100 group-hover:scale-110 transition-transform`}>
              <m.icon size={32} />
            </div>
            <div className="flex-1">
              <h4 className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">{m.subtitle}</h4>
              <h3 className="text-lg font-black text-gray-900 botanical-font uppercase leading-tight">{m.title}</h3>
              <p className="text-[10px] text-gray-500 font-serif italic mt-1 line-clamp-1">{m.desc}</p>
            </div>
            <ChevronRight size={20} className="text-gray-200 group-hover:text-[#7C9082]" />
          </button>
        ))}
      </div>

      <div className="mt-10 p-8 bg-[#7C9082]/5 rounded-[48px] border-2 border-dashed border-[#7C9082]/20 space-y-4">
        <h4 className="text-[10px] font-black text-[#4A5D50] uppercase tracking-[0.2em] flex items-center gap-2">
          <Info size={16} /> PROPORCIÓN TRADICIONAL DE REFERENCIA
        </h4>
        <p className="text-[12px] text-gray-700 font-serif italic leading-relaxed text-left">
          Las proporciones mostradas son referencias generales de cocina e infusión tradicional, no dosis médicas.
        </p>
        <LegalDisclaimer variant="fixed" />
      </div>

      {selectedMethod && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-end justify-center animate-in fade-in">
          <div className="bg-[#FDFCF5] parchment-texture w-full max-w-md h-[92vh] rounded-t-[56px] flex flex-col shadow-2xl overflow-hidden relative">
            <div className="p-8 border-b border-[#E8E4D9] flex justify-between items-center bg-white/50 backdrop-blur-sm">
              <div>
                <h3 className="text-2xl font-black text-[#7C9082] botanical-font uppercase">{methods.find(m => m.id === selectedMethod)?.title}</h3>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{methods.find(m => m.id === selectedMethod)?.subtitle}</p>
              </div>
              <button onClick={() => setSelectedMethod(null)} className="p-3 bg-white border border-gray-100 rounded-full text-gray-400"><X size={20} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar pb-32">
              {selectedMethod === 'infusion' ? (
                <div className="space-y-10">
                  {methods.find(m => m.id === 'infusion')?.details?.map((d, i) => (
                    <div key={i} className="bg-white p-8 rounded-[48px] border-2 border-[#E8E4D9] shadow-xl space-y-6">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xl font-black text-[#7C9082] botanical-font uppercase">{d.label}</h4>
                        <div className="w-10 h-10 bg-[#7C9082]/10 rounded-xl flex items-center justify-center text-[#7C9082]">
                           {i === 0 ? <Wind size={20} /> : <Flame size={20} />}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <span className="text-[8px] font-black text-gray-300 uppercase">Partes</span>
                          <p className="text-[10px] font-black text-gray-700">{d.part}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <span className="text-[8px] font-black text-gray-300 uppercase">Tiempo</span>
                          <p className="text-[10px] font-black text-gray-700">{d.time}</p>
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-600 font-serif italic leading-relaxed border-l-4 border-[#7C9082] pl-4">
                        {d.instruction}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-6 bg-[#7C9082]/5 rounded-[32px] border-2 border-[#7C9082]/10">
                    <p className="text-[11px] text-gray-600 font-serif italic leading-relaxed">
                      {methods.find(m => m.id === selectedMethod)?.desc}
                    </p>
                  </div>
                  <div className="space-y-4">
                    {methods.find(m => m.id === selectedMethod)?.steps?.map((step, i) => (
                      <div key={i} className="flex gap-4 items-start">
                        <div className="w-8 h-8 rounded-full bg-[#7C9082] text-white flex items-center justify-center text-[10px] font-black shrink-0 shadow-lg">
                          {i + 1}
                        </div>
                        <p className="text-[11px] text-gray-700 font-medium leading-relaxed pt-1">
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-8 bg-[#7C9082] text-white rounded-[40px] shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-10 rotate-12"><Sparkles size={100}/></div>
                <h5 className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-2"><Scroll size={14}/> Nota Cultural</h5>
                <p className="text-[10px] font-serif italic leading-relaxed relative z-10">
                  {methods.find(m => m.id === selectedMethod)?.maestroNote || "Guía cultural y de bienestar general."}
                </p>
              </div>
              <LegalDisclaimer variant="fixed" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HerbalLab;
