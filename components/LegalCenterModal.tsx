import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ShieldAlert, Scale, Lock, CreditCard } from 'lucide-react';
import { ONBOARDING_LEGAL_TEXT } from './AppSecConsent';

interface LegalCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSection?: 'disclaimer' | 'terms' | 'privacy' | 'billing';
}

const SECTIONS = [
  { id: 'disclaimer', label: 'Descargo', icon: ShieldAlert },
  { id: 'terms', label: 'Términos', icon: Scale },
  { id: 'privacy', label: 'Privacidad', icon: Lock },
  { id: 'billing', label: 'Pagos', icon: CreditCard },
] as const;

const LegalCenterModal: React.FC<LegalCenterModalProps> = ({
  isOpen,
  onClose,
  initialSection = 'disclaimer',
}) => {
  const [section, setSection] = useState<'disclaimer' | 'terms' | 'privacy' | 'billing'>(initialSection);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1100] bg-black/45 backdrop-blur-md flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl border border-black/[0.06] overflow-hidden text-left"
      >
        <div className="px-6 py-4 border-b border-black/[0.06] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[18px] font-semibold text-[#1D1D1F]">Centro Legal y Privacidad</h2>
            <p className="text-[12px] text-[#6E6E73]">ScanHerb • Ludywon Studio (scanherb.com) • v2026.1</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/[0.05] text-[#6E6E73] hover:text-[#1D1D1F] flex items-center justify-center"
            aria-label="Cerrar centro legal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 pt-3 pb-2 border-b border-black/[0.05] flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            const active = section === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSection(s.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  active ? 'bg-[#1F6F4A] text-white' : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                <Icon size={13} />
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="p-6 overflow-y-auto no-scrollbar space-y-4 text-[13px] text-[#3A3A3C] leading-relaxed">
          {section === 'disclaimer' && (
            <>
              <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-amber-300/70 text-[#4E3A12]">
                <p className="font-semibold text-[#6B4E16] mb-1">Descargo Médico y Botánico Obligatorio</p>
                <p>{ONBOARDING_LEGAL_TEXT}</p>
              </div>
              <div className="space-y-2">
                <h3 className="text-[14px] font-semibold text-[#1D1D1F]">Limitación de responsabilidad</h3>
                <ul className="space-y-2 list-disc list-inside text-[#6E6E73]">
                  <li>La identificación por cámara o texto es probabilística y puede confundir especies tóxicas con comestibles.</li>
                  <li>Las proporciones de cocina, infusión o maceración son referencias culturales e históricas generales, nunca dosis médicas.</li>
                  <li>No se recomienda la automedicación ni preparaciones caseras para embarazo, lactancia, bebés, niños pequeños o uso ocular sin supervisión médica profesional.</li>
                  <li>El uso de la información y la recolección o manipulación de cualquier planta se realiza exclusivamente bajo responsabilidad del usuario.</li>
                </ul>
              </div>
            </>
          )}

          {section === 'terms' && (
            <div className="space-y-3">
              <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Términos de Uso y Edad Mínima</h3>
              <p className="text-[#6E6E73]">
                ScanHerb está destinada a personas mayores de 18 años o menores bajo supervisión directa de un padre, madre o tutor legal. Al utilizar la aplicación aceptas estos términos y el descargo médico y botánico.
              </p>
              <h4 className="text-[14px] font-semibold text-[#1D1D1F]">Servicio ofrecido "tal cual"</h4>
              <p className="text-[#6E6E73]">
                Ludywon Studio no asume responsabilidad por daños directos o indirectos derivados de una identificación errónea, alergia individual, interacción con medicamentos o uso indebido de plantas silvestres o cultivadas.
              </p>
              <h4 className="text-[14px] font-semibold text-[#1D1D1F]">Propiedad intelectual</h4>
              <p className="text-[#6E6E73]">
                La marca ScanHerb, su diseño, interfaz y textos originales pertenecen a Ludywon Studio (scanherb.com). Las fotografías verificadas de plantas provienen de Wikimedia Commons bajo licencias comerciales libres (CC0, Dominio Público, CC BY o CC BY-SA) con atribución visible.
              </p>
            </div>
          )}

          {section === 'privacy' && (
            <div className="space-y-3">
              <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Política de Privacidad y Data Safety</h3>
              <p className="text-[#6E6E73]">
                Cumplimos con el principio de minimización de datos para Google Play Data Safety:
              </p>
              <ul className="space-y-2 list-disc list-inside text-[#6E6E73]">
                <li><strong className="text-[#1D1D1F]">Almacenamiento local:</strong> tu perfil, preferencias, notas de cata y diario de Alquimia se almacenan en tu dispositivo.</li>
                <li><strong className="text-[#1D1D1F]">Cámara y galería opcionales:</strong> solo se activan cuando decides subir o tomar una foto de una planta.</li>
                <li><strong className="text-[#1D1D1F]">Ubicación opcional:</strong> puedes omitirla en todo momento; si la activas, solo orienta referencias regionales.</li>
                <li><strong className="text-[#1D1D1F]">No venta de datos:</strong> no vendemos ni comercializamos tus datos personales ni preferencias botánicas.</li>
                <li><strong className="text-[#1D1D1F]">Eliminación total:</strong> puedes borrar todos tus datos locales de forma irreversible desde <em>Perfil → Borrar datos locales</em>.</li>
              </ul>
            </div>
          )}

          {section === 'billing' && (
            <div className="space-y-3">
              <h3 className="text-[15px] font-semibold text-[#1D1D1F]">Suscripciones, Renovación y Reembolsos</h3>
              <p className="text-[#6E6E73]">
                Todas las compras de ScanHerb Pro se procesan exclusivamente mediante <strong className="text-[#1D1D1F]">Google Play Billing</strong> a través de RevenueCat. ScanHerb nunca solicita ni almacena números de tarjeta, fechas de vencimiento ni códigos CVV dentro de la aplicación.
              </p>
              <ul className="space-y-2 list-disc list-inside text-[#6E6E73]">
                <li><strong className="text-[#1D1D1F]">Planes con renovación automática:</strong> Mensual ($4.99 USD/mes), Anual ($39.99 USD/año) y Familiar ($59.99 USD/año). Se renuevan automáticamente salvo cancelación previa en Google Play.</li>
                <li><strong className="text-[#1D1D1F]">Plan Founder ($99.00 USD):</strong> pago único sin renovaciones recurrentes. Otorga acceso a ScanHerb Pro sujeto a los Términos de Uso y a la vigencia operativa activa del servicio.</li>
                <li><strong className="text-[#1D1D1F]">Cancelación y reembolsos:</strong> gestiona o cancela tu suscripción en cualquier momento desde <em>Google Play → Pagos y suscripciones</em>. Los reembolsos se rigen por las políticas oficiales de Google Play.</li>
              </ul>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-black/[0.06] shrink-0">
          <button type="button" onClick={onClose} className="apple-btn-primary w-full py-3">
            Entendido
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default LegalCenterModal;
