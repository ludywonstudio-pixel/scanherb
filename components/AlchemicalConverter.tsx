import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Scale, Info, Sparkles, HelpCircle, 
  Flame, Leaf, Columns, BookOpen, X, 
  CheckCircle, Coffee, Compass
} from 'lucide-react';
import { 
  detectPlantMorfology, 
  gramsToPieces, 
  piecesToGrams, 
  getHouseholdEquivalencesForPlant 
} from '../services/botanicalConverter';

interface AlchemicalConverterProps {
  scientificName?: string;
  commonName?: string;
  onValuesChange?: (grams: number, pieces: number, state: 'dry' | 'fresh') => void;
}

export const AlchemicalConverter: React.FC<AlchemicalConverterProps> = ({
  scientificName = '',
  commonName = '',
  onValuesChange
}) => {
  const [state, setState] = useState<'dry' | 'fresh'>('dry');
  const [grams, setGrams] = useState<number>(3); // Default standard dose (3g)
  const [pieces, setPieces] = useState<number>(6); // Default calculated leaf pieces
  const [showReferencesModal, setShowReferencesModal] = useState<boolean>(false);

  const morphology = detectPlantMorfology(scientificName, commonName);

  // Sync grams change
  const handleGramsChange = (newGrams: number) => {
    // Round to 1 decimal place
    const g = parseFloat(newGrams.toFixed(1));
    setGrams(g);
    const p = gramsToPieces(g, scientificName, commonName, state);
    setPieces(p);
    onValuesChange?.(g, p, state);
  };

  // Sync pieces change
  const handlePiecesChange = (newPieces: number) => {
    setPieces(newPieces);
    const g = piecesToGrams(newPieces, scientificName, commonName, state);
    setGrams(g);
    onValuesChange?.(g, newPieces, state);
  };

  // Recalculate when State (fresh/dry) changes
  useEffect(() => {
    // Keep grams as master, recalculate pieces
    const p = gramsToPieces(grams, scientificName, commonName, state);
    setPieces(p);
    onValuesChange?.(grams, p, state);
  }, [state, scientificName, commonName]);

  const equivalences = getHouseholdEquivalencesForPlant(scientificName, commonName, state);

  // Generate visual items array (capped at 40 for clean render spacing)
  const visualPiecesCount = Math.min(pieces, 40);

  return (
    <div className="bg-white rounded-[38px] border-2 border-[#E8E4D9] p-6 sm:p-8 space-y-6 shadow-md relative overflow-hidden">
      {/* Decorative Aura background */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#7C9082]/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 bg-gradient-to-br from-[#7C9082]/10 to-[#4A5D50]/5 text-[#4A5D50] rounded-2xl flex items-center justify-center shrink-0 border border-[#7C9082]/25 shadow-inner">
            <Scale size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-[11px] font-black tracking-widest text-[#7C9082] uppercase leading-none">
                Conversor Alquímico de Precisión
              </h4>
              <span className="bg-amber-100 text-amber-900 text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                Métrica RealV2
              </span>
            </div>
            <h3 className="text-lg font-black text-slate-800 uppercase botanical-font leading-tight mt-1 flex items-center gap-1.5">
              Gramos ⇄ Unidades Física
            </h3>
            {commonName ? (
              <p className="text-[10px] text-gray-500 font-serif italic">
                Afinado para: <span className="font-semibold text-emerald-850 font-sans">{commonName}</span> (<span className="text-[9px] font-sans">{scientificName}</span>)
              </p>
            ) : (
              <p className="text-[10px] text-gray-400 font-sans">
                Alinea el peso de infusión con la cantidad exacta de hojas o flores
              </p>
            )}
          </div>
        </div>

        {/* References Button */}
        <button
          onClick={() => setShowReferencesModal(true)}
          className="self-start sm:self-center bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 px-4 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-wider transition-colors active:scale-95 flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <BookOpen size={13} /> Referencias Caseras <HelpCircle size={11} className="text-amber-600" />
        </button>
      </div>

      {/* State Switch and Detected Morphology Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FAF9F5] p-4 rounded-3xl border border-[#E8E4D9]/60">
        <div className="space-y-1.5">
          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">
            Estado de Conservación de la Planta
          </span>
          <div className="grid grid-cols-2 gap-2 bg-[#EFC] p-1 rounded-2xl border border-gray-250/20">
            <button
              onClick={() => setState('dry')}
              className={`py-2 rounded-[14px] text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                state === 'dry'
                  ? 'bg-slate-800 text-white shadow-md'
                  : 'text-gray-500 hover:bg-white/50'
              }`}
            >
              🍂 Seca (Concentrada: x0.25 peso)
            </button>
            <button
              onClick={() => setState('fresh')}
              className={`py-2 rounded-[14px] text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                state === 'fresh'
                  ? 'bg-emerald-700 text-white shadow-md'
                  : 'text-gray-500 hover:bg-white/50'
              }`}
            >
              🌿 Fresca (Jardín Vivo: x1.0 peso)
            </button>
          </div>
        </div>

        <div className="p-3 bg-white/85 rounded-2xl border border-[#E8E4D9]/70 flex items-center gap-3">
          <div className="text-2xl">{morphology.icon}</div>
          <div className="space-y-0.5">
            <span className="text-[8px] font-black text-slate-405 uppercase tracking-wide block">Densidad de Tipo Morfológico</span>
            <p className="text-[11px] font-bold text-slate-800 leading-tight">{morphology.displayName}</p>
            <p className="text-[9px] text-gray-400 font-serif italic">
              Unidad peso base: {morphology.baseUnitWeightDry}g seco | {parseFloat((morphology.baseUnitWeightDry * 4).toFixed(2))}g fresco
            </p>
          </div>
        </div>
      </div>

      {/* Dual Sinks / synchronized Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* Slider 1: Grams */}
        <div className="bg-[#FAF9F5] p-5 rounded-3xl border border-[#E8E4D9]/80 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Flame size={13} className="text-[#7C9082]" /> Peso en Gramos
            </span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0.1"
                max="50"
                step="0.1"
                value={grams}
                onChange={(e) => handleGramsChange(Math.max(0.1, parseFloat(e.target.value) || 0))}
                className="w-14 bg-white border border-gray-250 text-xs font-black text-center text-[#7C9082] py-1 rounded-lg focus:outline-none"
              />
              <span className="text-xs font-black text-[#7C9082] bg-white px-2.5 py-1 rounded-lg border border-[#E8E4D9]">
                g
              </span>
            </div>
          </div>

          <div className="pt-2">
            <input
              type="range"
              min="0.5"
              max="25"
              step="0.5"
              value={grams}
              onChange={(e) => handleGramsChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#7C9082]"
            />
            <div className="flex justify-between text-[8px] font-black text-gray-400 mt-1">
              <span>0.5g (Pizca)</span>
              <span>10g</span>
              <span>20g</span>
              <span>25g (Máx individual)</span>
            </div>
          </div>
        </div>

        {/* Slider 2: Pieces (Leaves/Flowers) */}
        <div className="bg-[#FAF9F5] p-5 rounded-3xl border border-[#E8E4D9]/80 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Leaf size={13} className="text-emerald-600" /> Cantidad de Hojas / Componentes
            </span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="1"
                max="120"
                step="1"
                value={pieces}
                onChange={(e) => handlePiecesChange(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-14 bg-white border border-gray-250 text-xs font-black text-center text-emerald-600 py-1 rounded-lg focus:outline-none"
              />
              <span className="text-xs font-black text-emerald-600 bg-white px-2 py-1 rounded-lg border border-[#E8E4D9]">
                uds
              </span>
            </div>
          </div>

          <div className="pt-2">
            <input
              type="range"
              min="1"
              max="80"
              step="1"
              value={pieces}
              onChange={(e) => handlePiecesChange(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <div className="flex justify-between text-[8px] font-black text-gray-400 mt-1">
              <span>1 ud</span>
              <span>25 uds</span>
              <span>50 uds</span>
              <span>80 uds (Volumen alto)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Comparative Summary Plate */}
      <div className="p-4 bg-emerald-50/40 rounded-3xl border border-emerald-100 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[8px] font-black text-emerald-800 uppercase tracking-widest flex items-center gap-1">
            <Sparkles size={11} /> Conversión Matemática Realizada
          </span>
          <p className="text-[11px] text-gray-700 leading-tight">
            Para infusionar <span className="font-extrabold text-[#7C9082]">{grams} gramos</span> del material <span className="font-bold">{state === 'dry' ? 'seco (alacena)' : 'fresco (jardín)'}</span>, requiere:
          </p>
        </div>
        <div className="px-5 py-3.5 bg-white border border-emerald-100 rounded-2xl flex flex-col items-center justify-center shadow-sm shrink-0">
          <span className="text-lg font-black text-emerald-800 tracking-tight leading-none text-center">
            🏷️ {pieces}
          </span>
          <span className="text-[7px] font-extrabold text-gray-400 uppercase tracking-wider mt-1 block">
            {morphology.type === 'flower_buds' ? 'Flores/Capítulos' : 'Hojas Medianas'}
          </span>
        </div>
      </div>

      {/* Visual representation of leaves/flowers */}
      <div className="p-4 bg-[#FAF9F5] rounded-3xl border border-[#E8E4D9]/60">
        <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-2 text-center">
          Visualización de Equivalencia de Volumen ({pieces > 40 ? 'Limitado a 40' : `${pieces} piezas físicas`})
        </label>
        <div className="flex flex-wrap items-center justify-center gap-2 py-4 px-2 min-h-[64px] bg-white rounded-2xl border border-dashed border-[#E8E4D9]">
          <AnimatePresence>
            {Array.from({ length: visualPiecesCount }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, opacity: 0, rotate: -45 }}
                animate={{ scale: 1, opacity: 1, rotate: i * 36 % 360 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 20 }}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-sm shadow-sm border ${
                  morphology.type === 'flower_buds' 
                    ? 'bg-amber-50 text-amber-600 border-amber-200' 
                    : state === 'fresh' 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                    : 'bg-orange-50 text-orange-850 border-orange-200'
                }`}
              >
                {morphology.type === 'flower_buds' ? '🌼' : morphology.type === 'large_leaves' ? '🍁' : '🍃'}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Quick Access Presets */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider mr-2">Proporción de Referencia:</span>
        <button
          onClick={() => handleGramsChange(1.5)}
          className="px-3 py-1.5 bg-white border border-[#E8E4D9] hover:bg-gray-50 rounded-xl text-[9px] font-black text-slate-700 uppercase tracking-wider cursor-pointer"
        >
          ☕ Infusión Suave (1.5g)
        </button>
        <button
          onClick={() => handleGramsChange(3.0)}
          className="px-3 py-1.5 bg-white border border-[#E8E4D9] hover:bg-gray-50 rounded-xl text-[9px] font-black text-slate-700 uppercase tracking-wider cursor-pointer"
        >
          🍵 Infusión Estándar (3g)
        </button>
        <button
          onClick={() => handleGramsChange(6.0)}
          className="px-3 py-1.5 bg-white border border-[#E8E4D9] hover:bg-gray-50 rounded-xl text-[9px] font-black text-slate-700 uppercase tracking-wider cursor-pointer"
        >
          🔥 Maceración Referencial (6g)
        </button>
      </div>

      {/* References Modal - Household measures */}
      <AnimatePresence>
        {showReferencesModal && (
          <div className="fixed inset-0 bg-[#31352E]/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#FAF9F5] rounded-[42px] border-4 border-[#7C9082] max-w-lg w-full overflow-hidden shadow-2xl relative"
            >
              <div className="bg-[#7C9082] text-amber-50 p-6 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Coffee size={24} />
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider font-sans">Referencias Caseras de Medida</h3>
                    <p className="text-[9px] font-serif italic text-amber-100 leading-none mt-1">Cómo estimar proporciones botánicas en cocina sin balanza</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowReferencesModal(false)}
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/35 flex items-center justify-center text-white cursor-pointer transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
                {/* Intro warning info */}
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/50 flex gap-3">
                  <Compass className="text-amber-700 shrink-0 mt-0.5" size={20} />
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-black text-amber-900 uppercase">Alineación del Volumen Físico</h4>
                    <p className="text-[11px] text-gray-700 font-serif leading-relaxed italic">
                      Debido a que el volumen varía según la morfología, hemos calculado estas equivalencias específicamente para la forma de <strong className="text-[#4A5D50]">{morphology.displayName}</strong>.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Equivalences list */}
                  {[
                    { title: "Una Pizca (Pellizco pequeño con 2 dedos)", desc: equivalences.pinch, emoji: "🤏" },
                    { title: "Una Cucharadita de Té (Medida estándar café)", desc: equivalences.teaspoon, emoji: "🥄" },
                    { title: "Una Cucharada Sopera Rasa", desc: equivalences.tablespoon, emoji: "🍽️" },
                    { title: "Un Puñado de un Adulto (Mano entrecerrada)", desc: equivalences.handful, emoji: "✊" }
                  ].map((eq, i) => (
                    <div key={i} className="bg-white p-4 rounded-2xl border border-[#E8E4D9] flex items-start gap-4">
                      <div className="w-10 h-10 bg-[#FAF9F5] border border-gray-200 rounded-xl flex items-center justify-center text-xl shrink-0">
                        {eq.emoji}
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-black text-[#7C9082] uppercase tracking-wide">{eq.title}</h4>
                        <p className="text-xs text-slate-850 font-bold leading-normal">{eq.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-center">
                  <CheckCircle size={20} className="mx-auto text-emerald-700 mb-1" />
                  <p className="text-[10px] text-emerald-800 font-semibold uppercase tracking-wider">¿Por qué cambia el peso seco vs fresco?</p>
                  <p className="text-[10px] text-gray-600 font-serif italic leading-relaxed mt-1 max-w-sm mx-auto">
                    La planta fresca retiene hasta un 75% o 80% de agua en sus tejidos. Por lo tanto, se necesita aproximadamente 4 veces el peso en gramos de material fresco para igualar la concentración de principios activos de la planta seca. El conversor ajusta esta proporción automáticamente.
                  </p>
                </div>
              </div>

              <div className="bg-white/80 p-4 border-t border-gray-150 flex justify-end">
                <button
                  onClick={() => setShowReferencesModal(false)}
                  className="px-6 py-2.5 bg-[#7C9082] text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[#687C6E] active:scale-95 transition-all cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
