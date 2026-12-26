import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import ScanHerbLogo from './ScanHerbLogo';
import SubscriptionPlansView from './SubscriptionPlansView';
import type { ScanHerbPlan } from '../services/paymentService';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: (plan: ScanHerbPlan) => void;
}

const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[1000] bg-black/45 backdrop-blur-md flex items-end sm:items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 24, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 24, opacity: 0, scale: 0.98 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto no-scrollbar p-5 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.22)] border border-black/[0.06] space-y-5"
        >
          <div className="flex justify-between items-start gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FBF6EB] border border-[#A67C2E]/20 flex items-center justify-center shrink-0">
                <ScanHerbLogo variant="symbol" size={30} colorMode="light" />
              </div>
              <div className="text-left">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] leading-none">
                  ScanHerb Pro
                </h2>
                <p className="text-[12px] text-[#A67C2E] font-medium mt-1">
                  Inteligencia Botánica • Sin anuncios
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-black/[0.05] text-[#6E6E73] hover:text-[#1D1D1F] flex items-center justify-center shrink-0"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          <SubscriptionPlansView
            onUpgrade={onUpgrade}
            onContinueFree={onClose}
            freeButtonLabel="Seguir explorando gratis"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PricingModal;
