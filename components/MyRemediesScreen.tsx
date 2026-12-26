import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProfile, HistoryItem, AlchemicalSynthesis, Ingredient, AlternativeApplication, SavedPreparationNote } from '../types';
import {
  ChevronRight, Sparkles, X, Leaf, Bookmark,
  Trash2, Check, Clock, ArrowRight, Sprout, Star
} from 'lucide-react';
import LegalDisclaimer from './LegalDisclaimer';
import VerifiedPlantImage from './VerifiedPlantImage';

interface MyRemediesScreenProps {
  userProfile?: UserProfile;
  history?: HistoryItem[];
  onUpdateProfile?: (profile: UserProfile) => void;
}

const MyRemediesScreen: React.FC<MyRemediesScreenProps> = ({
  userProfile,
  history = [],
  onUpdateProfile,
}) => {
  const navigate = useNavigate();
  const [selectedSynthesis, setSelectedSynthesis] = useState<(AlchemicalSynthesis & { id: string; timestamp: number; ingredients: Ingredient[] }) | null>(null);
  const [selectedFormula, setSelectedFormula] = useState<AlternativeApplication | null>(null);
  const [selectedSavedPrep, setSelectedSavedPrep] = useState<SavedPreparationNote | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const savedPlants = history.slice(0, 6);
  const activePreps = (userProfile?.scheduledPreparations || []).filter((p) => p.status !== 'completed' && p.status !== 'archived');
  const formulas = userProfile?.savedApplications || [];
  const syntheses = userProfile?.savedSyntheses || [];
  const savedPreparations = userProfile?.savedPreparations || [];

  const triggerFeedback = (text: string) => {
    setFeedbackMessage(text);
    setTimeout(() => setFeedbackMessage(null), 3000);
  };

  const handleRemoveFormula = (title: string) => {
    if (!userProfile || !onUpdateProfile) return;
    onUpdateProfile({
      ...userProfile,
      savedApplications: (userProfile.savedApplications || []).filter((sa: any) => sa.title !== title),
    });
    triggerFeedback('Guía eliminada de tus favoritos.');
  };

  const handleRemoveSynthesis = (id: string) => {
    if (!userProfile || !onUpdateProfile) return;
    onUpdateProfile({
      ...userProfile,
      savedSyntheses: (userProfile.savedSyntheses || []).filter((s) => s.id !== id),
    });
    setSelectedSynthesis(null);
    triggerFeedback('Combinación eliminada de tus favoritos.');
  };

  const handleRemoveSavedPrep = (id: string) => {
    if (!userProfile || !onUpdateProfile) return;
    onUpdateProfile({
      ...userProfile,
      savedPreparations: (userProfile.savedPreparations || []).filter((p) => p.id !== id),
    });
    setSelectedSavedPrep(null);
    triggerFeedback('Receta eliminada de tus favoritos.');
  };

  return (
    <div className="space-y-6 py-2 text-left">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
          Mis Favoritos
        </h1>
        <p className="text-[14px] text-[#6E6E73]">
          Tus plantas y guías guardadas • Tu biblioteca botánica, siempre contigo.
        </p>
      </div>

      {/* Asistente Botánico IA Card */}
      <button
        type="button"
        onClick={() => navigate('/synthesizer')}
        className="w-full apple-card p-5 bg-gradient-to-br from-[#1F6F4A] to-[#165337] text-white flex items-center justify-between gap-4 hover:shadow-lg transition-all text-left border-0"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Sparkles size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[16px] font-semibold">Asistente Botánico IA</h3>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-semibold">Pro</span>
            </div>
            <p className="text-[13px] text-white/85 mt-0.5">
              Explora combinaciones aromáticas e infusiones tradicionales.
            </p>
          </div>
        </div>
        <ChevronRight size={20} className="text-white/75 shrink-0" />
      </button>

      {/* Active Preparations */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-semibold text-[#1D1D1F]">Preparaciones activas</h2>
          <button type="button" onClick={() => navigate('/calendar')} className="text-[13px] font-medium text-[#1F6F4A]">
            Ver diario
          </button>
        </div>
        {activePreps.length > 0 ? (
          <div className="space-y-2.5">
            {activePreps.slice(0, 3).map((prep) => (
              <button
                key={prep.id}
                type="button"
                onClick={() => navigate('/calendar')}
                className="w-full apple-card p-4 flex items-center justify-between gap-3 text-left hover:border-[#1F6F4A]/30"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center shrink-0">
                    <Clock size={18} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-semibold text-[#1D1D1F] truncate">{prep.title}</h4>
                    <p className="text-[12px] text-[#6E6E73] truncate">{prep.plantName} • {prep.currentPhaseProgress || 0}%</p>
                  </div>
                </div>
                <ChevronRight size={17} className="text-[#86868B] shrink-0" />
              </button>
            ))}
          </div>
        ) : (
          <div className="apple-card p-5 flex items-center justify-between gap-3">
            <p className="text-[13px] text-[#6E6E73]">No tienes preparaciones en curso.</p>
            <button type="button" onClick={() => navigate('/calendar')} className="apple-btn-secondary px-3.5 py-2 text-[12px] shrink-0">
              Ir a Alquimia
            </button>
          </div>
        )}
      </div>

      {/* Saved Individual Recipes & Tasting Notes */}
      {savedPreparations.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-[17px] font-semibold text-[#1D1D1F]">Preparaciones y notas de cata</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedPreparations.map((prep) => (
              <button
                key={prep.id}
                type="button"
                onClick={() => setSelectedSavedPrep(prep)}
                className="apple-card p-4 text-left hover:border-[#1F6F4A]/40 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-[14px] font-semibold text-[#1D1D1F] truncate">{prep.title}</h4>
                    <p className="text-[12px] text-[#6E6E73] truncate">
                      {prep.plantCommonName} • {prep.method}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {Array.from({ length: prep.rating }).map((_, idx) => (
                      <Star key={idx} size={11} className="text-[#A67C2E] fill-[#A67C2E]" />
                    ))}
                  </div>
                </div>
                {prep.tastingNote && (
                  <p className="text-[12px] italic text-[#6E6E73] line-clamp-2">"{prep.tastingNote}"</p>
                )}
                <p className="text-[11px] text-[#1F6F4A] font-medium">
                  {prep.usageScope || 'Referencia tradicional'}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Saved AI Combinations */}
      {syntheses.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-[17px] font-semibold text-[#1D1D1F]">Combinaciones guardadas</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {syntheses.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSynthesis(s)}
                className="apple-card p-4 text-left hover:border-[#1F6F4A]/40 space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FBF6EB] text-[#A67C2E] flex items-center justify-center shrink-0">
                    <Sparkles size={16} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[14px] font-semibold text-[#1D1D1F] truncate">{s.formulaName}</h4>
                    <p className="text-[12px] text-[#6E6E73] truncate">{s.basePlant}</p>
                  </div>
                </div>
                <p className="text-[12px] text-[#1F6F4A] font-medium">Preparación: Infusión tradicional</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Saved Guides */}
      <div className="space-y-3">
        <h2 className="text-[17px] font-semibold text-[#1D1D1F]">Guías guardadas</h2>
        {formulas.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {formulas.map((f, i) => (
              <div key={f.title + i} className="apple-card p-4 space-y-3 flex flex-col">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center shrink-0">
                    <Leaf size={18} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-semibold text-[#1D1D1F] leading-snug line-clamp-2">{f.title}</h4>
                    <p className="text-[12px] text-[#6E6E73] mt-0.5">{f.category || 'Asociada a: Relajación y bienestar general'}</p>
                    <p className="text-[11px] text-[#1F6F4A] font-medium mt-1">Preparación: Infusión tradicional</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFormula(f)}
                  className="apple-btn-secondary w-full py-2 text-[13px] mt-auto"
                >
                  Ver preparación
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="apple-card p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F5F5F7] text-[#86868B] flex items-center justify-center mx-auto">
              <Bookmark size={22} />
            </div>
            <div className="space-y-1">
              <h4 className="text-[15px] font-semibold text-[#1D1D1F]">Aún no has guardado guías</h4>
              <p className="text-[13px] text-[#6E6E73]">
                Explora plantas por propósito o usa el Asistente Botánico IA para crear tu biblioteca.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="apple-btn-primary px-5 py-2.5 text-[13px] inline-flex items-center gap-1.5"
            >
              <span>Explorar plantas</span>
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Recent Discoveries */}
      {savedPlants.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[#1D1D1F]">Guardadas recientemente</h2>
            <button type="button" onClick={() => navigate('/library')} className="text-[13px] font-medium text-[#1F6F4A]">
              Ver Codex
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {savedPlants.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate('/library')}
                className="apple-card p-3 text-left space-y-2 hover:border-[#1F6F4A]/30"
              >
                <div className="h-24 rounded-xl bg-[#EAF4EE] overflow-hidden">
                  <VerifiedPlantImage
                    commonName={item.analysis.commonName}
                    scientificName={item.analysis.scientificName}
                    customUrl={item.imageUrl}
                    alt={item.analysis.commonName}
                    className="w-full h-full object-cover"
                    iconSize={24}
                  />
                </div>
                <p className="text-[13px] font-semibold text-[#1D1D1F] truncate">{item.analysis.commonName}</p>
                <p className="text-[11px] italic botanical-font text-[#6E6E73] truncate">{item.analysis.scientificName}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <LegalDisclaimer variant="fixed" />

      {/* Saved Preparation Note Modal */}
      <AnimatePresence>
        {selectedSavedPrep && (
          <div className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedSavedPrep(null)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-md max-h-[88vh] overflow-y-auto no-scrollbar space-y-4 shadow-2xl text-left"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="text-xl font-semibold text-[#1D1D1F]">{selectedSavedPrep.title}</h3>
                  <p className="text-[12px] text-[#1F6F4A] font-medium">
                    {selectedSavedPrep.plantCommonName} • {selectedSavedPrep.method}
                  </p>
                </div>
                <button type="button" onClick={() => setSelectedSavedPrep(null)} className="p-1.5 text-[#86868B]"><X size={18} /></button>
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={16}
                    className={idx < selectedSavedPrep.rating ? 'text-[#A67C2E] fill-[#A67C2E]' : 'text-[#D2D2D7]'}
                  />
                ))}
              </div>
              {selectedSavedPrep.tastingNote && (
                <div className="p-3.5 rounded-2xl bg-[#FBF6EB] text-[13px] text-[#4E3A12] italic">
                  "{selectedSavedPrep.tastingNote}"
                </div>
              )}
              <div className="space-y-1.5">
                <p className="text-[12px] font-semibold text-[#6E6E73]">Ingredientes guardados</p>
                <ul className="space-y-1 text-[13px] text-[#1D1D1F]">
                  {selectedSavedPrep.ingredients.map((ing, i) => (
                    <li key={i}>• {ing}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1.5">
                <p className="text-[12px] font-semibold text-[#6E6E73]">Paso a paso</p>
                <ol className="space-y-1.5 text-[13px] text-[#6E6E73] list-decimal list-inside">
                  {selectedSavedPrep.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
              <LegalDisclaimer variant="fixed" />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleRemoveSavedPrep(selectedSavedPrep.id)}
                  className="px-4 py-3 rounded-2xl bg-red-50 text-red-600 text-[13px] font-semibold flex items-center gap-1.5"
                >
                  <Trash2 size={15} /> Eliminar
                </button>
                <button type="button" onClick={() => setSelectedSavedPrep(null)} className="apple-btn-primary flex-1 py-3">
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Synthesis Detail Modal */}
      <AnimatePresence>
        {selectedSynthesis && (
          <div className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedSynthesis(null)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-md max-h-[88vh] overflow-y-auto no-scrollbar space-y-4 shadow-2xl text-left"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="text-xl font-semibold text-[#1D1D1F]">{selectedSynthesis.formulaName}</h3>
                  <p className="text-[13px] text-[#6E6E73]">{selectedSynthesis.basePlant}</p>
                </div>
                <button type="button" onClick={() => setSelectedSynthesis(null)} className="p-1.5 text-[#86868B]"><X size={18} /></button>
              </div>
              <div className="p-4 rounded-2xl bg-[#F5F5F7] space-y-1.5">
                <p className="text-[12px] font-semibold text-[#1D1D1F]">Guía de preparación</p>
                <p className="text-[13px] text-[#6E6E73] whitespace-pre-wrap leading-relaxed">{selectedSynthesis.dosageInstructions}</p>
              </div>
              <LegalDisclaimer variant="fixed" />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleRemoveSynthesis(selectedSynthesis.id)}
                  className="px-4 py-3 rounded-2xl bg-red-50 text-red-600 text-[13px] font-semibold flex items-center gap-1.5"
                >
                  <Trash2 size={15} /> Eliminar
                </button>
                <button type="button" onClick={() => setSelectedSynthesis(null)} className="apple-btn-primary flex-1 py-3">
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Formula Detail Modal */}
      <AnimatePresence>
        {selectedFormula && (
          <div className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedFormula(null)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-md max-h-[88vh] overflow-y-auto no-scrollbar space-y-4 shadow-2xl text-left"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="text-xl font-semibold text-[#1D1D1F]">{selectedFormula.title}</h3>
                  <p className="text-[12px] text-[#1F6F4A] font-medium">Preparación: Infusión tradicional</p>
                </div>
                <button type="button" onClick={() => setSelectedFormula(null)} className="p-1.5 text-[#86868B]"><X size={18} /></button>
              </div>
              <p className="text-[14px] text-[#6E6E73] leading-relaxed">{selectedFormula.description}</p>
              <LegalDisclaimer variant="fixed" />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleRemoveFormula(selectedFormula.title);
                    setSelectedFormula(null);
                  }}
                  className="px-4 py-3 rounded-2xl bg-red-50 text-red-600 text-[13px] font-semibold flex items-center gap-1.5"
                >
                  <Trash2 size={15} /> Eliminar
                </button>
                <button type="button" onClick={() => setSelectedFormula(null)} className="apple-btn-primary flex-1 py-3">
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Feedback pill */}
      <AnimatePresence>
        {feedbackMessage && (
          <motion.div
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[600] px-4 py-2.5 rounded-full bg-[#1D1D1F] text-white text-[13px] font-medium shadow-xl flex items-center gap-2"
          >
            <Check size={15} className="text-emerald-400" />
            {feedbackMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyRemediesScreen;
