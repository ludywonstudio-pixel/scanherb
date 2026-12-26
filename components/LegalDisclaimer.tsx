import React, { useState } from 'react';
import { AlertCircle, ShieldAlert, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';

interface LegalDisclaimerProps {
  variant?: 'compact' | 'full' | 'fixed';
  className?: string;
}

export const FIXED_LEGAL_NOTE =
  'Nota: Esta información y preparación tienen fines puramente educativos, culturales y de bienestar general; no constituyen consejo médico, diagnóstico ni tratamiento profesional.';

const LegalDisclaimer: React.FC<LegalDisclaimerProps> = ({ variant = 'fixed', className = '' }) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  if (variant === 'compact') {
    return (
      <div className={`flex items-start gap-2.5 px-3.5 py-3 bg-[#FFFBF0] rounded-2xl border border-amber-300/60 text-left ${className}`}>
        <AlertCircle size={15} className="text-amber-700 shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#6B4E16] leading-snug">
          {t('common.medical_disclaimer_short', FIXED_LEGAL_NOTE)}
        </p>
      </div>
    );
  }

  if (variant === 'fixed') {
    return (
      <div className={`flex items-start gap-3 p-4 bg-[#FFFBF0] rounded-2xl border border-amber-300/60 text-left ${className}`}>
        <ShieldAlert size={18} className="text-amber-700 shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#6B4E16] leading-relaxed">
          {t('common.medical_disclaimer_text', FIXED_LEGAL_NOTE)}
        </p>
      </div>
    );
  }

  return (
    <div className={`apple-card p-4 transition-all duration-200 ${className}`}>
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-[#6B4E16] focus:outline-none"
      >
        <div className="flex items-center gap-2.5">
          <ShieldAlert size={17} className="text-amber-700" />
          <h4 className="text-[13px] font-semibold tracking-tight">
            {t('common.medical_disclaimer_title', 'Descargo de responsabilidad')}
          </h4>
        </div>
        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="space-y-2.5 pt-3 text-left border-t border-black/[0.06] mt-3">
              <p className="text-[13px] text-[#6E6E73] leading-relaxed">
                {t('common.medical_disclaimer_text', FIXED_LEGAL_NOTE)}
              </p>
              <p className="text-[13px] text-[#1D1D1F] font-medium leading-relaxed">
                {t('common.medical_disclaimer_warning', 'Nunca ingieras ni apliques una planta silvestre sin la verificación de un experto calificado. La identificación por IA puede cometer errores.')}
              </p>
              <p className="text-[12px] text-[#6E6E73]">
                {t('common.medical_disclaimer_source', 'Consulta siempre a un profesional de la salud ante cualquier dolencia, embarazo, alergia o consumo de medicamentos.')}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LegalDisclaimer;
