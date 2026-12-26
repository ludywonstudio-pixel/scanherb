import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles, Check, Save, ShieldAlert, Leaf, RefreshCw, Plus } from 'lucide-react';
import { UserProfile, HistoryItem, AlchemicalSynthesis, Ingredient } from '../types';
import { synthesizeAlchemicalFormula } from '../services/aiService';
import LegalDisclaimer from './LegalDisclaimer';
import { useTranslation } from 'react-i18next';

interface AlchemicalSynthesizerProps {
  userProfile: UserProfile;
  history: HistoryItem[];
  onAddKarma?: (amount: number) => void;
  onShowPricing?: () => void;
  onSaveSynthesis?: (synthesis: AlchemicalSynthesis & { id: string; timestamp: number; ingredients: Ingredient[] }) => void;
}

const VEHICLES = ['Agua (Infusión)', 'Agua (Decocción)', 'Aceite de Oliva (Oleato)', 'Uso Aromático'];

const AlchemicalSynthesizer: React.FC<AlchemicalSynthesizerProps> = ({
  userProfile,
  history,
  onAddKarma,
  onSaveSynthesis,
}) => {
  const { i18n } = useTranslation();
  const location = useLocation();
  const routeState = (location.state as { prefillPlants?: string[]; prefillGoal?: string } | null) || null;
  const [selectedNames, setSelectedNames] = useState<string[]>(
    routeState?.prefillPlants?.length ? routeState.prefillPlants.slice(0, 3) : []
  );
  const [manualPlant, setManualPlant] = useState('');
  const [customPlants, setCustomPlants] = useState<string[]>([]);
  const [goal, setGoal] = useState(routeState?.prefillGoal || '');
  const [vehicle, setVehicle] = useState(VEHICLES[0]);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [result, setResult] = useState<(AlchemicalSynthesis & { ingredients: Ingredient[] }) | null>(null);

  useEffect(() => {
    if (routeState?.prefillPlants?.length) {
      setSelectedNames(routeState.prefillPlants.slice(0, 3));
    }
    if (routeState?.prefillGoal) {
      setGoal(routeState.prefillGoal);
    }
  }, [routeState?.prefillGoal, routeState?.prefillPlants?.join(',')]);

  const availablePlants = Array.from(
    new Set([...history.map((h) => h.analysis.commonName), ...customPlants, ...selectedNames])
  );

  const addManualPlant = () => {
    const clean = manualPlant.trim();
    if (!clean) return;
    if (!customPlants.includes(clean)) {
      setCustomPlants((prev) => [...prev, clean]);
    }
    if (!selectedNames.includes(clean) && selectedNames.length < 3) {
      setSelectedNames((prev) => [...prev, clean]);
    }
    setManualPlant('');
  };

  const togglePlant = (name: string) => {
    setSelectedNames((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : prev.length >= 3 ? prev : [...prev, name]
    );
  };

  const handleSynthesize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedNames.length === 0 || !goal.trim()) return;
    setIsSynthesizing(true);
    try {
      const synthesis = await synthesizeAlchemicalFormula(
        goal.trim(),
        selectedNames.join(', '),
        vehicle,
        userProfile,
        i18n.language
      );
      setResult(synthesis);
      onAddKarma?.(40);
    } finally {
      setIsSynthesizing(false);
    }
  };

  return (
    <div className="space-y-6 py-2 text-left">
      <div className="space-y-1">
        <p className="text-[12px] font-semibold text-[#1F6F4A]">Combinaciones aromáticas</p>
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
          Asistente Botánico IA
        </h1>
        <p className="text-[14px] text-[#6E6E73]">
          Explora combinaciones aromáticas e infusiones tradicionales de referencia.
        </p>
      </div>

      {!result ? (
        <form onSubmit={handleSynthesize} className="space-y-5">
          <div className="apple-card p-5 space-y-3">
            <label className="text-[14px] font-semibold text-[#1D1D1F] block">
              1. Tema de bienestar o cocina
            </label>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Ej. Infusión aromática para la tarde"
              className="apple-input w-full px-4 py-3"
              required
            />
            <div className="flex flex-wrap gap-2">
              {['Infusión de sobremesa', 'Aroma relajante de tarde', 'Té especiado suave'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setGoal(preset)}
                  className="px-3 py-1 rounded-full bg-[#F5F5F7] hover:bg-[#EAF4EE] text-[12px] text-[#1D1D1F]"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="apple-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[14px] font-semibold text-[#1D1D1F]">
                2. Elige hasta 3 plantas ({selectedNames.length}/3)
              </label>
            </div>
            <div className="flex gap-2">
              <input
                value={manualPlant}
                onChange={(e) => setManualPlant(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addManualPlant();
                  }
                }}
                placeholder="Agregar planta manualmente..."
                className="apple-input flex-1 px-3.5 py-2 text-[13px]"
              />
              <button
                type="button"
                onClick={addManualPlant}
                className="apple-btn-secondary px-3.5 py-2 text-[13px] flex items-center gap-1 shrink-0"
              >
                <Plus size={15} /> Agregar
              </button>
            </div>
            {availablePlants.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {availablePlants.map((name) => {
                  const active = selectedNames.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => togglePlant(name)}
                      className={`px-3.5 py-2 rounded-full text-[13px] font-medium border flex items-center gap-1.5 transition-all ${
                        active
                          ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                          : 'bg-white text-[#1D1D1F] border-black/[0.08] hover:border-[#1F6F4A]/40'
                      }`}
                    >
                      {active ? <Check size={14} /> : <Leaf size={13} className="text-[#1F6F4A]" />}
                      {name}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-[12px] text-[#6E6E73]">
                Tu Codex está limpio. Escribe arriba el nombre de cualquier planta o guarda especies desde el Escáner.
              </p>
            )}
          </div>

          <div className="apple-card p-5 space-y-3">
            <label className="text-[14px] font-semibold text-[#1D1D1F] block">
              3. Tipo de preparación tradicional
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {VEHICLES.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVehicle(v)}
                  className={`py-3 px-4 rounded-2xl text-[13px] font-medium border text-left transition-all ${
                    vehicle === v
                      ? 'bg-[#EAF4EE] border-[#1F6F4A] text-[#1F6F4A]'
                      : 'bg-white border-black/[0.08] text-[#1D1D1F]'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={selectedNames.length === 0 || !goal.trim() || isSynthesizing}
            className="apple-btn-primary w-full py-3.5 flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <Sparkles size={17} />
            <span>{isSynthesizing ? 'Consultando referencias...' : 'Explorar combinación'}</span>
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="apple-card p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold text-[#1F6F4A]">Referencia tradicional</p>
                <h2 className="text-2xl font-semibold text-[#1D1D1F]">{result.formulaName}</h2>
                <p className="text-[13px] text-[#6E6E73]">{result.basePlant}</p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-[#EAF4EE] text-[#1F6F4A] flex items-center justify-center shrink-0">
                <Sparkles size={22} />
              </div>
            </div>

            {result.ingredients?.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[13px] font-semibold text-[#6E6E73]">Ingredientes de cocina (referencia)</h3>
                <div className="rounded-2xl bg-[#F5F5F7] divide-y divide-black/[0.06]">
                  {result.ingredients.map((ing, i) => (
                    <div key={i} className="px-4 py-3 flex justify-between text-[14px]">
                      <span className="text-[#1D1D1F]">{ing.item}</span>
                      <span className="text-[#6E6E73] font-medium">{ing.quantity} {ing.unit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-[#F5F5F7] space-y-1.5">
              <h3 className="text-[13px] font-semibold text-[#1D1D1F]">Proporciones e instrucciones</h3>
              <p className="text-[14px] text-[#6E6E73] whitespace-pre-wrap leading-relaxed">
                {result.dosageInstructions}
              </p>
            </div>

            {result.safetyCautions?.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-amber-300/60 space-y-1.5">
                <div className="flex items-center gap-2 text-[#6B4E16]">
                  <ShieldAlert size={16} />
                  <h4 className="text-[13px] font-semibold">Precauciones</h4>
                </div>
                {result.safetyCautions.map((c, i) => (
                  <p key={i} className="text-[12px] text-[#4E3A12]">• {c}</p>
                ))}
              </div>
            )}

            <LegalDisclaimer variant="fixed" />
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setResult(null)}
              className="apple-btn-secondary flex-1 py-3 flex items-center justify-center gap-1.5"
            >
              <RefreshCw size={15} /> Nueva consulta
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveSynthesis?.({
                  ...result,
                  id: `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
                  timestamp: Date.now(),
                });
                setResult(null);
              }}
              className="apple-btn-primary flex-1 py-3 flex items-center justify-center gap-1.5"
            >
              <Save size={15} /> Guardar en Favoritos
            </button>
          </div>
        </div>
      )}

      <LegalDisclaimer variant="fixed" />
    </div>
  );
};

export default AlchemicalSynthesizer;
