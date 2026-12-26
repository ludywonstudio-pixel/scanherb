import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, MapPin, Camera, AlertCircle } from 'lucide-react';
import ScanHerbLogo from './ScanHerbLogo';

interface AppSecConsentProps {
  onAccept: () => void;
}

export const ONBOARDING_LEGAL_TEXT =
  'ScanHerb es una herramienta educativa, cultural y de bienestar general. La información proporcionada por la inteligencia artificial no constituye consejo médico, diagnóstico, prescripción ni tratamiento profesional. La IA puede cometer errores al identificar plantas. Nunca ingieras ni apliques una planta silvestre sin la verificación de un experto calificado y consulta siempre a un profesional de la salud ante cualquier dolencia, embarazo, alergia o consumo de medicamentos.';

const AppSecConsent: React.FC<AppSecConsentProps> = ({ onAccept }) => {
  const [accepted, setAccepted] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-md flex items-end sm:items-center justify-center p-4"
    >
      <motion.div
        initial={{ y: 24, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar p-6 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.2)] border border-black/[0.06]"
      >
        <div className="space-y-5">
          <div className="flex flex-col items-center text-center gap-1.5">
            <ScanHerbLogo variant="symbol" size={44} colorMode="light" />
            <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">ScanHerb</h2>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A67C2E]">
              Inteligencia Botánica
            </p>
          </div>

          <div className="bg-[#FFFBF0] p-4 rounded-2xl border border-amber-300/60 space-y-2 text-left">
            <div className="flex items-center gap-2 text-[#6B4E16]">
              <AlertCircle size={16} className="shrink-0" />
              <h3 className="text-[12px] font-semibold">Aviso legal obligatorio</h3>
            </div>
            <p className="text-[13px] text-[#4E3A12] leading-relaxed">
              {ONBOARDING_LEGAL_TEXT}
            </p>
          </div>

          <div className="rounded-2xl border border-black/[0.06] bg-[#F5F5F7]/70 divide-y divide-black/[0.06] text-left">
            <div className="flex gap-3 items-start p-3.5">
              <Lock className="text-[#1F6F4A] shrink-0 mt-0.5" size={17} />
              <div>
                <h4 className="text-[13px] font-semibold text-[#1D1D1F]">Preferencias locales</h4>
                <p className="text-[12px] text-[#6E6E73] leading-snug">
                  Guardamos tus preferencias e historial en tu dispositivo. No vendemos tus datos.
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-start p-3.5">
              <Camera className="text-[#1F6F4A] shrink-0 mt-0.5" size={17} />
              <div>
                <h4 className="text-[13px] font-semibold text-[#1D1D1F]">Cámara opcional</h4>
                <p className="text-[12px] text-[#6E6E73] leading-snug">
                  Solo se activa cuando decides tomar una foto para identificar una planta.
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-start p-3.5">
              <MapPin className="text-[#1F6F4A] shrink-0 mt-0.5" size={17} />
              <div>
                <h4 className="text-[13px] font-semibold text-[#1D1D1F]">Ubicación opcional</h4>
                <p className="text-[12px] text-[#6E6E73] leading-snug">
                  Si la permites, ayuda a mostrar referencias de flora común en tu región.
                </p>
              </div>
            </div>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-black/[0.08] bg-white cursor-pointer text-left hover:bg-[#F5F5F7]/60">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 w-5 h-5 accent-[#1F6F4A] shrink-0 cursor-pointer rounded"
            />
            <span className="text-[13px] font-medium text-[#1D1D1F] leading-snug">
              He leído y acepto el aviso legal y comprendo que ScanHerb tiene fines educativos, culturales y de bienestar general.
            </span>
          </label>

          <button
            type="button"
            onClick={() => accepted && onAccept()}
            disabled={!accepted}
            className={`w-full py-3.5 rounded-2xl font-semibold text-[15px] transition-all flex items-center justify-center gap-2 ${
              accepted
                ? 'apple-btn-primary cursor-pointer'
                : 'bg-black/[0.06] text-[#86868B] cursor-not-allowed'
            }`}
          >
            <ShieldCheck size={18} />
            Continuar
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default AppSecConsent;
