import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HistoryItem, UserProfile } from '../types';
import { ShieldCheck, AlertTriangle, XOctagon, Plus, Camera, Search, ScrollText, Leaf, ShieldAlert, Eye, BadgeCheck } from 'lucide-react';
import { getPlantImage } from '../lib/botanyUtils';

interface DiscoveryHistoryScreenProps {
  history: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onClearHistory: () => void;
  userProfile: UserProfile;
}

const getRelativeTime = (timestamp: number) => {
  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
  const daysDifference = Math.round((timestamp - Date.now()) / (1000 * 60 * 60 * 24));
  if (Math.abs(daysDifference) < 1) {
    const hoursDifference = Math.round((timestamp - Date.now()) / (1000 * 60 * 60));
    if (Math.abs(hoursDifference) < 1) {
      const minutesDifference = Math.round((timestamp - Date.now()) / (1000 * 60));
      return rtf.format(minutesDifference, 'minute');
    }
    return rtf.format(hoursDifference, 'hour');
  }
  return rtf.format(daysDifference, 'day');
};

const getSafetyState = (toxicity?: string) => {
  if (!toxicity) return 'precaucion';
  const t = toxicity.toLowerCase();
  if (t.includes('baja') || t.includes('ninguna')) return 'apta';
  if (t.includes('alta') || t.includes('extrema') || t.includes('tóxica')) return 'toxica';
  return 'precaucion';
};

