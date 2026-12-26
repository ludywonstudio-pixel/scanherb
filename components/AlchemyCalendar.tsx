import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, X, CheckCircle2, Clock, Droplets, FlaskConical,
  Trash2, Calendar, Beaker, Moon, Tag, Check
} from 'lucide-react';
import { UserProfile, ScheduledPreparation } from '../types';
import LegalDisclaimer from './LegalDisclaimer';
import JarLabelModal, { JarLabelData } from './preparations/JarLabelModal';

interface AlchemyCalendarProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onAddKarma: (amount: number) => void;
}

const AlchemyCalendar: React.FC<AlchemyCalendarProps> = ({
  userProfile,
  onUpdateProfile,
  onAddKarma,
}) => {
  const [view, setView] = useState<'active' | 'completed'>('active');
  const [showNewModal, setShowNewModal] = useState(false);
  const [labelPrep, setLabelPrep] = useState<JarLabelData | null>(null);
  const [localToast, setLocalToast] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newPlant, setNewPlant] = useState('');
  const [newDays, setNewDays] = useState(14);
  const [newMedium, setNewMedium] = useState('');
  const [newRatio, setNewRatio] = useState('1:5');
  const [newCategoryTag, setNewCategoryTag] = useState<'Culinaria' | 'Aromática' | 'Solo uso externo'>('Aromática');
  const [newNote, setNewNote] = useState('');

  const allPreps = userProfile.scheduledPreparations || [];
  const activePreps = allPreps.filter((p) => p.status !== 'completed' && p.status !== 'archived');
  const completedPreps = allPreps.filter((p) => p.status === 'completed');

  const notify = (msg: string) => {
    setLocalToast(msg);
    setTimeout(() => setLocalToast(null), 3000);
  };

  const getMoonPhase = () => {
    const phases = ['Luna nueva', 'Cuarto creciente', 'Luna llena', 'Cuarto menguante'];
    return phases[Math.floor((Date.now() / (1000 * 60 * 60 * 24 * 7.4)) % 4)];
  };

  const handleCreatePrep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPlant.trim()) return;
    const start = Date.now();
    const prep: ScheduledPreparation = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      title: newTitle.trim(),
      plantName: newPlant.trim(),
      startDate: start,
      endDate: start + newDays * 24 * 60 * 60 * 1000,
      durationDays: newDays,
      category: newCategoryTag === 'Solo uso externo' ? 'oil' : 'aqueous',
      categoryTag: newCategoryTag,
      medium: newMedium.trim() || 'Aceite vegetal',
      artisanalRatio: newRatio,
      macerationMethod: 'cold',
      notes: newNote.trim(),
      status: 'macerating',
      checkIns: [],
      ingredients: [newPlant.trim(), newMedium.trim()].filter(Boolean),
      currentPhaseProgress: 0,
    };
    onUpdateProfile({
      ...userProfile,
      scheduledPreparations: [prep, ...allPreps],
    });
    onAddKarma(15);
    setNewTitle('');
    setNewNote('');
    setShowNewModal(false);
    setView('active');
    notify(`"${prep.title}" guardada en tu diario`);
  };

  const handleCheckIn = (id: string) => {
    const updated = allPreps.map((p) =>
      p.id === id
        ? {
            ...p,
            currentPhaseProgress: Math.min(100, (p.currentPhaseProgress || 0) + 15),
            checkIns: [...(p.checkIns || []), { timestamp: Date.now(), note: 'Revisión registrada', hasShaken: true }],
          }
        : p
    );
    onUpdateProfile({ ...userProfile, scheduledPreparations: updated });
    onAddKarma(10);
    notify('Revisión registrada (+15%)');
  };

  const handleComplete = (id: string) => {
    const updated = allPreps.map((p) =>
      p.id === id ? { ...p, status: 'completed' as const, currentPhaseProgress: 100 } : p
    );
    onUpdateProfile({ ...userProfile, scheduledPreparations: updated });
    onAddKarma(50);
    notify('Preparación marcada como completada');
  };

  const handleDelete = (id: string) => {
    onUpdateProfile({ ...userProfile, scheduledPreparations: allPreps.filter((p) => p.id !== id) });
    notify('Preparación eliminada del diario');
  };

  const displayed = view === 'active' ? activePreps : completedPreps;

  return (
    <div className="space-y-6 py-2">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1 text-left">
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
            Alquimia
          </h1>
          <p className="text-[14px] text-[#6E6E73] flex items-center gap-1.5">
            <Moon size={14} className="text-[#A67C2E]" />
            <span>Diario de maceraciones • {getMoonPhase()}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="apple-btn-primary px-4 py-2.5 text-[13px] flex items-center gap-1.5 shrink-0"
        >
          <Plus size={16} />
          <span>Nueva</span>
        </button>
      </div>

      {/* Segmented Control */}
      <div className="apple-segmented inline-flex w-full sm:w-auto">
        <button
          type="button"
          onClick={() => setView('active')}
          className={`flex-1 sm:flex-initial px-5 py-2 rounded-full text-[13px] font-medium ${
            view === 'active' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
          }`}
        >
          En curso ({activePreps.length})
        </button>
        <button
          type="button"
          onClick={() => setView('completed')}
          className={`flex-1 sm:flex-initial px-5 py-2 rounded-full text-[13px] font-medium ${
            view === 'completed' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
          }`}
        >
          Completadas ({completedPreps.length})
        </button>
      </div>

      {/* List */}
      {displayed.length === 0 ? (
        <div className="apple-card p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center mx-auto">
            <Beaker size={28} />
          </div>
          <div className="space-y-1">
            <h3 className="text-[17px] font-semibold text-[#1D1D1F]">
              {view === 'active' ? 'Sin preparaciones en curso' : 'Aún no hay completadas'}
            </h3>
            <p className="text-[14px] text-[#6E6E73]">
              Crea una nota para llevar el seguimiento de tus oleatos o infusiones tradicionales.
            </p>
          </div>
          {view === 'active' && (
            <button type="button" onClick={() => setShowNewModal(true)} className="apple-btn-primary px-5 py-2.5 text-[14px]">
              Crear preparación
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((prep) => {
            const daysLeft = Math.max(0, Math.ceil((prep.endDate - Date.now()) / (1000 * 60 * 60 * 24)));
            return (
              <div key={prep.id} className="apple-card p-5 space-y-4 text-left">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center shrink-0">
                      {prep.category === 'oil' ? <Droplets size={20} /> : <FlaskConical size={20} />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-[16px] font-semibold text-[#1D1D1F] truncate">{prep.title}</h4>
                        {prep.categoryTag && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              prep.categoryTag === 'Solo uso externo'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : prep.categoryTag === 'Aromática'
                                ? 'bg-[#FBF6EB] text-[#8B651E] border-[#A67C2E]/30'
                                : 'bg-[#EAF4EE] text-[#1F6F4A] border-[#1F6F4A]/20'
                            }`}
                          >
                            {prep.categoryTag}
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#6E6E73]">
                        {prep.plantName}
                        {prep.artisanalRatio ? ` • ${prep.artisanalRatio}` : ''}
                        {prep.dryGrams && prep.liquidMl ? ` (${prep.dryGrams} g / ${prep.liquidMl} ml)` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setLabelPrep({
                          title: prep.title,
                          plantCommonName: prep.plantName,
                          plantScientificName: prep.scientificName,
                          categoryTag: prep.categoryTag || 'Aromática',
                          startDate: prep.startDate,
                          endDate: prep.endDate,
                          medium: prep.medium || 'Medio tradicional',
                          artisanalRatio: prep.artisanalRatio || 'Artesanal',
                          dryGrams: prep.dryGrams,
                          liquidMl: prep.liquidMl,
                          macerationMethod: prep.macerationMethod || 'cold',
                          notes: prep.notes,
                        })
                      }
                      className="p-2 text-[#1F6F4A] hover:bg-[#EAF4EE] rounded-xl"
                      aria-label="Ver etiqueta"
                      title="Ver etiqueta para frasco"
                    >
                      <Tag size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(prep.id)}
                      className="p-2 text-[#86868B] hover:text-red-600 rounded-xl"
                      aria-label="Eliminar preparación"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[12px] text-[#6E6E73]">
                    <span className="flex items-center gap-1">
                      <Clock size={13} /> {prep.status === 'completed' ? 'Finalizada' : `${daysLeft} días restantes`}
                    </span>
                    <span className="font-semibold text-[#1F6F4A]">{prep.currentPhaseProgress || 0}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F5F5F7] overflow-hidden">
                    <div
                      className="h-full bg-[#1F6F4A] rounded-full transition-all"
                      style={{ width: `${prep.currentPhaseProgress || 0}%` }}
                    />
                  </div>
                </div>

                {prep.notes && <p className="text-[13px] text-[#6E6E73]">{prep.notes}</p>}

                {prep.status !== 'completed' && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCheckIn(prep.id)}
                      className="apple-btn-secondary flex-1 py-2.5 text-[13px] flex items-center justify-center gap-1.5"
                    >
                      <Calendar size={14} /> Registrar revisión
                    </button>
                    <button
                      type="button"
                      onClick={() => handleComplete(prep.id)}
                      className="apple-btn-primary flex-1 py-2.5 text-[13px] flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 size={14} /> Completar
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <LegalDisclaimer variant="fixed" />

      {/* Confirmation Toast */}
      <AnimatePresence>
        {localToast && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 z-[450] px-4 py-2.5 rounded-full bg-[#1D1D1F] text-white text-[13px] font-medium shadow-xl flex items-center gap-2"
          >
            <Check size={15} className="text-emerald-400" />
            <span>{localToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Jar Label Modal */}
      <AnimatePresence>
        {labelPrep && (
          <JarLabelModal
            data={labelPrep}
            alreadyInDiary
            onClose={() => setLabelPrep(null)}
          />
        )}
      </AnimatePresence>

      {/* New Preparation Modal */}
      <AnimatePresence>
        {showNewModal && (
          <div className="fixed inset-0 z-[400] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4" onClick={() => setShowNewModal(false)}>
            <motion.form
              initial={{ y: 24, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleCreatePrep}
              className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl text-left max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-[#1D1D1F]">Nueva preparación</h3>
                <button type="button" onClick={() => setShowNewModal(false)} className="p-1 text-[#86868B]">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-[12px] font-medium text-[#6E6E73] block mb-1">Nombre</label>
                  <input
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ej. Oleato aromático de lavanda"
                    className="apple-input w-full px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-[#6E6E73] block mb-1">Planta</label>
                  <input
                    required
                    value={newPlant}
                    onChange={(e) => setNewPlant(e.target.value)}
                    placeholder="Ej. Lavanda"
                    className="apple-input w-full px-3.5 py-2.5"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['Culinaria', 'Aromática', 'Solo uso externo'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewCategoryTag(cat)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-all ${
                        newCategoryTag === cat
                          ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                          : 'bg-[#F5F5F7] text-[#1D1D1F] border-transparent'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[12px] font-medium text-[#6E6E73] block mb-1">Medio</label>
                    <input
                      value={newMedium}
                      onChange={(e) => setNewMedium(e.target.value)}
                      placeholder="Ej. Aceite de oliva"
                      className="apple-input w-full px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-[#6E6E73] block mb-1">Proporción</label>
                    <select
                      value={newRatio}
                      onChange={(e) => setNewRatio(e.target.value)}
                      className="apple-input w-full px-3 py-2 text-[13px]"
                    >
                      <option value="1:2">1:2</option>
                      <option value="1:5">1:5</option>
                      <option value="1:10">1:10</option>
                    </select>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[12px] mb-1">
                    <span className="font-medium text-[#6E6E73]">Duración referencial</span>
                    <span className="font-semibold text-[#1F6F4A]">{newDays} días</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={60}
                    value={newDays}
                    onChange={(e) => setNewDays(parseInt(e.target.value))}
                    className="w-full accent-[#1F6F4A]"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-[#6E6E73] block mb-1">Notas opcionales</label>
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Lugar de almacenamiento, observaciones..."
                    className="apple-input w-full px-3.5 py-2.5 h-20 resize-none"
                  />
                </div>
              </div>
              <button type="submit" className="apple-btn-primary w-full py-3">
                Guardar en diario
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AlchemyCalendar;
