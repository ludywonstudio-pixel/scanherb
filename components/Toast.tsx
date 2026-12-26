import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toasts: ToastMessage[];
  removeToast: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[1200] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-md pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            layout
            className="pointer-events-auto"
          >
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-black/[0.08] text-[#1D1D1F]">
              {toast.type === 'success' && <CheckCircle2 size={18} className="text-[#1F6F4A] shrink-0" />}
              {toast.type === 'error' && <XCircle size={18} className="text-red-600 shrink-0" />}
              {toast.type === 'info' && <Info size={18} className="text-[#1F6F4A] shrink-0" />}
              <p className="text-[13px] font-medium leading-snug flex-1 text-left">{toast.message}</p>
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    removeToast(toast.id);
                  }}
                  className="px-3 py-1 rounded-full bg-[#EAF4EE] text-[#1F6F4A] text-[12px] font-semibold hover:bg-[#DDECE3] shrink-0"
                >
                  {toast.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="p-1 text-[#86868B] hover:text-[#1D1D1F] shrink-0"
                aria-label="Cerrar notificación"
              >
                <X size={15} />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default Toast;
