import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { HistoryItem, UserProfile, SavedFilter } from '../types';
import {
  Trash2, BadgeCheck, Eye, X, Search, BookOpen,
  SlidersHorizontal, AlertTriangle, Leaf
} from 'lucide-react';
import LegalDisclaimer from './LegalDisclaimer';
import VerifiedPlantImage from './VerifiedPlantImage';

interface LibraryProps {
  history: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onClearHistory: () => void;
  onUpdateHistory: (newHistory: HistoryItem[]) => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

const Library: React.FC<LibraryProps> = ({
  history,
  onSelectItem,
  onClearHistory,
  onUpdateHistory,
  userProfile,
  onUpdateProfile,
}) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterToxicity, setFilterToxicity] = useState<string>('Todas');
  const [filterVerified, setFilterVerified] = useState<boolean | null>(null);
  const [filterSeason, setFilterSeason] = useState<string>('Todas');

  const clearFilters = () => {
    setFilterToxicity('Todas');
    setFilterVerified(null);
    setFilterSeason('Todas');
    setSearchTerm('');
  };

  const saveCurrentFilters = () => {
    const newSavedFilter: SavedFilter = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `Codex ${new Date().toLocaleDateString()}`,
      type: 'codex',
      timestamp: Date.now(),
      filters: { filterToxicity, filterVerified, filterSeason, searchTerm },
    };
    onUpdateProfile({
      ...userProfile,
      savedFilters: [...(userProfile.savedFilters || []), newSavedFilter],
    });
  };

  const filteredHistory = history.filter((item) => {
    const commonName = item.analysis.commonName?.toLowerCase() || '';
    const scientificName = item.analysis.scientificName?.toLowerCase() || '';
    const term = searchTerm.toLowerCase();
    const matchesSearch = commonName.includes(term) || scientificName.includes(term);
    const itemToxicity = item.analysis.toxicity || 'Baja';
    const matchesToxicity = filterToxicity === 'Todas' || itemToxicity.toLowerCase().includes(filterToxicity.toLowerCase());
    const matchesVerified = filterVerified === null || item.analysis.isExpertVerified === filterVerified;
    const matchesSeason = filterSeason === 'Todas' || Boolean(item.analysis.harvestSeason?.months?.includes(filterSeason));
    return matchesSearch && matchesToxicity && matchesVerified && matchesSeason;
  });

  const deleteItem = (id: string) => {
    if (confirm('¿Deseas eliminar este registro de tu Codex?')) {
      onUpdateHistory(history.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="space-y-6 py-2">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1 text-left">
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
            Codex Botánico
          </h1>
          <p className="text-[14px] text-[#6E6E73]">
            Tus especies y referencias guardadas ({history.length})
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
              showFilters ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]' : 'bg-white text-[#1D1D1F] border-black/[0.08]'
            }`}
            aria-label="Filtros"
          >
            <SlidersHorizontal size={17} />
          </button>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="w-10 h-10 rounded-full bg-white border border-black/[0.08] text-red-600 hover:bg-red-50 flex items-center justify-center"
              aria-label="Vaciar Codex"
            >
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B]" size={18} />
        <input
          type="text"
          placeholder="Buscar en tu Codex..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="apple-input w-full pl-11 pr-4 py-3"
        />
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="apple-card p-5 space-y-4 text-left"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-[#1D1D1F]">Filtros</h3>
              <div className="flex gap-3">
                <button type="button" onClick={saveCurrentFilters} className="text-[12px] font-medium text-[#1F6F4A]">
                  Guardar
                </button>
                <button type="button" onClick={clearFilters} className="text-[12px] font-medium text-red-600">
                  Limpiar
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[12px] font-medium text-[#6E6E73]">Toxicidad</p>
              <div className="flex flex-wrap gap-2">
                {['Todas', 'Baja', 'Moderada', 'Alta', 'Extrema'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFilterToxicity(level)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium border ${
                      filterToxicity === level
                        ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                        : 'bg-white text-[#1D1D1F] border-black/[0.08]'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[12px] font-medium text-[#6E6E73]">Estado</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFilterVerified(null)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium border ${
                    filterVerified === null ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]' : 'bg-white border-black/[0.08]'
                  }`}
                >
                  Todas
                </button>
                <button
                  type="button"
                  onClick={() => setFilterVerified(true)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium border ${
                    filterVerified === true ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]' : 'bg-white border-black/[0.08]'
                  }`}
                >
                  Con referencia verificada
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty or List */}
      {filteredHistory.length === 0 ? (
        <div className="apple-card p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center mx-auto">
            <BookOpen size={30} />
          </div>
          <div className="space-y-1">
            <h3 className="text-[17px] font-semibold text-[#1D1D1F]">
              {history.length === 0 ? 'Tu Codex está vacío' : 'Sin coincidencias'}
            </h3>
            <p className="text-[14px] text-[#6E6E73]">
              {history.length === 0
                ? 'Explora o identifica una planta para guardarla en tu biblioteca personal.'
                : 'Prueba con otro término o limpia los filtros activos.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => (history.length === 0 ? navigate('/home') : clearFilters())}
            className="apple-btn-primary px-5 py-2.5 text-[14px]"
          >
            {history.length === 0 ? 'Identificar una planta' : 'Limpiar filtros'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((item) => {
            const toxLower = (item.analysis.toxicity || 'Baja').toLowerCase();
            const isHigh = toxLower.includes('alta') || toxLower.includes('extrema');
            const isLow = toxLower.includes('baja');

            return (
              <div
                key={item.id}
                className="apple-card p-3.5 flex items-center gap-3.5 hover:shadow-md transition-all"
              >
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#EAF4EE] shrink-0">
                  <VerifiedPlantImage
                    commonName={item.analysis.commonName}
                    scientificName={item.analysis.scientificName}
                    customUrl={item.imageUrl}
                    alt={item.analysis.commonName}
                    className="w-full h-full object-cover"
                    iconSize={22}
                  />
                </div>

                <div className="flex-1 min-w-0 text-left space-y-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-[15px] font-semibold text-[#1D1D1F] truncate">{item.analysis.commonName}</h4>
                    {item.analysis.isExpertVerified && (
                      <BadgeCheck size={15} className="text-[#1F6F4A] shrink-0" />
                    )}
                  </div>
                  <p className="text-[12px] italic botanical-font text-[#6E6E73] truncate">{item.analysis.scientificName}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 ${
                        isHigh ? 'bg-red-50 text-red-700' : isLow ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {isHigh && <AlertTriangle size={11} />}
                      {isHigh ? 'Tóxica' : isLow ? 'Apta' : 'Precaución'}
                    </span>
                    <span className="text-[11px] text-[#86868B]">{item.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="apple-btn-secondary px-3.5 py-2 text-[13px] flex items-center gap-1.5"
                  >
                    <Eye size={14} />
                    <span className="hidden sm:inline">Ver</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteItem(item.id);
                    }}
                    className="w-9 h-9 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                    aria-label="Eliminar"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <LegalDisclaimer variant="fixed" />
    </div>
  );
};

export default Library;
