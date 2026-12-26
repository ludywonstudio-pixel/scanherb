import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import type { ScanHerbPlan } from '../services/paymentService';
import {
  ShieldCheck, ChevronLeft, Sparkles, Droplets,
  AlertTriangle, Globe, MapPin, ArrowRight, Camera,
  Leaf, Wind, Heart, BookOpen, UtensilsCrossed, Flower2,
  Check, Scale, ChefHat, Tag, Crown, MessageSquare
} from 'lucide-react';
import ScanHerbLogo from './ScanHerbLogo';
import SubscriptionPlansView from './SubscriptionPlansView';
import LegalCenterModal from './LegalCenterModal';
import { ONBOARDING_LEGAL_TEXT } from './AppSecConsent';
import { motion, AnimatePresence } from 'framer-motion';
import { safeStorage } from '../lib/safeStorage';

interface OnboardingProps {
  onComplete: (profile: UserProfile, selectedPlan?: ScanHerbPlan) => void;
}

const BOTANICAL_INTERESTS = [
  { id: 'infusiones', label: 'Infusiones y tés', icon: Droplets },
  { id: 'aromaterapia', label: 'Aromaterapia', icon: Wind },
  { id: 'cocina', label: 'Cocina botánica', icon: UtensilsCrossed },
  { id: 'botanica', label: 'Botánica silvestre', icon: Leaf },
  { id: 'historia', label: 'Historia herbolaria', icon: BookOpen },
  { id: 'jardineria', label: 'Jardinería', icon: Flower2 },
  { id: 'bienestar', label: 'Bienestar general', icon: Heart },
];

const PHOTO_TIPS = [
  {
    id: 'light',
    label: 'Luz natural',
    detail: 'Fotografía con luz de día sin flash para conservar los colores reales de la hoja o flor.',
  },
  {
    id: 'frame',
    label: 'Hoja o flor completa',
    detail: 'Encuadra el borde de la hoja, nervaduras o capítulos florales desde una distancia nítida.',
  },
  {
    id: 'bg',
    label: 'Fondo despejado',
    detail: 'Aísla una sola especie del fondo para reducir confusiones con plantas vecinas.',
  },
];

const SAFETY_PREVIEW = [
  {
    id: 'safe',
    label: 'Apta',
    tone: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    desc: 'Especies de baja toxicidad referencial: muestran usos culturales, referencias en PubMed/Kew y guías tradicionales.',
  },
  {
    id: 'caution',
    label: 'Precaución',
    tone: 'bg-amber-50 text-amber-800 border-amber-200',
    desc: 'Especies que requieren atención por alergias, embarazo o posibles interacciones con medicamentos.',
  },
  {
    id: 'toxic',
    label: 'Tóxica',
    tone: 'bg-red-50 text-red-700 border-red-200',
    desc: 'ScanHerb bloquea cualquier receta o preparación y muestra una tarjeta educativa preventiva.',
  },
];

const HERBI_TONES = [
  {
    id: 'scientific' as const,
    label: 'Académico',
    sample: '"En PubMed se describen flavonoides y aceites esenciales documentados en la literatura botánica pública."',
  },
  {
    id: 'ancestral' as const,
    label: 'Cultural',
    sample: '"Tradicionalmente ha formado parte de infusiones de sobremesa y usos aromáticos en diversas culturas."',
  },
  {
    id: 'empathic' as const,
    label: 'Cercano',
    sample: '"Exploremos juntos sus notas aromáticas y cómo conservarla en casa de forma segura y educativa."',
  },
];

