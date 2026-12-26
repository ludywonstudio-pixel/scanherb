import React, { useState, useEffect } from 'react';
import { Recipe, AlchemicalSynthesis, UserProfile } from '../types';
import {
  Beaker, Sparkles, Scale, ChevronRight, X, FlaskConical,
  ClipboardList, Droplets, Zap, Loader2, Scroll, Heart, Info
} from 'lucide-react';
import { synthesizeAlchemicalFormula } from '../services/aiService';
import Mascot from './Mascot';
import LegalDisclaimer from './LegalDisclaimer';
import { useTranslation } from 'react-i18next';
import { safeStorage } from '../lib/safeStorage';
import { getPlantImage } from '../lib/botanyUtils';

const SmartApothecary: React.FC<{ userProfile?: UserProfile }> = ({ userProfile }) => {
  const { i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'protocols' | 'synthesis' | 'history'>('protocols');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [synthesisHistory, setSynthesisHistory] = useState<AlchemicalSynthesis[]>([]);

  const [step, setStep] = useState(1);
  const [category, setCategory] = useState('');
  const [goal, setGoal] = useState('');
  const [basePlant, setBasePlant] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [isFormulating, setIsFormulating] = useState(false);
  const [synthesis, setSynthesis] = useState<AlchemicalSynthesis | null>(null);

  useEffect(() => {
    try {
      const saved = safeStorage.getItem('scanherb_synthesis_history_v1');
      if (saved) setSynthesisHistory(JSON.parse(saved));
    } catch (e) {
      console.warn('Could not read synthesis history', e);
    }
  }, []);

  useEffect(() => {
    try {
      safeStorage.setItem('scanherb_synthesis_history_v1', JSON.stringify(synthesisHistory));
    } catch (e) {
      console.warn('Could not save synthesis history', e);
    }
  }, [synthesisHistory]);

  const recipes: Recipe[] = [];

  const handleStartSynthesis = async () => {
    if (!goal || !basePlant || !vehicle || !userProfile) {
      alert('Por favor completa todos los campos.');
      return;
    }
    setIsFormulating(true);
    try {
      const fullGoal = `${category}: ${goal}`;
      const data = await synthesizeAlchemicalFormula(fullGoal, basePlant, vehicle, userProfile, i18n.language);
      setSynthesis(data);
      setSynthesisHistory((prev) => [data, ...prev]);
      setStep(5);
    } catch (e) {
      alert('No fue posible generar la sugerencia. Inténtalo de nuevo.');
    } finally {
      setIsFormulating(false);
    }
  };

  return (
    <div className="p-6 pb-32 antique-card h-full overflow-y-auto no-scrollbar parchment-texture space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-black text-[#4A5D50] tracking-tighter botanical-font uppercase">Laboratorio Botánico</h2>
        <p className="text-[11px] font-black uppercase text-gray-500 tracking-[0.25em]">Combinaciones Aromáticas e Infusiones</p>
      </div>

      <div className="flex bg-white/50 rounded-[28px] p-1 border border-[#E8E4D9]">
        <button
          onClick={() => setActiveTab('protocols')}
          className={`flex-1 py-3 rounded-[24px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'protocols' ? 'bg-[#4A5D50] text-white shadow-lg' : 'text-gray-500'}`}
        >
          Guías
        </button>
        <button
          onClick={() => setActiveTab('synthesis')}
          className={`flex-1 py-3 rounded-[24px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'synthesis' ? 'bg-[#4A5D50] text-white shadow-lg' : 'text-gray-500'}`}
        >
          Asistente IA
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-3 rounded-[24px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-[#4A5D50] text-white shadow-lg' : 'text-gray-500'}`}
        >
          Historial
        </button>
      </div>

      {activeTab === 'history' && (
        <div className="space-y-4">
          {synthesisHistory.length === 0 ? (
            <div className="text-center py-20 opacity-40">
              <Scroll size={64} className="mx-auto mb-4 text-[#7C9082]" />
              <p className="text-xs font-black uppercase tracking-widest">No hay combinaciones guardadas</p>
            </div>
          ) : (
            synthesisHistory.map((item, idx) => (
              <div
                key={idx}
                onClick={() => {
                  setSynthesis(item);
                  setStep(5);
                  setActiveTab('synthesis');
                }}
                className="bg-white p-6 rounded-[32px] border-2 border-[#E8E4D9] shadow-sm cursor-pointer text-left"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-lg font-black text-[#4A5D50] botanical-font uppercase">{item.formulaName}</h4>
                  <span className="bg-[#7C9082]/10 text-[#4A5D50] px-3 py-1 rounded-full text-[8px] font-black uppercase">{item.basePlant}</span>
                </div>
                <p className="text-[10px] text-gray-600 font-serif italic line-clamp-2">{item.scientificNote}</p>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'protocols' && (
        <div className="grid grid-cols-1 gap-8">
          {recipes.map((recipe) => (
            <div key={recipe.id} className="bg-white rounded-[40px] overflow-hidden border-2 border-[#E8E4D9] shadow-xl">
              <div className="relative h-44">
                <img src={recipe.imageUrl || undefined} alt={recipe.name} className="w-full h-full object-cover" />
                <span className="absolute top-4 left-4 bg-white/90 px-4 py-1.5 rounded-full text-[8px] font-black uppercase text-[#4A5D50] border border-[#E8E4D9]">
                  {recipe.category}
                </span>
              </div>
              <div className="p-7 space-y-5 text-left">
                <div>
                  <h4 className="font-black text-2xl uppercase tracking-tighter text-[#4A5D50] botanical-font">{recipe.name}</h4>
                  <p className="text-[10px] text-gray-600 italic font-serif mt-1">"{recipe.purpose}"</p>
                </div>
                <button
                  onClick={() => setSelectedRecipe(recipe)}
                  className="w-full py-4 bg-[#4A5D50] text-white rounded-[28px] text-[10px] font-black uppercase tracking-[0.25em] flex items-center justify-center gap-3 shadow-lg active:scale-95"
                >
                  <ClipboardList size={18} /> Ver Guía Tradicional
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'synthesis' && (
        <div className="space-y-6">
          {step === 1 && (
            <div className="space-y-5 text-center">
              <div className="w-16 h-16 bg-[#7C9082]/10 rounded-[24px] flex items-center justify-center text-[#4A5D50] mx-auto border border-[#7C9082]/20">
                <Beaker size={28} />
              </div>
              <h3 className="text-[11px] font-black uppercase text-[#4A5D50] tracking-widest">Elige una Categoría</h3>
              <div className="grid grid-cols-1 gap-3">
                {['Infusiones Suaves', 'Alta Gastronomía', 'Herbolaria Tradicional', 'Aromaterapia'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setCategory(cat);
                      setStep(2);
                    }}
                    className="bg-white p-5 rounded-[28px] border-2 border-[#E8E4D9] flex items-center justify-between hover:border-[#4A5D50] transition-all"
                  >
                    <span className="text-xs font-black uppercase text-[#4A5D50]">{cat}</span>
                    <ChevronRight size={16} className="text-gray-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h3 className="text-[10px] font-black uppercase text-[#4A5D50] tracking-widest text-center">Tema y Planta Base</h3>
              <input
                type="text"
                placeholder="Ej: Relajación, aromaterapia, infusiones..."
                className="w-full bg-white border-2 border-[#E8E4D9] rounded-[24px] py-4 px-6 text-sm font-serif italic outline-none focus:border-[#4A5D50]"
                onChange={(e) => setGoal(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                {['Lavanda', 'Menta', 'Manzanilla', 'Saúco'].map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setBasePlant(p);
                      setStep(3);
                    }}
                    className={`py-4 rounded-[24px] border-2 text-[10px] font-black uppercase tracking-widest ${basePlant === p ? 'bg-[#4A5D50] text-white border-[#4A5D50]' : 'bg-white text-gray-600 border-[#E8E4D9]'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h3 className="text-[10px] font-black uppercase text-[#4A5D50] tracking-widest text-center">Tipo de Preparación</h3>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { id: 'Infusión', label: 'Infusión en Agua Caliente', icon: Droplets },
                  { id: 'Extracto', label: 'Extracto Tradicional', icon: FlaskConical },
                  { id: 'Oleato', label: 'Maceración Aromática en Aceite', icon: Zap }
                ].map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      setVehicle(v.label);
                      setStep(4);
                    }}
                    className="bg-white p-5 rounded-[28px] border-2 border-[#E8E4D9] flex items-center gap-4 hover:border-[#4A5D50]"
                  >
                    <v.icon size={22} className="text-[#4A5D50]" />
                    <span className="text-[10px] font-black uppercase text-[#4A5D50]">{v.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="py-10 text-center space-y-8">
              <Sparkles size={48} className="text-[#D4AF37] mx-auto" />
              <h3 className="text-2xl font-black text-[#4A5D50] botanical-font uppercase">Asistente Botánico IA</h3>
              <button
                onClick={handleStartSynthesis}
                className="w-full py-5 bg-[#4A5D50] text-white rounded-[28px] font-black text-[11px] uppercase tracking-[0.25em] shadow-xl active:scale-95 flex items-center justify-center gap-3"
              >
                {isFormulating ? <Loader2 className="animate-spin" /> : <Zap size={18} />}
                {isFormulating ? 'Consultando referencias...' : 'Explorar Combinación'}
              </button>
            </div>
          )}

          {step === 5 && synthesis && (
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-[40px] border-2 border-[#E8E4D9] shadow-xl space-y-6 text-left">
                <div className="flex items-center gap-3">
                  <Mascot variant="success" size={50} />
                  <div>
                    <h4 className="text-xl font-black text-[#4A5D50] botanical-font uppercase">{synthesis.formulaName}</h4>
                    <p className="text-[9px] font-black text-[#7C9082] uppercase tracking-widest">Referencia Tradicional</p>
                  </div>
                </div>
                <div className="p-5 bg-[#7C9082]/5 rounded-[24px] border border-[#7C9082]/15">
                  <p className="text-[11px] text-gray-700 font-serif italic leading-relaxed">{synthesis.dosageInstructions}</p>
                </div>
                <button
                  onClick={() => {
                    setSynthesisHistory((prev) => [synthesis, ...prev]);
                    alert('Guía guardada en tu historial.');
                  }}
                  className="w-full py-3 bg-[#7C9082]/10 text-[#4A5D50] rounded-2xl text-[10px] font-black uppercase flex items-center justify-center gap-2"
                >
                  <Heart size={14} /> Guardar en Favoritos
                </button>
                <LegalDisclaimer variant="fixed" />
              </div>
              <button onClick={() => setStep(1)} className="w-full py-4 bg-white border-2 border-[#E8E4D9] rounded-[28px] font-black text-[10px] uppercase tracking-widest text-[#4A5D50]">
                Nueva Consulta
              </button>
            </div>
          )}
        </div>
      )}

      <LegalDisclaimer variant="fixed" />

      {selectedRecipe && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-end justify-center">
          <div className="bg-white w-full max-w-md h-[88vh] rounded-t-[48px] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-7 border-b border-gray-100 flex justify-between items-center">
              <div className="text-left">
                <h3 className="text-2xl font-black text-[#4A5D50] botanical-font uppercase leading-tight">{selectedRecipe.name}</h3>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{selectedRecipe.category}</p>
              </div>
              <button onClick={() => setSelectedRecipe(null)} className="p-3 bg-gray-50 rounded-full text-gray-600"><X size={20} /></button>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-7 space-y-6 text-left">
              <div className="space-y-3">
                <h5 className="text-[10px] font-black uppercase text-[#4A5D50] tracking-widest flex items-center gap-2">
                  <Scale size={16} /> Ingredientes de Referencia
                </h5>
                <div className="space-y-2">
                  {selectedRecipe.ingredients.map((ing, i) => (
                    <div key={i} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div>
                        <p className="text-[11px] font-black text-gray-700 uppercase">{ing.item}</p>
                        <p className="text-[10px] text-gray-500 italic">{ing.purpose}</p>
                      </div>
                      <span className="text-[10px] font-black text-[#4A5D50]">{ing.quantity} {ing.unit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-[10px] font-black uppercase text-[#4A5D50] tracking-widest">Paso a Paso</h5>
                <p className="text-xs text-gray-700 font-serif italic leading-relaxed bg-gray-50 p-5 rounded-[24px] border border-gray-100">
                  {selectedRecipe.preparation}
                </p>
              </div>

              <div className="p-5 bg-[#7C9082]/10 rounded-[24px] border border-[#7C9082]/20 space-y-2">
                <h5 className="text-[10px] font-black uppercase text-[#4A5D50] tracking-widest flex items-center gap-2">
                  <Info size={14} /> PROPORCIÓN TRADICIONAL DE REFERENCIA
                </h5>
                <p className="text-[11px] text-gray-700 font-serif italic leading-relaxed">
                  Las proporciones mostradas son referencias generales de cocina e infusión tradicional, no dosis médicas.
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

export default SmartApothecary;
