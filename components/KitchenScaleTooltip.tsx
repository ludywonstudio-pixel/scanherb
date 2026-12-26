import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, Info, Coffee, Hand, HelpCircle, X, ChevronRight } from 'lucide-react';
import { detectPlantMorfology, getHouseholdEquivalencesForPlant } from '../services/botanicalConverter';

interface KitchenScaleTooltipProps {
  scientificName?: string;
  commonName?: string;
  state?: 'dry' | 'fresh';
}

export const KitchenScaleTooltip: React.FC<KitchenScaleTooltipProps> = ({
  scientificName = '',
  commonName = '',
  state = 'dry'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const morphology = detectPlantMorfology(scientificName, commonName);
  const equivalences = getHouseholdEquivalencesForPlant(scientificName, commonName, state as 'dry' | 'fresh');

  return (
    <div className="relative inline-block">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl border border-amber-200 text-[9px] font-black uppercase tracking-wider transition-colors active:scale-95 cursor-pointer shadow-sm"
      >
        <Scale size={12} className="text-amber-700 animate-pulse" />
        <span>¿Sin Báscula?</span>
        <HelpCircle size={10} className="opacity-70" />
      </button>

      {/* Popover Bubble */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Click-away overlay */}
            <div 
              className="fixed inset-0 z-40 cursor-default" 
              onClick={() => setIsOpen(false)} 
            />

            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="absolute right-0 sm:right-auto sm:left-0 mt-2 w-72 bg-white rounded-3xl border border-amber-200/60 p-4 shadow-xl z-50 space-y-3.5"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 bg-amber-50 rounded-lg flex items-center justify-center text-amber-700">
                    <Scale size={11} />
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-wider text-amber-900">Medidor de Emergencia</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-50"
                >
                  <X size={10} />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] text-gray-500 font-serif leading-relaxed italic">
                  Volúmenes domésticos calibrados en base a <strong className="text-emerald-850 font-sans font-black">{commonName || 'esta planta'}</strong> ({state === 'dry' ? 'Material Seco' : 'Material Fresco'}):
                </p>

                {/* Equivalences visual lines */}
                <div className="space-y-2">
                  <div className="p-2 bg-[#FAF9F5] rounded-xl border border-amber-100 flex items-center gap-2.5">
                    <span className="text-base shrink-0">🤏</span>
                    <div className="text-left">
                      <span className="text-[8px] font-black text-[#7C9082] uppercase tracking-wide block">Una Pizca básica</span>
                      <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                        {state === 'dry' ? '≈ 0.5 gramos' : '≈ 2 gramos'} de {commonName || 'hierba'}
                      </p>
                    </div>
                  </div>

                  <div className="p-2 bg-[#FAF9F5] rounded-xl border border-amber-100 flex items-center gap-2.5">
                    <Coffee size={12} className="text-amber-750 shrink-0" />
                    <div className="text-left">
                      <span className="text-[8px] font-black text-[#7C9082] uppercase tracking-wide block">Cucharadita de Té</span>
                      <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                        ≈ {state === 'dry' ? '1.5' : '6'} gramos (~{state === 'dry' ? '4' : '15'} {morphology.type === 'flower_buds' ? 'flores' : 'hojas'})
                      </p>
                    </div>
                  </div>

                  <div className="p-2 bg-[#FAF9F5] rounded-xl border border-amber-100 flex items-center gap-2.5">
                    <span className="text-base shrink-0">🥣</span>
                    <div className="text-left">
                      <span className="text-[8px] font-black text-[#7C9082] uppercase tracking-wide block">Cucharada Sopera rasa</span>
                      <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                        ≈ {state === 'dry' ? '3.5' : '15'} gramos (~{state === 'dry' ? '10' : '38'} {morphology.type === 'flower_buds' ? 'flores' : 'hojas'})
                      </p>
                    </div>
                  </div>

                  <div className="p-2 bg-[#FAF9F5] rounded-xl border border-amber-100 flex items-center gap-2.5">
                    <Hand size={12} className="text-amber-750 shrink-0" />
                    <div className="text-left">
                      <span className="text-[8px] font-black text-[#7C9082] uppercase tracking-wide block">Puñado de un Adulto</span>
                      <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                        ≈ {state === 'dry' ? '9' : '36'} gramos (~{state === 'dry' ? '24' : '90'} piezas)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50/70 p-2 rounded-xl text-[8px] text-amber-900 italic font-serif leading-normal border border-amber-150 mt-1">
                  💡 Consejo: La planta seca concentra más sabor e ingredientes activos. Siempre empiece con menos cantidad para evaluar su tolerancia individual.
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
