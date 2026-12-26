import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, Pill, Leaf, Loader2, ShieldAlert } from 'lucide-react';
import LegalDisclaimer from './LegalDisclaimer';
import { CRITICAL_INTERACTIONS } from '../services/safetyService';

const SafetyGuardian: React.FC = () => {
  const location = useLocation();
  const routeState = (location.state as { prefillPlant?: string } | null) || null;
  const [plantQuery, setPlantQuery] = useState(routeState?.prefillPlant || '');
  const [drugQuery, setDrugQuery] = useState('');

  useEffect(() => {
    if (routeState?.prefillPlant) {
      setPlantQuery(routeState.prefillPlant);
    }
  }, [routeState?.prefillPlant]);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<{
    plant: string;
    drug: string;
    risk: string;
    severity: 'Alta' | 'Moderada';
  } | null>(null);

  const performScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plantQuery.trim() || !drugQuery.trim()) return;
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const normPlant = plantQuery.toLowerCase().trim();
      const normDrug = drugQuery.toLowerCase().trim();

      let matchedDrugKey = '';
      let matchedHerbName = '';

      for (const [drugName, herbs] of Object.entries(CRITICAL_INTERACTIONS)) {
        if (normDrug.includes(drugName.toLowerCase()) || drugName.toLowerCase().includes(normDrug)) {
          const matchedHerb = herbs.find(
            (h) => normPlant.includes(h.toLowerCase()) || h.toLowerCase().includes(normPlant)
          );
          if (matchedHerb) {
            matchedDrugKey = drugName;
            matchedHerbName = matchedHerb;
            break;
          }
        }
      }

      if (matchedDrugKey && matchedHerbName) {
        setResult({
          plant: plantQuery,
          drug: drugQuery,
          risk: `Referencia de interacción importante entre ${matchedDrugKey} y ${matchedHerbName} en literatura pública. Evita combinarlos y consulta siempre a tu médico o farmacéutico.`,
          severity: 'Alta',
        });
      } else {
        setResult({
          plant: plantQuery,
          drug: drugQuery,
          risk: `No se encontraron coincidencias en el listado local reducido para "${plantQuery}" y "${drugQuery}". Esto NO significa que la combinación sea segura. Consulta siempre a tu médico o farmacéutico antes de combinar plantas con medicamentos.`,
          severity: 'Moderada',
        });
      }
    }, 500);
  };

  return (
    <div className="space-y-6 py-2 text-left">
      <div className="space-y-1">
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
          Guardián de Seguridad
        </h1>
        <p className="text-[14px] text-[#6E6E73]">
          Consulta referencias informativas sobre posibles interacciones.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-amber-300/60 flex items-start gap-3">
        <ShieldAlert size={19} className="text-amber-700 shrink-0 mt-0.5" />
        <p className="text-[13px] text-[#4E3A12] leading-relaxed">
          Este listado local es únicamente educativo y reducido. Consulta siempre a tu médico antes de combinar plantas con medicamentos.
        </p>
      </div>

      <form onSubmit={performScan} className="apple-card p-6 space-y-4">
        <div className="space-y-3">
          <div className="relative">
            <Leaf className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1F6F4A]" size={18} />
            <input
              type="text"
              placeholder="Planta (ej. Hierba de San Juan)"
              value={plantQuery}
              onChange={(e) => setPlantQuery(e.target.value)}
              className="apple-input w-full pl-11 pr-4 py-3"
            />
          </div>
          <div className="relative">
            <Pill className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" size={18} />
            <input
              type="text"
              placeholder="Medicamento (ej. Sertralina)"
              value={drugQuery}
              onChange={(e) => setDrugQuery(e.target.value)}
              className="apple-input w-full pl-11 pr-4 py-3"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isScanning || !plantQuery.trim() || !drugQuery.trim()}
          className="apple-btn-primary w-full py-3.5 flex items-center justify-center gap-2 disabled:opacity-40"
        >
          {isScanning ? <Loader2 size={17} className="animate-spin" /> : <ShieldCheck size={17} />}
          <span>{isScanning ? 'Revisando listado...' : 'Consultar referencia'}</span>
        </button>

        {result && !isScanning && (
          <div
            className={`p-4 rounded-2xl border space-y-2 ${
              result.severity === 'Alta'
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle size={17} className={result.severity === 'Alta' ? 'text-red-600' : 'text-amber-700'} />
              <h3 className="text-[14px] font-semibold">
                {result.severity === 'Alta' ? 'Alerta de posible interacción' : 'Sin coincidencia en listado local'}
              </h3>
            </div>
            <p className="text-[13px] leading-relaxed">{result.risk}</p>
          </div>
        )}
      </form>

      <LegalDisclaimer variant="fixed" />
    </div>
  );
};

export default SafetyGuardian;
