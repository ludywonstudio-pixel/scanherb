import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Search, Sparkles, AlertCircle, ChevronRight, Info,
  BookOpen, ShieldCheck, Microscope, Thermometer, Bookmark,
  Save, History, X, AlertTriangle, Check, MapPin, Leaf
} from 'lucide-react';
import { searchPlantsBySymptom } from '../services/aiService';
import { PlantAnalysis, UserProfile, SavedFilter } from '../types';
import LegalDisclaimer from './LegalDisclaimer';
import VerifiedPlantImage from './VerifiedPlantImage';

interface SymptomFinderProps {
  onSelectPlant: (plant: PlantAnalysis) => void;
  onSaveBatch?: (plants: PlantAnalysis[]) => void;
  location?: string;
  profile?: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
}

const TOPIC_CHIPS = ['Relajación', 'Confort digestivo', 'Aromaterapia', 'Infusiones'];

const SymptomFinder: React.FC<SymptomFinderProps> = ({
  onSelectPlant,
  onSaveBatch,
  location,
  profile,
  onUpdateProfile,
}) => {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlantAnalysis[]>([]);
  const [selectedResults, setSelectedResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSearch = async (e?: React.FormEvent, overridingQuery?: string) => {
    if (e) e.preventDefault();
    const activeQuery = overridingQuery !== undefined ? overridingQuery : query;
    if (!activeQuery.trim()) return;

    setLoading(true);
    setSearched(true);
    setShowTutorial(false);
    setSelectedResults([]);
    if (overridingQuery !== undefined) setQuery(overridingQuery);
    try {
      const data = await searchPlantsBySymptom(activeQuery, location, profile || undefined, i18n.language);
      setResults(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const saveCurrentSearch = (nameOverride?: string) => {
    if (!query.trim() || !profile || !onUpdateProfile) return;
    const filterName = nameOverride?.trim() || query.trim();
    const newSavedFilter: SavedFilter = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: filterName,
      type: 'symptom',
      timestamp: Date.now(),
      filters: { query },
    };
    onUpdateProfile({
      ...profile,
      savedFilters: [...(profile.savedFilters || []), newSavedFilter],
    });
    setIsSaving(false);
    setSaveName('');
  };

  const batchSavePlants = () => {
    if (selectedResults.length === 0) return;
    const toSave = results.filter((p) => selectedResults.includes(p.scientificName));
    if (onSaveBatch) {
      onSaveBatch(toSave);
    }
    setSelectedResults([]);
  };

  const toggleResultSelection = (scientificName: string) => {
    setSelectedResults((prev) =>
      prev.includes(scientificName) ? prev.filter((n) => n !== scientificName) : [...prev, scientificName]
    );
  };

  const deleteSavedSearch = (id: string) => {
    if (!profile || !onUpdateProfile) return;
    onUpdateProfile({
      ...profile,
      savedFilters: (profile.savedFilters || []).filter((f) => f.id !== id),
    });
  };

  const tutorialSteps = [
    { title: t('symptom.steps.step1_title'), desc: t('symptom.steps.step1_desc'), icon: Sparkles },
    { title: t('symptom.steps.step2_title'), desc: t('symptom.steps.step2_desc'), icon: Info },
    { title: t('symptom.steps.step3_title'), desc: t('symptom.steps.step3_desc'), icon: Microscope },
    { title: t('symptom.steps.step4_title'), desc: t('symptom.steps.step4_desc'), icon: MapPin },
    { title: t('symptom.steps.step5_title'), desc: t('symptom.steps.step5_desc'), icon: ShieldCheck },
    { title: t('symptom.steps.step6_title'), desc: t('symptom.steps.step6_desc'), icon: Thermometer },
    { title: t('symptom.steps.step7_title'), desc: t('symptom.steps.step7_desc'), icon: BookOpen },
  ];

  const savedSymptomFilters = (profile?.savedFilters || []).filter((f) => f.type === 'symptom');

  return (
    <div className="space-y-6 py-2">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
            {t('symptom.title', 'Explorador Botánico por Propósito')}
          </h1>
          <p className="text-[14px] text-[#6E6E73]">
            {t('symptom.subtitle', 'Patrimonio Botánico y Usos Tradicionales')}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSavedFilters(!showSavedFilters)}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
              showSavedFilters ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]' : 'bg-white text-[#1D1D1F] border-black/[0.08]'
            }`}
            aria-label="Referencias guardadas"
          >
            <Bookmark size={17} />
          </button>
          <button
            type="button"
            onClick={() => setShowTutorial(!showTutorial)}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
              showTutorial ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]' : 'bg-white text-[#1D1D1F] border-black/[0.08]'
            }`}
            aria-label="Guía del explorador"
          >
            <Info size={17} />
          </button>
        </div>
      </div>

      {/* Saved searches */}
      <AnimatePresence>
        {showSavedFilters && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="apple-card p-5 space-y-3"
          >
            <h3 className="text-[13px] font-semibold text-[#1D1D1F] flex items-center gap-2">
              <History size={16} className="text-[#1F6F4A]" /> {t('symptom.saved_searches', 'Referencias guardadas')}
            </h3>
            {savedSymptomFilters.length > 0 ? (
              <div className="divide-y divide-black/[0.06]">
                {savedSymptomFilters.map((sf) => (
                  <div key={sf.id} className="py-2.5 flex justify-between items-center gap-3">
                    <div className="text-left min-w-0">
                      <p className="text-[14px] font-medium text-[#1D1D1F] truncate">{sf.name}</p>
                      <p className="text-[12px] text-[#6E6E73] truncate">"{sf.filters.query}"</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          handleSearch(undefined, sf.filters.query);
                          setShowSavedFilters(false);
                        }}
                        className="px-3 py-1 rounded-full bg-[#EAF4EE] text-[#1F6F4A] text-[12px] font-semibold"
                      >
                        Aplicar
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedSearch(sf.id)}
                        className="p-1 text-[#86868B] hover:text-red-600"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[#6E6E73]">{t('symptom.no_saved', 'Aún no has guardado referencias.')}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible Guide */}
      <AnimatePresence>
        {showTutorial && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="apple-card p-5 space-y-4"
          >
            <h3 className="text-[15px] font-semibold text-[#1D1D1F]">{t('symptom.tutorial_title')}</h3>
            <div className="space-y-3">
              {tutorialSteps.map((step, i) => (
                <div key={i} className="flex gap-3 items-start text-left">
                  <div className="w-8 h-8 rounded-xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center shrink-0">
                    <step.icon size={16} />
                  </div>
                  <div>
                    <h4 className="text-[13px] font-semibold text-[#1D1D1F]">{i + 1}. {step.title}</h4>
                    <p className="text-[12px] text-[#6E6E73] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B]" size={18} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('symptom.placeholder', '¿Qué tema de bienestar o cocina quieres explorar?')}
              className="apple-input w-full pl-11 pr-4 py-3"
            />
          </div>
          <div className="flex gap-2">
            {query.trim() && profile && (
              <button
                type="button"
                onClick={() => setIsSaving(!isSaving)}
                className="apple-btn-secondary px-4 py-3 flex items-center gap-1.5"
              >
                <Save size={16} />
                <span className="hidden sm:inline">{isSaving ? 'Cancelar' : 'Guardar'}</span>
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="apple-btn-primary px-6 py-3 flex items-center justify-center gap-1.5 disabled:opacity-40 flex-1 sm:flex-initial"
            >
              <span>{loading ? 'Buscando...' : 'Explorar'}</span>
              {!loading && <ChevronRight size={16} />}
            </button>
          </div>
        </div>

        {/* Topic Chips */}
        <div className="flex flex-wrap gap-2">
          {TOPIC_CHIPS.map((chip) => {
            const active = query.toLowerCase() === chip.toLowerCase();
            return (
              <button
                key={chip}
                type="button"
                onClick={() => handleSearch(undefined, chip)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium border transition-all ${
                  active
                    ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                    : 'bg-white text-[#1D1D1F] border-black/[0.08] hover:border-[#1F6F4A]/40'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {isSaving && (
          <div className="apple-card p-4 flex gap-2">
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder={`Nombre (ej. ${query})`}
              className="apple-input flex-1 px-3.5 py-2 text-[14px]"
            />
            <button
              type="button"
              onClick={() => saveCurrentSearch(saveName)}
              className="apple-btn-primary px-4 py-2 text-[13px]"
            >
              Guardar
            </button>
          </div>
        )}
      </form>

      {/* Results */}
      {loading ? (
        <div className="apple-card p-10 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#1F6F4A] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[14px] text-[#6E6E73]">{t('symptom.loader', 'Consultando literatura botánica...')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {searched && results.length > 0 && (
            <div className="apple-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#EAF4EE]/60 border-[#1F6F4A]/15">
              <p className="text-[13px] text-[#1D1D1F] text-left">
                {t('symptom.analysis_ready', { query })}
              </p>
              <button
                type="button"
                onClick={batchSavePlants}
                disabled={selectedResults.length === 0}
                className="apple-btn-primary px-4 py-2 text-[13px] disabled:opacity-40 shrink-0"
              >
                Guardar en Favoritos ({selectedResults.length})
              </button>
            </div>
          )}

          <div className="space-y-3">
            {results.map((plant) => {
              const isSelected = selectedResults.includes(plant.scientificName);
              const toxLower = (plant.toxicity || 'Baja').toLowerCase();
              const isLow = toxLower.includes('baja');
              const isHigh = toxLower.includes('alta') || toxLower.includes('extrema');

              return (
                <div
                  key={plant.scientificName}
                  className={`apple-card p-4 flex items-center gap-3.5 transition-all ${
                    isSelected ? 'border-[#1F6F4A] ring-2 ring-[#1F6F4A]/15' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleResultSelection(plant.scientificName)}
                    className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-[#1F6F4A] border-[#1F6F4A] text-white' : 'border-black/20 bg-white'
                    }`}
                    aria-label={`Seleccionar ${plant.commonName}`}
                  >
                    {isSelected && <Check size={13} strokeWidth={3} />}
                  </button>

                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#EAF4EE] shrink-0">
                    <VerifiedPlantImage
                      commonName={plant.commonName}
                      scientificName={plant.scientificName}
                      alt={plant.commonName}
                      className="w-full h-full object-cover"
                      iconSize={22}
                    />
                  </div>

                  <div className="flex-1 min-w-0 text-left space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-[15px] font-semibold text-[#1D1D1F] truncate">{plant.commonName}</h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 ${
                          isHigh
                            ? 'bg-red-50 text-red-700'
                            : isLow
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {isHigh && <AlertTriangle size={11} />}
                        {isHigh ? 'Tóxica' : isLow ? 'Apta' : 'Precaución'}
                      </span>
                    </div>
                    <p className="text-[12px] italic botanical-font text-[#6E6E73] truncate">{plant.scientificName}</p>
                    <p className="text-[13px] text-[#6E6E73] line-clamp-2">{plant.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPlant(plant)}
                    className="apple-btn-secondary px-3.5 py-2 text-[13px] shrink-0 flex items-center gap-1"
                  >
                    <span className="hidden sm:inline">Ver perfil</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              );
            })}
          </div>

          {searched && results.length === 0 && !loading && (
            <div className="apple-card p-12 text-center space-y-2">
              <AlertCircle size={32} className="mx-auto text-[#86868B]" />
              <p className="text-[14px] text-[#6E6E73]">{t('symptom.empty_forest', 'No se encontraron registros.')}</p>
            </div>
          )}

          <LegalDisclaimer variant="fixed" />
        </div>
      )}
    </div>
  );
};

export default SymptomFinder;
