import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, ArrowRight, X } from 'lucide-react';
import VerifiedPlantImage from './VerifiedPlantImage';

interface Candidate {
  scientificName: string;
  commonName: string;
  description: string;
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
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#4A5D50]/80 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-lg bg-[#FDFCF5] rounded-[48px] overflow-hidden shadow-2xl border-4 border-white flex flex-col max-h-[85vh]"
      >
        <div className="p-8 pt-10 relative">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full text-gray-400 hover:bg-gray-200 transition-colors"
          >
            <X size={20} />
          </button>
          
          <div className="flex flex-col items-center text-center space-y-4 mb-8">
            <div className="w-16 h-16 bg-[#7C9082] rounded-[24px] flex items-center justify-center text-white shadow-lg rotate-3">
              <Leaf size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-[#4A5D50] uppercase tracking-tighter leading-tight">Múltiples Especies</h3>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#7C9082] mt-1">El Codex ha detectado ambigüedad</p>
            </div>
            <p className="text-xs text-gray-500 font-medium px-4">Detectamos varias especies con este nombre. Por favor, selecciona el espécimen exacto que deseas analizar:</p>
          </div>

          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar pb-6" style={{ maxHeight: 'calc(85vh - 250px)' }}>
            {candidates.map((candidate, idx) => (
              <motion.button
                key={candidate.scientificName}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => onSelect(candidate.scientificName)}
                className="w-full text-left bg-white p-6 rounded-[32px] border-2 border-[#E8E4D9] hover:border-[#7C9082] transition-all group flex items-start gap-4"
              >
                <div className="shrink-0 w-14 h-14 bg-[#EAF4EE] rounded-2xl overflow-hidden border border-black/[0.06]">
                  <VerifiedPlantImage
                    commonName={candidate.commonName}
                    scientificName={candidate.scientificName}
                    alt={candidate.commonName}
                    className="w-full h-full object-cover"
                    iconSize={20}
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <h4 className="text-[14px] font-black text-[#4A5D50] uppercase leading-none">{candidate.commonName}</h4>
                  <p className="text-[10px] italic font-serif text-[#7C9082]">{candidate.scientificName}</p>
                  <p className="text-[10px] text-gray-400 font-medium leading-relaxed mt-2 line-clamp-2">{candidate.description}</p>
                </div>
                <div className="self-center p-2 rounded-full bg-[#FDFCF5] text-[#7C9082] group-hover:bg-amber-400 group-hover:text-white transition-colors">
                  <ArrowRight size={18} />
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        <div className="bg-[#7C9082]/10 p-6 flex items-center justify-center">
          <p className="text-[9px] font-black uppercase tracking-widest text-[#7C9082]">Selecciona con criterio alquímico</p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PlantCandidateSelector;