const TOTAL_SCREENS = 6;

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [profile, setProfile] = useState<UserProfile>(() => {
    const defaultProfile: UserProfile = {
      name: '',
      gender: 'Otro',
      biologicalSex: 'Femenino',
      isPregnant: false,
      pregnancyMonths: 0,
      isLactating: false,
      age: 0,
      weight: 0,
      height: 0,
      metabolism: 'Normal',
      chronicConditions: [],
      conditions: [],
      medications: [],
      allergies: [],
      botanicalSensitivities: [],
      alchemyLevel: 'Principiante',
      wellbeingGoals: [],
      interests: [],
      karma: 0,
      level: 1,
      streak: 1,
      inventory: [],
      scheduledPreparations: [],
      savedPreparations: [],
      acceptedTerms: false,
      herbiTone: 'ancestral',
      onboardingStep: 0,
      subscriptionStatus: 'free',
    };

    try {
      const saved = safeStorage.getItem('scanherb_onboarding_draft_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return { ...defaultProfile, ...parsed, acceptedTerms: false };
        }
      }
    } catch (e) {
      console.warn('Could not read onboarding draft from safeStorage', e);
    }
    return defaultProfile;
  });

  const [step, setStep] = useState<number>(0);
  const [activePhotoTip, setActivePhotoTip] = useState<string>('light');
  const [activeSafetyPreview, setActiveSafetyPreview] = useState<string>('toxic');
  const [demoCalcMode, setDemoCalcMode] = useState<'scale' | 'pieces'>('pieces');
  const [demoPortion, setDemoPortion] = useState<'cup1' | 'teapot'>('cup1');
  const [demoPrepTab, setDemoPrepTab] = useState<'diary' | 'kitchen'>('diary');
  const [showLegalCenter, setShowLegalCenter] = useState(false);

  useEffect(() => {
    try {
      safeStorage.setItem('scanherb_onboarding_draft_v2', JSON.stringify({ ...profile, onboardingStep: step }));
    } catch (e) {
      console.warn('Could not write onboarding draft to safeStorage', e);
    }
  }, [profile, step]);

  const nextStep = () => setStep((s) => Math.min(TOTAL_SCREENS - 1, s + 1));
  const prevStep = () => setStep((s) => Math.max(0, s - 1));

  const toggleInterest = (id: string) => {
    setProfile((p) => {
      const exists = p.interests.includes(id);
      const updated = exists ? p.interests.filter((item) => item !== id) : [...p.interests, id];
      return { ...p, interests: updated, wellbeingGoals: updated };
    });
  };

  const finishOnboarding = (selectedPlan?: ScanHerbPlan) => {
    const finalProfile: UserProfile = {
      ...profile,
      acceptedTerms: true,
      legalConsentVersion: '2026.1',
      legalConsentTimestamp: Date.now(),
      onboardingComplete: true,
      onboardingStep: TOTAL_SCREENS - 1,
    };
    try {
      safeStorage.setItem('scanherb_legal_consent_v1', 'true');
      safeStorage.removeItem('scanherb_onboarding_draft_v2');
      safeStorage.removeItem('scanherb_onboarding_draft');
    } catch (e) {
      console.warn('Could not persist legal consent flag', e);
    }
    onComplete(finalProfile, selectedPlan);
  };

  const canContinue = () => {
    if (step === 0) return profile.name.trim().length > 0;
    if (step === 1) return Boolean(profile.acceptedTerms);
    return true;
  };

  const currentTip = PHOTO_TIPS.find((t) => t.id === activePhotoTip) || PHOTO_TIPS[0];
  const currentSafety = SAFETY_PREVIEW.find((s) => s.id === activeSafetyPreview) || SAFETY_PREVIEW[2];
  const currentTone = HERBI_TONES.find((t) => t.id === (profile.herbiTone || 'ancestral')) || HERBI_TONES[1];

  const renderScreen = () => {
    switch (step) {
      // PANTALLA 1: Bienvenida & Escáner interactivo
      case 0:
        return (
          <div className="space-y-5 text-left">
            <div className="text-center space-y-2">
              <div className="flex justify-center">
                <ScanHerbLogo variant="horizontal" size={38} colorMode="light" />
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A67C2E]">
                Inteligencia Botánica
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1D1D1F]">
                Explora la botánica con rigor y calma
              </h2>
              <p className="text-[13px] text-[#6E6E73] max-w-md mx-auto">
                Tu biblioteca personal empieza totalmente limpia. Identifica especies con tu cámara y consulta literatura pública real.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-[#1D1D1F] block">¿Cómo te llamas?</label>
              <input
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && canContinue() && nextStep()}
                placeholder="Escribe tu nombre para personalizar tu biblioteca"
                autoFocus
                className="apple-input w-full px-4 py-3 text-[15px]"
              />
            </div>

            {/* Interactive Photo Framing Tutorial */}
            <div className="rounded-2xl bg-[#EAF4EE]/60 border border-[#1F6F4A]/15 p-4 space-y-3">
              <div className="flex items-center gap-2 text-[#1F6F4A]">
                <Camera size={16} />
                <span className="text-[12px] font-semibold">Guía rápida del escáner (toca cada consejo)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PHOTO_TIPS.map((tip) => (
                  <button
                    key={tip.id}
                    type="button"
                    onClick={() => setActivePhotoTip(tip.id)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all ${
                      activePhotoTip === tip.id
                        ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                        : 'bg-white text-[#1D1D1F] border-black/[0.08]'
                    }`}
                  >
                    {tip.label}
                  </button>
                ))}
              </div>
              <p className="text-[12px] text-[#3A3A3C] bg-white rounded-xl p-3 border border-black/[0.06]">
                {currentTip.detail}
              </p>
            </div>
          </div>
        );

      // PANTALLA 2: Seguridad Interactiva & Aviso Legal Obligatorio
      case 1:
        return (
          <div className="space-y-4 text-left">
            <div className="text-center space-y-1">
              <div className="w-11 h-11 rounded-2xl bg-[#FFFBF0] border border-amber-300/70 flex items-center justify-center mx-auto text-amber-700">
                <AlertTriangle size={22} />
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                Seguridad primero y aviso legal
              </h2>
              <p className="text-[13px] text-[#6E6E73]">
                Prueba cómo clasificamos el riesgo referencial de cada especie.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F5F5F7] border border-black/[0.06] p-3.5 space-y-2.5">
              <div className="grid grid-cols-3 gap-1.5">
                {SAFETY_PREVIEW.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSafetyPreview(item.id)}
                    className={`py-2 px-2 rounded-xl text-[12px] font-semibold border transition-all ${
                      activeSafetyPreview === item.id
                        ? `${item.tone} shadow-sm`
                        : 'bg-white text-[#6E6E73] border-black/[0.06]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="text-[12px] text-[#3A3A3C] bg-white p-3 rounded-xl border border-black/[0.06]">
                {currentSafety.desc}
              </p>
            </div>

            <div className="bg-[#FFFBF0] p-4 rounded-2xl border border-amber-300/70 space-y-2">
              <p className="text-[12px] text-[#4E3A12] leading-relaxed">{ONBOARDING_LEGAL_TEXT}</p>
              <button
                type="button"
                onClick={() => setShowLegalCenter(true)}
                className="text-[12px] font-semibold text-[#1F6F4A] hover:underline"
              >
                Leer Centro Legal, Términos y Política de Privacidad
              </button>
            </div>

            <label className="flex items-start gap-3 p-3.5 bg-white rounded-2xl border-2 border-[#1F6F4A]/25 cursor-pointer hover:bg-[#EAF4EE]/40">
              <input
                type="checkbox"
                checked={Boolean(profile.acceptedTerms)}
                onChange={(e) => setProfile((p) => ({ ...p, acceptedTerms: e.target.checked }))}
                className="mt-0.5 w-5 h-5 accent-[#1F6F4A] shrink-0 cursor-pointer"
              />
              <span className="text-[12.5px] font-medium text-[#1D1D1F] leading-snug">
                He leído y acepto los Términos de Uso, la Política de Privacidad y el descargo de responsabilidad educativa.
              </span>
            </label>
          </div>
        );

      // PANTALLA 3: Tutorial Interactivo de Preparaciones y Calculadora sin Báscula
      case 2:
        return (
          <div className="space-y-4 text-left">
            <div className="text-center space-y-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#1F6F4A] text-[11px] font-semibold">
                <Scale size={12} /> Tutorial interactivo
              </span>
              <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                Preparaciones con o sin báscula
              </h2>
              <p className="text-[13px] text-[#6E6E73]">
                Prueba el simulador de proporciones artesanales y culinarias de referencia.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-black/[0.10] shadow-sm overflow-hidden">
              <div className="px-4 py-3 bg-[#EAF4EE] border-b border-[#1F6F4A]/15 flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[#1F6F4A]">Simulador de cocina</span>
                <div className="apple-segmented inline-flex bg-white/80">
                  <button
                    type="button"
                    onClick={() => setDemoPortion('cup1')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      demoPortion === 'cup1' ? 'bg-[#1F6F4A] text-white' : 'text-[#6E6E73]'
                    }`}
                  >
                    1 taza
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoPortion('teapot')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      demoPortion === 'teapot' ? 'bg-[#1F6F4A] text-white' : 'text-[#6E6E73]'
                    }`}
                  >
                    Tetera 1 L
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="apple-segmented grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => setDemoCalcMode('scale')}
                    className={`py-2 rounded-full text-[12px] font-semibold flex items-center justify-center gap-1.5 ${
                      demoCalcMode === 'scale' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                    }`}
                  >
                    <Scale size={13} /> Báscula (g)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoCalcMode('pieces')}
                    className={`py-2 rounded-full text-[12px] font-semibold flex items-center justify-center gap-1.5 ${
                      demoCalcMode === 'pieces' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                    }`}
                  >
                    <Leaf size={13} /> Por hojas
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F5F5F7] border border-black/[0.06] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#6E6E73]">Referencia para {demoPortion === 'cup1' ? '200 ml' : '1 L (1000 ml)'}</p>
                    <p className="text-[15px] font-semibold text-[#1D1D1F] mt-0.5">
                      {demoCalcMode === 'scale'
                        ? demoPortion === 'cup1'
                          ? '1.5 g de planta seca'
                          : '7.5 g de planta seca'
                        : demoPortion === 'cup1'
                        ? '~1 cdta (12–15 hojas/flores)'
                        : '~5 cdtas (60–75 hojas/flores)'}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#EAF4EE] text-[#1F6F4A] text-[11px] font-semibold shrink-0">
                    {demoPortion === 'cup1' ? '200 ml' : '1000 ml'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-2xl bg-[#EAF4EE] border border-[#1F6F4A]/15">
                <p className="text-[11px] font-semibold text-[#1F6F4A]">Culinaria</p>
                <p className="text-[10px] text-[#6E6E73] mt-0.5">Infusiones y cocina</p>
              </div>
              <div className="p-3 rounded-2xl bg-[#FBF6EB] border border-[#A67C2E]/20">
                <p className="text-[11px] font-semibold text-[#8A651F]">Aromática</p>
                <p className="text-[10px] text-[#6E6E73] mt-0.5">Vapor y saquitos</p>
              </div>
              <div className="p-3 rounded-2xl bg-[#FFF1EB] border border-[#C2410C]/20">
                <p className="text-[11px] font-semibold text-[#C2410C]">Uso externo</p>
                <p className="text-[10px] text-[#6E6E73] mt-0.5">Oleatos y bálsamos</p>
              </div>
            </div>
            <p className="text-[11px] text-[#86868B] text-center">
              Cada cajón usa colores distintos para que nunca confundas el método ni su categoría.
            </p>
          </div>
        );

      // PANTALLA 4: Alquimia, Etiquetas, Modo Cocina & Tus Intereses
      case 3:
        return (
          <div className="space-y-4 text-left">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                Organiza tu práctica botánica
              </h2>
              <p className="text-[13px] text-[#6E6E73]">
                Conoce el diario de maceraciones y elige tus temas favoritos.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F5F5F7] border border-black/[0.06] p-3.5 space-y-2.5">
              <div className="apple-segmented grid grid-cols-2 gap-1 bg-white/80">
                <button
                  type="button"
                  onClick={() => setDemoPrepTab('diary')}
                  className={`py-1.5 rounded-full text-[12px] font-semibold flex items-center justify-center gap-1 ${
                    demoPrepTab === 'diary' ? 'bg-[#A67C2E] text-white' : 'text-[#6E6E73]'
                  }`}
                >
                  <Tag size={13} /> Diario y etiquetas
                </button>
                <button
                  type="button"
                  onClick={() => setDemoPrepTab('kitchen')}
                  className={`py-1.5 rounded-full text-[12px] font-semibold flex items-center justify-center gap-1 ${
                    demoPrepTab === 'kitchen' ? 'bg-[#1F6F4A] text-white' : 'text-[#6E6E73]'
                  }`}
                >
                  <ChefHat size={13} /> Modo cocina
                </button>
              </div>
              <p className="text-[12px] text-[#3A3A3C] bg-white rounded-xl p-3 border border-black/[0.06]">
                {demoPrepTab === 'diary'
                  ? 'Registra revisiones de tus maceraciones, descarga etiquetas PNG para tus frascos y guarda notas personales de cata.'
                  : 'Activa pantalla manos libres con texto grande, lectura en voz alta en español y temporizador integrado con alerta sonora suave.'}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[12px] font-semibold text-[#1D1D1F]">Mis Preferencias Botánicas (opcional)</p>
              <div className="flex flex-wrap gap-2">
                {BOTANICAL_INTERESTS.map((item) => {
                  const Icon = item.icon;
                  const active = profile.interests.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleInterest(item.id)}
                      className={`px-3 py-2 rounded-full text-[12px] font-medium border flex items-center gap-1.5 transition-all ${
                        active
                          ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                          : 'bg-white text-[#1D1D1F] border-black/[0.08]'
                      }`}
                    >
                      <Icon size={13} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );

      // PANTALLA 5: Herbi, Referencias Reales & Región Opcional
      case 4:
        return (
          <div className="space-y-4 text-left">
            <div className="text-center space-y-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FBF6EB] text-[#8A651F] text-[11px] font-semibold">
                <MessageSquare size={12} /> Asistente educativo
              </span>
              <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                Elige el tono de Herbi y tu región
              </h2>
              <p className="text-[13px] text-[#6E6E73]">
                Siempre respaldado por enlaces reales a PubMed y Kew Gardens.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-black/[0.08] p-4 space-y-3">
              <div className="apple-segmented grid grid-cols-3 gap-1">
                {HERBI_TONES.map((tone) => (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => setProfile((p) => ({ ...p, herbiTone: tone.id }))}
                    className={`py-2 rounded-full text-[12px] font-semibold transition-all ${
                      (profile.herbiTone || 'ancestral') === tone.id
                        ? 'bg-[#1F6F4A] text-white shadow-sm'
                        : 'text-[#6E6E73]'
                    }`}
                  >
                    {tone.label}
                  </button>
                ))}
              </div>
              <p className="text-[12.5px] italic text-[#3A3A3C] bg-[#F5F5F7] p-3 rounded-xl">
                {currentTone.sample}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#EAF4EE]/60 border border-[#1F6F4A]/15 space-y-2.5">
              <div className="flex items-center gap-2 text-[#1F6F4A]">
                <Globe size={17} />
                <span className="text-[13px] font-semibold">Ubicación opcional para flora regional</span>
              </div>
              <p className="text-[12px] text-[#6E6E73]">
                Puedes omitir este paso. Si la activas, ayuda a contextualizar referencias de especies comunes en tu zona.
              </p>
              <button
                type="button"
                onClick={() => {
                  if ('geolocation' in navigator) {
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        setProfile((p) => ({
                          ...p,
                          locationContext: {
                            latitude: pos.coords.latitude,
                            longitude: pos.coords.longitude,
                          },
                        }));
                        nextStep();
                      },
                      () => nextStep()
                    );
                  } else {
                    nextStep();
                  }
                }}
                className="apple-btn-secondary w-full py-2.5 text-[13px] flex items-center justify-center gap-1.5 border border-black/[0.08]"
              >
                <MapPin size={15} /> Permitir ubicación opcional
              </button>
            </div>
          </div>
        );

      // PANTALLA 6 (Última pantalla): Suscripciones ScanHerb Pro
      case 5:
        return (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FBF6EB] text-[#8A651F] border border-[#A67C2E]/25 text-[11px] font-semibold">
                <Crown size={12} /> Último paso • Opcional
              </span>
              <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                Elige cómo empezar en ScanHerb
              </h2>
              <p className="text-[13px] text-[#6E6E73]">
                Desbloquea ScanHerb Pro sin anuncios o continúa gratis con tu biblioteca limpia.
              </p>
            </div>

            <SubscriptionPlansView
              onUpgrade={(plan) => finishOnboarding(plan)}
              onContinueFree={() => finishOnboarding()}
              freeButtonLabel="Continuar con la versión gratuita"
              compactHeader
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col items-center justify-center p-4 sm:p-6">
      <div
        className={`w-full ${
          step === 5 ? 'max-w-2xl' : 'max-w-lg'
        } bg-white rounded-[28px] shadow-[0_10px_44px_rgba(0,0,0,0.07)] border border-black/[0.06] overflow-hidden flex flex-col min-h-[540px] max-h-[94vh] transition-all`}
      >
        {/* Top Progress Header */}
        <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-black/[0.05] shrink-0">
          <span className="text-[12px] font-semibold text-[#6E6E73]">
            Paso {step + 1} de {TOTAL_SCREENS}
          </span>
          <div className="flex gap-1.5 items-center">
            {Array.from({ length: TOTAL_SCREENS }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i <= step ? 'bg-[#1F6F4A]' : 'bg-black/[0.08]'
                } ${i === step ? 'w-5' : 'w-1.5'}`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 sm:px-6 py-5 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Nav (hidden on screen 6 where SubscriptionPlansView renders its own CTAs + Back option) */}
        {step < TOTAL_SCREENS - 1 ? (
          <div className="px-6 py-4 border-t border-black/[0.05] bg-white flex gap-3 shrink-0">
            {step > 0 && (
              <button
                type="button"
                onClick={prevStep}
                className="w-12 h-12 rounded-2xl bg-[#F5F5F7] hover:bg-black/[0.08] text-[#1D1D1F] flex items-center justify-center shrink-0"
                aria-label="Paso anterior"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <button
              type="button"
              onClick={() => canContinue() && nextStep()}
              disabled={!canContinue()}
              className={`flex-1 h-12 rounded-2xl font-semibold text-[15px] flex items-center justify-center gap-2 transition-all ${
                canContinue()
                  ? 'apple-btn-primary cursor-pointer'
                  : 'bg-black/[0.06] text-[#86868B] cursor-not-allowed'
              }`}
            >
              <span>
                {step === 4
                  ? 'Continuar sin ubicación'
                  : step === 0
                  ? 'Empezar recorrido'
                  : 'Continuar'}
              </span>
              <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          <div className="px-6 py-3 border-t border-black/[0.05] bg-white flex items-center justify-start shrink-0">
            <button
              type="button"
              onClick={prevStep}
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F]"
            >
              <ChevronLeft size={16} /> Volver al paso anterior
            </button>
          </div>
        )}
      </div>

      <LegalCenterModal
        isOpen={showLegalCenter}
        onClose={() => setShowLegalCenter(false)}
        initialSection="disclaimer"
      />
    </div>
  );
};

export default Onboarding;
