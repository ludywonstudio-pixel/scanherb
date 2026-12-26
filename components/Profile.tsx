import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Zap, Star, Activity, Crown, Briefcase, Globe, Info,
  ChevronRight, LogOut, Trash2, Languages, Settings,
  Heart, RotateCcw, Bookmark, BookOpen, ShieldCheck, AlertTriangle, Plus, X
} from 'lucide-react';
import { UserProfile } from '../types';
import { supabase } from '../lib/supabase';
import { safeStorage } from '../lib/safeStorage';
import ScanHerbLogo from './ScanHerbLogo';
import LegalCenterModal from './LegalCenterModal';

interface ProfileProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  historyCount: number;
  onShowPricing?: () => void;
  onShowAuth?: () => void;
  session?: any;
}

const PREFERENCE_OPTIONS = [
  { id: 'infusiones', label: 'Infusiones y Tés' },
  { id: 'aromaterapia', label: 'Aromaterapia' },
  { id: 'cocina', label: 'Cocina Botánica' },
  { id: 'botanica', label: 'Botánica Silvestre' },
  { id: 'historia', label: 'Historia Herbolaria' },
];

const LANGUAGES = [
  { code: 'es', name: 'Español' },
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'pt', name: 'Português' },
];

const Profile: React.FC<ProfileProps> = ({
  userProfile,
  onUpdateProfile,
  historyCount,
  onShowPricing,
  onShowAuth,
  session,
}) => {
  const { i18n } = useTranslation();
  const isPremium = userProfile.subscriptionStatus === 'premium';

  const [showResetModal, setShowResetModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showAmbassadorModal, setShowAmbassadorModal] = useState(false);
  const [showLegalCenter, setShowLegalCenter] = useState(false);
  const [newSensitivity, setNewSensitivity] = useState('');

  const addSensitivity = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSensitivity.trim();
    if (!clean) return;
    const current = userProfile.allergies || [];
    if (!current.includes(clean)) {
      onUpdateProfile({
        ...userProfile,
        allergies: [...current, clean],
        botanicalSensitivities: [...new Set([...(userProfile.botanicalSensitivities || []), clean])],
      });
    }
    setNewSensitivity('');
  };

  const removeSensitivity = (tag: string) => {
    onUpdateProfile({
      ...userProfile,
      allergies: (userProfile.allergies || []).filter((t) => t !== tag),
      botanicalSensitivities: (userProfile.botanicalSensitivities || []).filter((t) => t !== tag),
    });
  };

  const togglePreference = (prefId: string) => {
    const current = userProfile.interests || [];
    const updated = current.includes(prefId) ? current.filter((p) => p !== prefId) : [...current, prefId];
    onUpdateProfile({ ...userProfile, interests: updated, wellbeingGoals: updated });
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    document.cookie = `googtrans=/es/${lng}; path=/`;
    setShowLanguageModal(false);
  };

  return (
    <div className="space-y-6 py-2 text-left">
      {/* Header */}
      <div className="apple-card p-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-[#EAF4EE] flex items-center justify-center shrink-0">
          <ScanHerbLogo variant="symbol" size={40} colorMode="light" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] truncate">
              {userProfile.name || 'Explorador'}
            </h1>
            {isPremium && (
              <span className="px-2 py-0.5 rounded-full bg-[#FBF6EB] text-[#8A651F] border border-[#A67C2E]/25 text-[11px] font-semibold">
                ScanHerb Pro
              </span>
            )}
          </div>
          <p className="text-[13px] text-[#6E6E73]">
            Nivel {userProfile.level} • Explorador Botánico
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
        {[
          { icon: Zap, label: 'Karma', val: userProfile.karma, color: 'text-[#A67C2E]' },
          { icon: Star, label: 'Nivel', val: userProfile.level, color: 'text-[#A67C2E]' },
          { icon: Activity, label: 'Racha', val: userProfile.streak, color: 'text-[#1F6F4A]' },
          { icon: BookOpen, label: 'Codex', val: historyCount, color: 'text-[#1F6F4A]' },
          {
            icon: Bookmark,
            label: 'Favoritos',
            val:
              (userProfile.savedApplications?.length || 0) +
              (userProfile.savedSyntheses?.length || 0) +
              (userProfile.savedPreparations?.length || 0),
            color: 'text-[#1F6F4A]',
          },
        ].map((stat) => (
          <div key={stat.label} className="apple-card p-3.5 text-center space-y-1">
            <stat.icon size={16} className={`mx-auto ${stat.color}`} />
            <p className="text-[18px] font-semibold text-[#1D1D1F] leading-none">{stat.val}</p>
            <p className="text-[11px] text-[#6E6E73]">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ScanHerb Pro Banner */}
      <button
        type="button"
        onClick={onShowPricing}
        className="w-full apple-card p-5 bg-gradient-to-br from-[#1D1D1F] to-[#2C3630] text-white flex items-center justify-between gap-4 border-0 text-left hover:shadow-lg"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#A67C2E]/25 text-[#E9C46A] flex items-center justify-center shrink-0">
            <Crown size={22} />
          </div>
          <div>
            <h3 className="text-[16px] font-semibold">ScanHerb Pro</h3>
            <p className="text-[13px] text-white/75">
              Sin anuncios • Mensual, Anual, Familiar y Founder ($99.00)
            </p>
          </div>
        </div>
        <ChevronRight size={19} className="text-white/60 shrink-0" />
      </button>

      {/* Mis Preferencias Botánicas */}
      <div className="apple-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Heart size={16} className="text-[#1F6F4A]" />
          <h2 className="text-[15px] font-semibold text-[#1D1D1F]">Mis Preferencias Botánicas</h2>
        </div>
        <p className="text-[13px] text-[#6E6E73]">Personaliza tus temas de interés educativo y cultural.</p>
        <div className="flex flex-wrap gap-2">
          {PREFERENCE_OPTIONS.map((pref) => {
            const active = (userProfile.interests || []).includes(pref.id);
            return (
              <button
                key={pref.id}
                type="button"
                onClick={() => togglePreference(pref.id)}
                className={`px-3.5 py-2 rounded-full text-[13px] font-medium border transition-all ${
                  active
                    ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                    : 'bg-white text-[#1D1D1F] border-black/[0.08]'
                }`}
              >
                {pref.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sensibilidades botánicas (recordatorio personal) */}
      <div className="apple-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} className="text-amber-700" />
          <h2 className="text-[15px] font-semibold text-[#1D1D1F]">
            Sensibilidades botánicas (recordatorio personal)
          </h2>
        </div>
        <p className="text-[12px] text-[#6E6E73]">
          Recordatorio visual personal para resaltar coincidencias en listas de ingredientes; no sustituye evaluación médica ni alergológica.
        </p>
        <form onSubmit={addSensitivity} className="flex gap-2">
          <input
            value={newSensitivity}
            onChange={(e) => setNewSensitivity(e.target.value)}
            placeholder="Ej. Asteraceae, polen..."
            className="apple-input flex-1 px-3.5 py-2 text-[13px]"
          />
          <button
            type="submit"
            className="apple-btn-secondary px-3.5 py-2 text-[13px] flex items-center gap-1 shrink-0"
          >
            <Plus size={15} /> Agregar
          </button>
        </form>
        {(userProfile.allergies || []).length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {(userProfile.allergies || []).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[12px] font-medium"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeSensitivity(tag)}
                  className="hover:text-red-600"
                  aria-label={`Quitar ${tag}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Grouped Settings (iOS Style) */}
      <div className="apple-card overflow-hidden divide-y divide-black/[0.06]">
        <button
          type="button"
          onClick={() => setShowLegalCenter(true)}
          className="w-full px-5 py-4 flex items-center gap-3.5 hover:bg-[#F5F5F7]/70 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center shrink-0">
            <ShieldCheck size={18} />
          </div>
          <div className="flex-1">
            <p className="text-[15px] font-medium text-[#1D1D1F]">Centro Legal y Privacidad</p>
            <p className="text-[12px] text-[#6E6E73]">Descargo médico, términos, Data Safety y reembolsos</p>
          </div>
          <ChevronRight size={17} className="text-[#86868B]" />
        </button>
        <button
          type="button"
          onClick={() => setShowAmbassadorModal(true)}
          className="w-full px-5 py-4 flex items-center gap-3.5 hover:bg-[#F5F5F7]/70 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-[#FBF6EB] text-[#A67C2E] flex items-center justify-center shrink-0">
            <Briefcase size={18} />
          </div>
          <div className="flex-1">
            <p className="text-[15px] font-medium text-[#1D1D1F]">Programa de Embajadores</p>
            <p className="text-[12px] text-[#6E6E73]">Referidos y comisiones de la comunidad</p>
          </div>
          <ChevronRight size={17} className="text-[#86868B]" />
        </button>

        <button
          type="button"
          onClick={() => setShowLanguageModal(true)}
          className="w-full px-5 py-4 flex items-center gap-3.5 hover:bg-[#F5F5F7]/70 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center shrink-0">
            <Languages size={18} />
          </div>
          <div className="flex-1">
            <p className="text-[15px] font-medium text-[#1D1D1F]">Idioma</p>
            <p className="text-[12px] text-[#6E6E73]">
              {LANGUAGES.find((l) => i18n.language?.startsWith(l.code))?.name || 'Español'}
            </p>
          </div>
          <ChevronRight size={17} className="text-[#86868B]" />
        </button>

        <button
          type="button"
          onClick={() => setShowMissionModal(true)}
          className="w-full px-5 py-4 flex items-center gap-3.5 hover:bg-[#F5F5F7]/70 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-[#F5F5F7] text-[#1D1D1F] flex items-center justify-center shrink-0">
            <Globe size={18} />
          </div>
          <div className="flex-1">
            <p className="text-[15px] font-medium text-[#1D1D1F]">Sobre ScanHerb</p>
            <p className="text-[12px] text-[#6E6E73]">Nuestra misión educativa</p>
          </div>
          <ChevronRight size={17} className="text-[#86868B]" />
        </button>

        <button
          type="button"
          onClick={() => (session ? supabase.auth.signOut() : onShowAuth?.())}
          className="w-full px-5 py-4 flex items-center gap-3.5 hover:bg-[#F5F5F7]/70 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-[#F5F5F7] text-[#1D1D1F] flex items-center justify-center shrink-0">
            {session ? <LogOut size={18} /> : <Settings size={18} />}
          </div>
          <div className="flex-1">
            <p className="text-[15px] font-medium text-[#1D1D1F]">{session ? 'Cerrar sesión' : 'Sincronizar nube'}</p>
            <p className="text-[12px] text-[#6E6E73]">{session ? session.user?.email : 'Respalda tu Codex'}</p>
          </div>
          <ChevronRight size={17} className="text-[#86868B]" />
        </button>

        <button
          type="button"
          onClick={() => setShowResetModal(true)}
          className="w-full px-5 py-4 flex items-center gap-3.5 hover:bg-[#F5F5F7]/70 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-[#F5F5F7] text-[#6E6E73] flex items-center justify-center shrink-0">
            <RotateCcw size={18} />
          </div>
          <div className="flex-1">
            <p className="text-[15px] font-medium text-[#1D1D1F]">Repetir onboarding</p>
            <p className="text-[12px] text-[#6E6E73]">Revisar el aviso legal y tus preferencias</p>
          </div>
          <ChevronRight size={17} className="text-[#86868B]" />
        </button>

        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          className="w-full px-5 py-4 flex items-center gap-3.5 hover:bg-red-50/70 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <Trash2 size={18} />
          </div>
          <div className="flex-1">
            <p className="text-[15px] font-medium text-red-600">Borrar datos locales</p>
            <p className="text-[12px] text-[#6E6E73]">Restablece la app por completo</p>
          </div>
          <ChevronRight size={17} className="text-red-300" />
        </button>
      </div>

      {/* Modals */}
      <LegalCenterModal
        isOpen={showLegalCenter}
        onClose={() => setShowLegalCenter(false)}
      />
      <AnimatePresence>
        {showAmbassadorModal && (
          <div className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowAmbassadorModal(false)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl text-center"
            >
              <div className="w-14 h-14 bg-[#FBF6EB] text-[#A67C2E] rounded-2xl flex items-center justify-center mx-auto">
                <Briefcase size={26} />
              </div>
              <h3 className="text-xl font-semibold text-[#1D1D1F]">Programa de Embajadores</h3>
              <p className="text-[14px] text-[#6E6E73] leading-relaxed">
                Comparte ScanHerb con tu comunidad educativa o botánica. Este programa de referidos y comisiones opera de forma independiente a las suscripciones de Google Play Billing.
              </p>
              <p className="text-[12px] font-medium text-[#1F6F4A]">scanherb.com • Ludywon Studio</p>
              <button type="button" onClick={() => setShowAmbassadorModal(false)} className="apple-btn-primary w-full py-3">
                Cerrar
              </button>
            </motion.div>
          </div>
        )}

        {showLanguageModal && (
          <div className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowLanguageModal(false)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-xs space-y-4 shadow-2xl"
            >
              <h3 className="text-lg font-semibold text-[#1D1D1F] text-center">Elegir idioma</h3>
              <div className="space-y-1.5">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => changeLanguage(lang.code)}
                    className={`w-full py-2.5 px-4 rounded-xl text-[14px] font-medium flex items-center justify-between ${
                      i18n.language?.startsWith(lang.code)
                        ? 'bg-[#EAF4EE] text-[#1F6F4A]'
                        : 'hover:bg-[#F5F5F7] text-[#1D1D1F]'
                    }`}
                  >
                    <span>{lang.name}</span>
                    {i18n.language?.startsWith(lang.code) && <ShieldCheck size={15} />}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setShowLanguageModal(false)} className="w-full py-2 text-[13px] text-[#6E6E73]">
                Cancelar
              </button>
            </motion.div>
          </div>
        )}

        {showMissionModal && (
          <div className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowMissionModal(false)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl text-left"
            >
              <div className="flex items-center gap-2 text-[#1F6F4A]">
                <Info size={18} />
                <h3 className="text-lg font-semibold text-[#1D1D1F]">Nuestra misión</h3>
              </div>
              <p className="text-[14px] text-[#6E6E73] leading-relaxed">
                ScanHerb nació para tender un puente entre el patrimonio cultural de la botánica y la literatura académica moderna, permitiendo explorar especies con consciencia, seguridad y respeto por la naturaleza.
              </p>
              <button type="button" onClick={() => setShowMissionModal(false)} className="apple-btn-primary w-full py-3">
                Entendido
              </button>
            </motion.div>
          </div>
        )}

        {showResetModal && (
          <div className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowResetModal(false)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl text-center"
            >
              <h3 className="text-lg font-semibold text-[#1D1D1F]">¿Repetir onboarding?</h3>
              <p className="text-[14px] text-[#6E6E73]">
                Serás redirigido al inicio para actualizar tus preferencias botánicas. Tus registros guardados permanecerán intactos.
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowResetModal(false)} className="apple-btn-secondary flex-1 py-2.5">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateProfile({ ...userProfile, onboardingComplete: false, onboardingStep: 0 });
                    setShowResetModal(false);
                  }}
                  className="apple-btn-primary flex-1 py-2.5"
                >
                  Continuar
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showDeleteModal && (
          <div className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowDeleteModal(false)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl text-center"
            >
              <h3 className="text-lg font-semibold text-red-600">¿Borrar datos locales?</h3>
              <p className="text-[14px] text-[#6E6E73]">
                Esta acción eliminará tu perfil, historial y preferencias guardadas en este dispositivo.
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowDeleteModal(false)} className="apple-btn-secondary flex-1 py-2.5">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    safeStorage.clear();
                    window.location.href = '/';
                  }}
                  className="flex-1 py-2.5 rounded-2xl bg-red-600 text-white font-semibold text-[15px]"
                >
                  Borrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
