import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, ArrowRight, X, ShieldCheck } from 'lucide-react';
import VerifiedPlantImage from './VerifiedPlantImage';

interface Candidate {
  scientificName: string;
  commonName: string;
  description: string;
  family?: string;
  score?: number;
  imageUrl?: string;
}

interface PlantCandidateSelectorProps {
  candidates: Candidate[];
  onSelect: (scientificName: string) => void;
  onClose: () => void;
}

const PlantCandidateSelector: React.FC<PlantCandidateSelectorProps> = ({ candidates, onSelect, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-lg bg-[#F5F5F7] rounded-[32px] overflow-hidden shadow-2xl border border-black/[0.08] flex flex-col max-h-[85vh]"
      >
        <div className="p-6 sm:p-8 relative bg-white border-b border-black/[0.06]">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 w-9 h-9 bg-[#F5F5F7] rounded-full text-[#6E6E73] hover:text-[#1D1D1F] flex items-center justify-center transition-colors"
            aria-label="Cerrar selector"
          >
            <X size={18} />
          </button>

          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 bg-[#EAF4EE] rounded-2xl flex items-center justify-center text-[#1F6F4A]">
              <Leaf size={26} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">Múltiples coincidencias</h3>
              <p className="text-[12px] text-[#6E6E73] mt-1 max-w-sm">
                Varias especies comparten rasgos similares. Selecciona la que mejor coincida visualmente con tu planta:
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3 overflow-y-auto" style={{ maxHeight: 'calc(85vh - 230px)' }}>
          {candidates.map((candidate, idx) => {
            const pct = typeof candidate.score === 'number' && candidate.score > 0
              ? Math.round(candidate.score * 100)
              : null;

            return (
              <motion.button
                key={candidate.scientificName}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                onClick={() => onSelect(candidate.scientificName)}
                className="w-full text-left bg-white p-4 rounded-2xl border border-black/[0.07] hover:border-[#1F6F4A]/50 hover:shadow-sm transition-all group flex items-center gap-3.5"
              >
                <div className="shrink-0 w-16 h-16 bg-[#EAF4EE] rounded-xl overflow-hidden border border-black/[0.06]">
                  {candidate.imageUrl ? (
                    <img
                      src={candidate.imageUrl}
                      alt={candidate.commonName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <VerifiedPlantImage
                      commonName={candidate.commonName}
                      scientificName={candidate.scientificName}
                      alt={candidate.commonName}
                      className="w-full h-full object-cover"
                      iconSize={20}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-[15px] font-semibold text-[#1D1D1F] truncate">{candidate.commonName}</h4>
                    {pct !== null && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF4EE] text-[#1F6F4A] text-[11px] font-semibold shrink-0">
                        <ShieldCheck size={11} />
                        {pct}% Pl@ntNet
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] italic botanical-font text-[#6E6E73] truncate">
                    {candidate.scientificName}
                    {candidate.family ? ` · ${candidate.family}` : ''}
                  </p>
                  {candidate.description && (
                    <p className="text-[12px] text-[#86868B] leading-snug line-clamp-2 pt-0.5">
                      {candidate.description}
                    </p>
                  )}
                </div>
                <div className="self-center w-8 h-8 rounded-full bg-[#F5F5F7] text-[#1F6F4A] group-hover:bg-[#1F6F4A] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <ArrowRight size={16} />
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="bg-white border-t border-black/[0.06] px-6 py-3.5 text-center">
          <p className="text-[11px] text-[#6E6E73]">
            Selecciona la especie que mejor coincida visualmente. Nunca ingieras una planta silvestre sin verificación profesional.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PlantCandidateSelector;
