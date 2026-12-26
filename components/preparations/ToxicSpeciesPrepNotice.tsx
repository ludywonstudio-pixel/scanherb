import React from 'react';
import { ShieldAlert, AlertTriangle, Eye, ExternalLink, PhoneCall, BookOpen } from 'lucide-react';
import { PlantAnalysis } from '../../types';

interface ToxicSpeciesPrepNoticeProps {
  analysis: PlantAnalysis;
  pubmedUrl: string;
  kewUrl: string;
}

const ToxicSpeciesPrepNotice: React.FC<ToxicSpeciesPrepNoticeProps> = ({
  analysis,
  pubmedUrl,
  kewUrl,
}) => {
  return (
    <div className="space-y-4">
      <div className="apple-card p-6 border-red-300 bg-red-50/70 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0">
            <ShieldAlert size={24} />
          </div>
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-semibold">
              Toxicidad {analysis.toxicity}
            </span>
            <h2 className="text-[20px] font-semibold text-red-950 leading-tight pt-1">
              Por qué {analysis.commonName} no tiene preparaciones
            </h2>
            <p className="text-[14px] text-red-900/90 leading-relaxed">
              ScanHerb bloquea cualquier guía de infusión o maceración para especies clasificadas como altamente tóxicas. No recolectar, manipular ni ingerir ninguna parte de <em>{analysis.scientificName}</em>.
            </p>
          </div>
        </div>
      </div>

      {/* Documented risk compounds */}
      {analysis.activePrinciples?.length > 0 && (
        <div className="apple-card p-6 space-y-3">
          <h3 className="text-[15px] font-semibold text-[#1D1D1F] flex items-center gap-2">
            <AlertTriangle size={17} className="text-red-600" /> Compuestos de riesgo documentados
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {analysis.activePrinciples.map((ap, i) => (
              <div key={i} className="p-3.5 rounded-2xl bg-red-50/60 border border-red-200/70">
                <p className="text-[14px] font-semibold text-red-950">{ap.name}</p>
                <p className="text-[12px] text-red-800/80">
                  Reportado en literatura botánica y toxicológica pública.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preventive identification value */}
      <div className="apple-card p-6 space-y-3">
        <h3 className="text-[15px] font-semibold text-[#1D1D1F] flex items-center gap-2">
          <Eye size={17} className="text-[#1F6F4A]" /> Valor preventivo de reconocer esta especie
        </h3>
        <ul className="space-y-2 text-[14px] text-[#6E6E73]">
          {(analysis.precautions || []).map((pre, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 shrink-0" />
              <span>{pre}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Emergency note */}
      <div className="p-4 rounded-2xl bg-[#1D1D1F] text-white flex items-start gap-3">
        <PhoneCall size={18} className="text-red-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-[13px] font-semibold">Ante sospecha de contacto o ingestión</h4>
          <p className="text-[12px] text-white/80 leading-relaxed">
            Acude inmediatamente al servicio de emergencias o centro de toxicología local. No intentes remedios caseros.
          </p>
        </div>
      </div>

      {/* Scientific sources */}
      <div className="apple-card p-5 space-y-2.5">
        <h3 className="text-[14px] font-semibold text-[#1D1D1F] flex items-center gap-1.5">
          <BookOpen size={15} className="text-[#1F6F4A]" /> Referencias académicas públicas
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <a
            href={pubmedUrl}
            target="_blank"
            rel="noreferrer"
            className="p-3 rounded-xl bg-[#F5F5F7] hover:bg-[#EAF4EE] flex items-center justify-between text-[13px] font-medium text-[#1D1D1F]"
          >
            <span>PubMed ({analysis.scientificName})</span>
            <ExternalLink size={14} className="text-[#1F6F4A]" />
          </a>
          <a
            href={kewUrl}
            target="_blank"
            rel="noreferrer"
            className="p-3 rounded-xl bg-[#F5F5F7] hover:bg-[#EAF4EE] flex items-center justify-between text-[13px] font-medium text-[#1D1D1F]"
          >
            <span>Kew Gardens (POWO)</span>
            <ExternalLink size={14} className="text-[#1F6F4A]" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default ToxicSpeciesPrepNotice;
