import React, { useEffect, useState, useRef } from 'react';
import {
  X, ChevronLeft, ChevronRight, Volume2, VolumeX,
  Sun, Play, Pause, RotateCcw, Timer
} from 'lucide-react';
import LegalDisclaimer from '../LegalDisclaimer';

interface FocusCookingModeProps {
  title: string;
  steps: Array<{ step: number; instruction: string }>;
  initialStepIndex: number;
  timer: { active: boolean; timeLeft: number; durationSeconds: number; label: string } | null;
  onStartPauseTimer: () => void;
  onResetTimer: () => void;
  onStepChange: (index: number) => void;
  onClose: () => void;
}

const FocusCookingMode: React.FC<FocusCookingModeProps> = ({
  title,
  steps,
  initialStepIndex,
  timer,
  onStartPauseTimer,
  onResetTimer,
  onStepChange,
  onClose,
}) => {
  const [stepIdx, setStepIdx] = useState(initialStepIndex);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoRead, setAutoRead] = useState(false);
  const wakeLockRef = useRef<any>(null);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const canWakeLock = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  useEffect(() => {
    const requestWakeLock = async () => {
      if (!canWakeLock) return;
      try {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        setWakeLockActive(true);
        wakeLockRef.current.addEventListener?.('release', () => setWakeLockActive(false));
      } catch {
        setWakeLockActive(false);
      }
    };
    requestWakeLock();

    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release?.().catch(() => {});
      }
      if (canSpeak) {
        window.speechSynthesis.cancel();
      }
    };
  }, [canSpeak, canWakeLock]);

  const speakCurrent = (idx: number) => {
    if (!canSpeak) return;
    const text = steps[idx]?.instruction;
    if (!text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(`Paso ${idx + 1}. ${text}`);
    utter.lang = 'es-ES';
    utter.rate = 0.96;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const toggleSpeech = () => {
    if (!canSpeak) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      speakCurrent(stepIdx);
    }
  };

  const goToStep = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(steps.length - 1, nextIdx));
    setStepIdx(bounded);
    onStepChange(bounded);
    if (autoRead) {
      speakCurrent(bounded);
    } else if (canSpeak && isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const current = steps[stepIdx];
  const progress = steps.length > 0 ? ((stepIdx + 1) / steps.length) * 100 : 0;

  return (
    <div className="fixed inset-0 z-[600] bg-[#141716] text-white flex flex-col">
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-4 flex items-center justify-between gap-3 border-b border-white/10">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-400">
            Modo cocina • Manos libres
          </p>
          <h2 className="text-[16px] sm:text-[18px] font-semibold truncate">{title}</h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {canWakeLock && (
            <span
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                wakeLockActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-white/60'
              }`}
            >
              <Sun size={12} /> {wakeLockActive ? 'Pantalla activa' : 'Sin bloqueo'}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
            aria-label="Salir del modo cocina"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="h-1 bg-white/10 w-full">
        <div
          className="h-full bg-emerald-400 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Main Step */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 sm:px-10 py-8 max-w-3xl mx-auto w-full text-center space-y-8">
        <span className="px-4 py-1.5 rounded-full bg-white/10 text-[13px] font-semibold text-white/85">
          Paso {stepIdx + 1} de {steps.length}
        </span>

        <p className="text-[24px] sm:text-[32px] font-medium leading-snug tracking-tight">
          {current?.instruction}
        </p>

        {/* Audio controls */}
        {canSpeak && (
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <button
              type="button"
              onClick={toggleSpeech}
              className={`px-5 py-2.5 rounded-full text-[14px] font-medium flex items-center gap-2 transition-all ${
                isSpeaking ? 'bg-emerald-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              {isSpeaking ? <VolumeX size={17} /> : <Volume2 size={17} />}
              <span>{isSpeaking ? 'Detener lectura' : 'Leer paso en voz alta'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAutoRead((v) => !v)}
              className={`px-4 py-2.5 rounded-full text-[13px] font-medium border ${
                autoRead
                  ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                  : 'border-white/20 text-white/70'
              }`}
            >
              Auto-lectura: {autoRead ? 'Sí' : 'No'}
            </button>
          </div>
        )}

        {/* Timer Bar inside Focus Mode */}
        {timer && (
          <div className="w-full max-w-md p-4 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-left">
              <Timer size={20} className="text-emerald-400" />
              <div>
                <p className="text-[11px] text-white/60">{timer.label}</p>
                <p className="text-[22px] font-semibold font-mono leading-none">
                  {Math.floor(timer.timeLeft / 60)}:{String(timer.timeLeft % 60).padStart(2, '0')}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onStartPauseTimer}
                className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center"
                aria-label={timer.active ? 'Pausar temporizador' : 'Iniciar temporizador'}
              >
                {timer.active ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button
                type="button"
                onClick={onResetTimer}
                className="w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center"
                aria-label="Reiniciar temporizador"
              >
                <RotateCcw size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="px-4 sm:px-8 pb-6 pt-3 max-w-3xl mx-auto w-full space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => goToStep(stepIdx - 1)}
            className="h-14 rounded-2xl bg-white/10 text-white text-[16px] font-semibold flex items-center justify-center gap-2 disabled:opacity-25 hover:bg-white/20"
          >
            <ChevronLeft size={20} /> Anterior
          </button>
          <button
            type="button"
            disabled={stepIdx >= steps.length - 1}
            onClick={() => goToStep(stepIdx + 1)}
            className="h-14 rounded-2xl bg-[#1F6F4A] text-white text-[16px] font-semibold flex items-center justify-center gap-2 disabled:opacity-25 hover:bg-[#195a3c]"
          >
            Siguiente <ChevronRight size={20} />
          </button>
        </div>
        <div className="opacity-80">
          <LegalDisclaimer variant="compact" />
        </div>
      </div>
    </div>
  );
};

export default FocusCookingMode;
