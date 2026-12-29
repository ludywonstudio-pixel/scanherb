import React, { useState } from 'react';
import {
  Check, ShieldCheck, Sparkles, Ban,
  FileDown, BookOpen, Calendar, Star
} from 'lucide-react';
import type { ScanHerbPlan } from '../services/paymentService';
import LegalCenterModal from './LegalCenterModal';

interface SubscriptionPlansViewProps {
  onUpgrade: (plan: ScanHerbPlan) => void;
  onContinueFree?: () => void;
  freeButtonLabel?: string;
  compactHeader?: boolean;
}

interface PlanOption {
  id: ScanHerbPlan;
  name: string;
  badge?: string;
  price: string;
  period: string;
  subtitle: string;
  details: string[];
}

const PLANS: PlanOption[] = [
  {
    id: 'monthly',
    name: 'Mensual',
    price: '$4.99 USD',
    period: '/mes',
    subtitle: 'Flexibilidad mes a mes',
    details: [
      'Sin anuncios en toda la app',
      'Escáner, Codex y Diario de Alquimia ilimitados',
      'Asistente Botánico IA, Modo Cocina y Etiquetas PNG',
      'Renovación mensual automática · Cancela cuando quieras',
    ],
  },
  {
    id: 'annual',
    name: 'Anual',
    badge: 'Más popular · Ahorra 33%',
    price: '$39.99 USD',
    period: '/año',
    subtitle: 'Equivale a $3.33 USD/mes · Ahorras $19.89/año',
    details: [
      'Todo lo incluido en el plan Mensual',
      'Exportación PDF ilimitada de fichas y recetas',
      'Notas personales de cata y favoritos ilimitados',
      'Renovación anual automática · Gestión en Google Play',
    ],
  },
];

const VALUE_HIGHLIGHTS = [
  { icon: Ban, label: 'Sin anuncios' },
  { icon: Sparkles, label: 'Asistente IA' },
  { icon: BookOpen, label: 'Codex ilimitado' },
  { icon: Calendar, label: 'Alquimia y etiquetas' },
  { icon: FileDown, label: 'PDF en 3 partes' },
  { icon: Star, label: 'Notas de cata' },
];

const SubscriptionPlansView: React.FC<SubscriptionPlansViewProps> = ({
  onUpgrade,
  onContinueFree,
  freeButtonLabel = 'Continuar con la versión gratuita',
  compactHeader = false,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<ScanHerbPlan>('annual');
  const [showLegal, setShowLegal] = useState(false);

  const activeOption = PLANS.find((p) => p.id === selectedPlan) || PLANS[1];

  return (
    <div className="space-y-4 text-left">
      {/* Compact value strip (ethical clarity, no dark patterns) */}
      {!compactHeader && (
        <div className="flex flex-wrap gap-1.5 justify-center">
          {VALUE_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF4EE] text-[#1F6F4A] text-[11px] font-medium"
              >
                <Icon size={12} />
                {item.label}
              </span>
            );
          })}
        </div>
      )}

      {/* Detailed Plan Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PLANS.map((plan) => {
          const isSelected = selectedPlan === plan.id;
          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelectedPlan(plan.id)}
              className={`p-4 rounded-2xl border-2 text-left relative transition-all flex flex-col gap-3 ${
                isSelected
                  ? 'bg-[#EAF4EE]/65 border-[#1F6F4A] ring-2 ring-[#1F6F4A]/15 shadow-md'
                  : 'bg-white border-black/[0.08] hover:border-black/20'
              }`}
            >
              <div className="space-y-1.5 pr-6">
                {plan.badge && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#1F6F4A] text-white">
                    {plan.badge}
                  </span>
                )}
                <h5 className="text-[15px] font-semibold text-[#1D1D1F]">{plan.name}</h5>
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="text-[22px] font-semibold tracking-tight text-[#1D1D1F]">
                    {plan.price}
                  </span>
                  <span className="text-[12px] text-[#6E6E73]">{plan.period}</span>
                </div>
                <p className="text-[11px] font-medium text-[#1F6F4A]">
                  {plan.subtitle}
                </p>
              </div>

              <ul className="space-y-1.5 pt-2.5 border-t border-black/[0.07] w-full">
                {plan.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-[11px] text-[#3A3A3C] leading-snug">
                    <Check
                      size={13}
                      className="shrink-0 mt-0.5 text-[#1F6F4A]"
                      strokeWidth={2.5}
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>

              <div
                className={`absolute top-3.5 right-3.5 w-5 h-5 rounded-full border flex items-center justify-center ${
                  isSelected
                    ? 'bg-[#1F6F4A] border-[#1F6F4A] text-white'
                    : 'border-black/20 bg-white'
                }`}
              >
                {isSelected && <Check size={12} strokeWidth={3} />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Primary CTA */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={() => onUpgrade(selectedPlan)}
          className="apple-btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-[15px]"
        >
          <ShieldCheck size={18} />
          Continuar con {activeOption.name} ({activeOption.price})
        </button>

        {onContinueFree && (
          <button
            type="button"
            onClick={onContinueFree}
            className="w-full py-2.5 rounded-2xl text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.04] transition-colors"
          >
            {freeButtonLabel}
          </button>
        )}
      </div>

      {/* Transparent Billing & Legal Notice */}
      <div className="space-y-1.5 text-center">
        <p className="text-[11px] text-[#86868B] leading-relaxed">
          Facturación exclusiva mediante Google Play Billing a través de RevenueCat. Sin cargos ocultos ni formularios de tarjeta dentro de la app.
        </p>
        <button
          type="button"
          onClick={() => setShowLegal(true)}
          className="text-[11px] font-semibold text-[#1F6F4A] hover:underline"
        >
          Términos, Privacidad y Reembolsos
        </button>
      </div>

      <LegalCenterModal
        isOpen={showLegal}
        onClose={() => setShowLegal(false)}
        initialSection="billing"
      />
    </div>
  );
};

export default SubscriptionPlansView;