const SafetyBadge = ({ type }: { type: 'apta' | 'precaucion' | 'toxica' }) => {
  if (type === 'apta') {
    return (
      <span className="flex items-center gap-1 bg-emerald-50 text-emerald-900 border border-emerald-200 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">
        <ShieldCheck size={12} className="text-emerald-600" /> Apta
      </span>
    );
  }
  if (type === 'precaucion') {
    return (
      <span className="flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">
        <AlertTriangle size={12} className="text-amber-600" /> Precaución
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 bg-rose-50 text-rose-900 border border-rose-200 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">
      <ShieldAlert size={12} className="text-rose-600" /> Tóxica
    </span>
  );
};

const DiscoveryHistoryScreen: React.FC<DiscoveryHistoryScreenProps> = ({ history, onSelectItem }) => {
  const [filter, setFilter] = useState<'Todos' | 'Seguras' | 'Precaución' | 'Tóxicas'>('Todos');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [evidenceFilter, setEvidenceFilter] = useState<string>('Todos');
  const [principleFilter, setPrincipleFilter] = useState<string>('');
  const [seasonFilter, setSeasonFilter] = useState<string>('Todos');
  const [sensitivityFilter, setSensitivityFilter] = useState<string>('Todos');

  const filteredHistory = history.filter(item => {
    // Basic safety filter
    if (filter === 'Todos') { /* continue */ }
    else {
      const state = getSafetyState(item.analysis.toxicity);
      if (filter === 'Seguras' && state !== 'apta') return false;
      if (filter === 'Precaución' && state !== 'precaucion') return false;
      if (filter === 'Tóxicas' && state !== 'toxica') return false;
    }

    // Advanced filters
    if (evidenceFilter !== 'Todos') {
      const hasEvidence = item.analysis.ethnobotanicalDetails?.some(d => d.levelOfEvidence === evidenceFilter) || 
                          (evidenceFilter === 'Científico' && item.analysis.scientificEvidence?.length > 0);
      if (!hasEvidence) return false;
    }

    if (principleFilter.trim() !== '') {
      const hasPrinciple = item.analysis.activePrinciples?.some(ap => 
        ap.name.toLowerCase().includes(principleFilter.toLowerCase())
      );
      if (!hasPrinciple) return false;
    }

    if (seasonFilter !== 'Todos') {
      const hasSeason = item.analysis.harvestSeason?.months?.includes(seasonFilter);
      if (!hasSeason) return false;
    }

    if (sensitivityFilter !== 'Todos') {
      const safetyFlags = item.analysis.safetyFlags || { pregnancySafe: false, lactationSafe: false, childrenSafe: false, interactionAlert: false };
      if (sensitivityFilter === 'Embarazo' && !safetyFlags.pregnancySafe) return false;
      if (sensitivityFilter === 'Lactancia' && !safetyFlags.lactationSafe) return false;
      if (sensitivityFilter === 'Niños' && !safetyFlags.childrenSafe) return false;
    }

    return true;
  });

  const emptyMessages = [
    "El bosque guarda secretos. Inicia tu primer escaneo y cultivemos conocimiento juntos.",
    "Cada planta tiene una historia. Escanea la primera y comienza tu viaje.",
    "Aún no hay descubrimientos. La naturaleza te espera."
  ];

  const valuePhrases = [
    "Tu conocimiento crece contigo.",
    `Tienes ${history.length} especies en tu Codex personal.`,
    "La botánica a tu alrededor, decodificada."
  ];
  
  const currentPhrase = valuePhrases[history.length % valuePhrases.length];

  return (
    <div className="bg-[#FDFCF5] min-h-screen text-[#2C332E] pb-32">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex justify-between items-start">
             <div className="space-y-1">
                <h1 className="text-3xl font-black botanical-font text-[#4A5D50] uppercase tracking-tighter">Historial de<br/>Descubrimientos</h1>
                <p className="text-sm font-medium text-[#7C9082] italic font-serif">"{currentPhrase}"</p>
             </div>
             <div className="flex flex-col items-end gap-1">
                <div className="bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-100 flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                   <span className="text-[14px] font-black text-emerald-800 tracking-tighter">{history.length}</span>
                </div>
                <span className="text-[8px] font-black uppercase text-gray-300 tracking-widest">Especies Codex</span>
             </div>
          </div>
        </div>

        {/* FilterBar */}
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center px-1">
             <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 pt-2 -mx-2 px-2 flex-1">
               {['Todos', 'Seguras', 'Precaución', 'Tóxicas'].map((f) => (
                 <button
                   key={f}
                   onClick={() => setFilter(f as any)}
                   className={`whitespace-nowrap px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                     filter === f 
                       ? 'bg-[#4A5D50] text-[#FDFCF5] shadow-[0_5px_15px_-5px_rgba(74,93,80,0.4)]' 
                       : 'bg-white text-[#7C9082] border-2 border-[#E8E4D9] hover:bg-[#FDFCF5]'
                   }`}
                 >
                   {f}
                 </button>
               ))}
             </div>
             <button 
               onClick={() => setShowAdvanced(!showAdvanced)}
               className={`ml-4 p-3 rounded-2xl border-2 transition-all ${showAdvanced ? 'bg-amber-400 text-white border-amber-400' : 'bg-white text-gray-400 border-gray-100'}`}
             >
                <Plus size={20} className={`transition-transform duration-300 ${showAdvanced ? 'rotate-45' : ''}`} />
             </button>
          </div>

          <AnimatePresence>
             {showAdvanced && (
               <motion.div 
                 initial={{ height: 0, opacity: 0 }}
                 animate={{ height: 'auto', opacity: 1 }}
                 exit={{ height: 0, opacity: 0 }}
                 className="overflow-hidden"
               >
                 <div className="bg-white p-6 rounded-[32px] border-2 border-[#E8E4D9] space-y-6 shadow-inner mb-4">
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <label className="text-[8px] font-black uppercase tracking-widest text-[#7C9082]">Evidencia</label>
                          <select 
                            value={evidenceFilter}
                            onChange={(e) => setEvidenceFilter(e.target.value)}
                            className="w-full bg-[#FDFCF5] border-2 border-[#E8E4D9] rounded-xl p-2 text-[10px] font-bold uppercase outline-none focus:border-[#7C9082]"
                          >
                             <option value="Todos">Cualquiera</option>
                             <option value="Científico">Científico</option>
                             <option value="Tradicional">Tradicional</option>
                             <option value="Anecdótico">Anecdótico</option>
                          </select>
                       </div>
                       <div className="space-y-2">
                          <label className="text-[8px] font-black uppercase tracking-widest text-[#7C9082]">Sensibilidad</label>
                          <select 
                            value={sensitivityFilter}
                            onChange={(e) => setSensitivityFilter(e.target.value)}
                            className="w-full bg-[#FDFCF5] border-2 border-[#E8E4D9] rounded-xl p-2 text-[10px] font-bold uppercase outline-none focus:border-[#7C9082]"
                          >
                             <option value="Todos">Cualquiera</option>
                             <option value="Embarazo">Embarazo</option>
                             <option value="Lactancia">Lactancia</option>
                             <option value="Niños">Niños</option>
                          </select>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[8px] font-black uppercase tracking-widest text-[#7C9082]">Principio Activo</label>
                       <input 
                         type="text"
                         placeholder="Ej: Flavonoides, Taninos..."
                         value={principleFilter}
                         onChange={(e) => setPrincipleFilter(e.target.value)}
                         className="w-full bg-[#FDFCF5] border-2 border-[#E8E4D9] rounded-xl p-3 text-[10px] font-bold uppercase outline-none focus:border-[#7C9082] placeholder:text-gray-300"
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[8px] font-black uppercase tracking-widest text-[#7C9082]">Época de Recolección</label>
                       <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                          {['Todos', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'].map(m => (
                            <button
                              key={m}
                              onClick={() => setSeasonFilter(m)}
                              className={`whitespace-nowrap px-3 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-widest transition-all ${seasonFilter === m ? 'bg-[#7C9082] text-white border-[#7C9082]' : 'bg-white text-gray-400 border-gray-100 hover:border-gray-300'}`}
                            >
                               {m}
                            </button>
                          ))}
                       </div>
                    </div>

                    <button 
                      onClick={() => {
                        setEvidenceFilter('Todos');
                        setPrincipleFilter('');
                        setSeasonFilter('Todos');
                        setSensitivityFilter('Todos');
                        setFilter('Todos');
                      }}
                      className="w-full py-3 text-[8px] font-black uppercase text-red-300 hover:text-red-500 transition-colors"
                    >
                       Reiniciar Filtros
                    </button>
                 </div>
               </motion.div>
             )}
          </AnimatePresence>
        </div>

        {/* HistoryList */}
        <div className="space-y-6">
          {history.length === 0 ? (
             <div className="pt-20 flex flex-col items-center justify-center text-center px-4 opacity-60">
              <Leaf size={48} className="text-[#7C9082] mb-6 opacity-50" />
              <p className="text-sm font-medium text-[#7C9082] italic font-serif">{emptyMessages[0]}</p>
             </div>
          ) : filteredHistory.length === 0 ? (
            <div className="pt-20 text-center opacity-60">
               <p className="text-sm font-medium text-[#7C9082] italic font-serif">No hay descubrimientos con este filtro.</p>
            </div>
          ) : (
            filteredHistory.map((item, index) => {
              const plantImgUrl = getPlantImage(item.analysis.commonName, item.analysis.scientificName, item.imageUrl);
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={item.id} 
                  onClick={() => onSelectItem(item)}
                  className="bg-white p-3 rounded-[24px] border border-[#E8E4D9] shadow-sm flex items-center gap-4 group active:scale-[0.98] transition-all cursor-pointer hover:shadow-md h-28"
                >
                  <div className="w-20 h-20 shrink-0 bg-gray-50 rounded-2xl overflow-hidden relative border border-brand-gold/5 shadow-inner">
                    <img 
                      src={plantImgUrl} 
                      alt={item.analysis.commonName} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="flex flex-col justify-center flex-1 min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black uppercase text-[#4A5D50] tracking-tight botanical-font leading-none truncate">{item.analysis.commonName || 'Desconocida'}</h3>
                      {item.analysis.isExpertVerified && (
                        <span className="text-amber-500 shrink-0">
                          <BadgeCheck size={14} fill="rgba(245, 158, 11, 0.1)"/>
                        </span>
                      )}
                    </div>
                    <p className="text-[9px] text-[#7C9082] italic font-serif mt-0.5 truncate uppercase tracking-wider">{item.analysis.scientificName || 'Botanicus Incognitus'}</p>
                    <div className="mt-2.5 flex items-center justify-between">
                       <SafetyBadge type={getSafetyState(item.analysis.toxicity)} />
                       <div className="flex items-center gap-1.5 text-[8px] font-bold text-gray-300 uppercase tracking-tighter">
                         <ScrollText size={10} />
                         {getRelativeTime(item.timestamp)}
                       </div>
                    </div>
                  </div>
                  <div className="pr-2 opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                     <Eye size={16} className="text-[#4A5D50]" />
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default DiscoveryHistoryScreen;
