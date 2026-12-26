import React, { useState } from 'react';
import {
  Wind, Flame, Snowflake, Calculator, Tag, Calendar,
  AlertTriangle, Clock, Globe, ChevronRight, Scale, Leaf
} from 'lucide-react';
import { MasterPreparation } from '../../types';
import {
  calculateArtisanalRatio,
  calculateArtisanalRatioByPieces,
} from '../../services/preparationUtils';
import { detectPlantMorfology } from '../../services/botanicalConverter';

interface HistoricalPrepToolsProps {
  prep: MasterPreparation;
  plantCommonName: string;
  plantScientificName: string;
  onOpenSteps: (method: 'cold' | 'warm', dryGrams: number, liquidMl: number, ratioLabel: string) => void;
  onOpenJarLabel: (payload: {
    method: 'cold' | 'warm';
    durationDays: number;
    dryGrams: number;
    liquidMl: number;
    ratioLabel: string;
    medium: string;
  }) => void;
  onSchedule: (payload: {
    method: 'cold' | 'warm';
    durationDays: number;
    dryGrams: number;
    liquidMl: number;
    ratioLabel: string;
    medium: string;
  }) => void;
}

const KITCHEN_PRESETS = [
  { label: '1 pizca', dryPieces: 4, freshPieces: 4 },
  { label: '1 cdta', dryPieces: 12, freshPieces: 12 },
  { label: '1 cda', dryPieces: 25, freshPieces: 25 },
  { label: '1 puñado', dryPieces: 50, freshPieces: 50 },
];

const HistoricalPrepTools: React.FC<HistoricalPrepToolsProps> = ({
  prep,
  plantCommonName,
  plantScientificName,
  onOpenSteps,
  onOpenJarLabel,
  onSchedule,
}) => {
  const [macerationMethod, setMacerationMethod] = useState<'cold' | 'warm'>('cold');
  const [calcMode, setCalcMode] = useState<'scale' | 'pieces'>('scale');
  const [dryGrams, setDryGrams] = useState<number>(20);
  const [piecesCount, setPiecesCount] = useState<number>(35);
  const [piecesState, setPiecesState] = useState<'dry' | 'fresh'>('dry');
  const [ratioDenom, setRatioDenom] = useState<number>(prep.defaultRatio || 5);

  const hasWarmOption = Boolean(prep.macerationMethods?.warmBath);
  const activeMethodInfo =
    macerationMethod === 'warm' && prep.macerationMethods?.warmBath
      ? prep.macerationMethods.warmBath
      : prep.macerationMethods?.cold;

  const durationLabel = activeMethodInfo?.duration || prep.macerationDuration || '21 días';
  const durationDays = activeMethodInfo?.durationDays || parseInt(prep.macerationDuration) || 21;
  const equipment = activeMethodInfo?.equipment?.length
    ? activeMethodInfo.equipment
    : prep.equipmentNeeded || [];

  const morph = detectPlantMorfology(plantScientificName, plantCommonName);
  const unitWord = morph.type === 'flower_buds' ? 'flores' : 'hojas';

  const scaleResult = calculateArtisanalRatio(dryGrams, ratioDenom);
  const piecesResult = calculateArtisanalRatioByPieces({
    pieces: piecesCount,
    state: piecesState,
    scientificName: plantScientificName,
    commonName: plantCommonName,
    ratioDenominator: ratioDenom,
  });

  const activeDryGrams = calcMode === 'scale' ? scaleResult.dryGrams : piecesResult.dryEquivalentGrams;
  const activeLiquidMl = calcMode === 'scale' ? scaleResult.liquidMl : piecesResult.liquidMl;
  const activeRatioLabel = calcMode === 'scale' ? scaleResult.ratioLabel : piecesResult.ratioLabel;
  const activeHouseholdLiquid =
    calcMode === 'scale' ? scaleResult.householdLiquid : piecesResult.householdLiquid;

  const mediumLabel =
    prep.mediumLabel || (prep.iconType === 'oil' ? 'Aceite portador' : 'Líquido de referencia');

  const categoryTag = prep.categoryTag || 'Aromática';

  // Visually distinct palette per usage category (using ScanHerb palette)
  const theme =
    categoryTag === 'Solo uso externo'
      ? {
          stripe: 'border-l-[#C2410C]',
          headerBg: 'bg-[#FFF1EB]',
          headerBorder: 'border-[#C2410C]/15',
          iconBg: 'bg-[#C2410C] text-white',
          badge: 'bg-white text-[#C2410C] border-[#C2410C]/25',
        }
      : categoryTag === 'Culinaria'
      ? {
          stripe: 'border-l-[#1F6F4A]',
          headerBg: 'bg-[#EAF4EE]',
          headerBorder: 'border-[#1F6F4A]/15',
          iconBg: 'bg-[#1F6F4A] text-white',
          badge: 'bg-white text-[#1F6F4A] border-[#1F6F4A]/25',
        }
      : {
          stripe: 'border-l-[#A67C2E]',
          headerBg: 'bg-[#FBF6EB]',
          headerBorder: 'border-[#A67C2E]/20',
          iconBg: 'bg-[#A67C2E] text-white',
          badge: 'bg-white text-[#8A651F] border-[#A67C2E]/30',
        };

  const payload = {
    method: macerationMethod,
    durationDays,
    dryGrams: activeDryGrams,
    liquidMl: activeLiquidMl,
    ratioLabel: activeRatioLabel,
    medium: mediumLabel,
  };

  return (
    <div
      className={`rounded-2xl bg-white border border-black/[0.10] border-l-4 ${theme.stripe} shadow-[0_3px_14px_rgba(0,0,0,0.05)] overflow-hidden`}
    >
      {/* Tinted Drawer Header Strip */}
      <div className={`px-4 py-3.5 ${theme.headerBg} border-b ${theme.headerBorder} flex items-start justify-between gap-3`}>
        <div className="flex items-start gap-3 min-w-0">
          <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${theme.iconBg}`}>
            <Wind size={18} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-[15px] font-semibold text-[#1D1D1F] leading-snug">{prep.title}</h4>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${theme.badge}`}>
                {categoryTag}
              </span>
            </div>
            <p className="text-[12px] text-[#6E6E73] mt-0.5">
              {prep.techniqueType || prep.subtitle} • {durationLabel}
            </p>
          </div>
        </div>
      </div>

      {/* Drawer Body */}
      <div className="p-4 sm:p-5 space-y-4">
        <p className="text-[13px] text-[#3A3A3C] leading-relaxed">{prep.description}</p>

        {prep.culturalOrigin && (
          <p className="text-[12px] text-[#6E6E73] flex items-center gap-1.5">
            <Globe size={13} className="text-[#1F6F4A] shrink-0" />
            <span>{prep.culturalOrigin}</span>
          </p>
        )}

        {/* Cold vs Warm Bath Maceration Sub-drawer */}
        {hasWarmOption && (
          <div className="p-3.5 rounded-2xl bg-[#F5F5F7] border border-black/[0.08] space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[12px] font-semibold text-[#1D1D1F]">Técnica de maceración</span>
              <div className="apple-segmented inline-flex">
                <button
                  type="button"
                  onClick={() => setMacerationMethod('cold')}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium flex items-center gap-1 ${
                    macerationMethod === 'cold' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                  }`}
                >
                  <Snowflake size={12} /> En frío
                </button>
                <button
                  type="button"
                  onClick={() => setMacerationMethod('warm')}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium flex items-center gap-1 ${
                    macerationMethod === 'warm' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
                  }`}
                >
                  <Flame size={12} /> Baño María suave
                </button>
              </div>
            </div>
            {activeMethodInfo && (
              <p className="text-[12px] text-[#3A3A3C] leading-snug">
                <strong className="text-[#1D1D1F]">{activeMethodInfo.duration}:</strong> {activeMethodInfo.notes}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {equipment.slice(0, 4).map((eq, idx) => (
                <span key={idx} className="px-2.5 py-0.5 rounded-full bg-white text-[11px] text-[#1D1D1F] border border-black/[0.08]">
                  {eq}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Dual-Mode Interactive Artisanal Ratio Calculator (Scale vs. Leaf/Flower Count) */}
        <div className="p-4 rounded-2xl bg-[#EAF4EE]/65 border border-[#1F6F4A]/20 space-y-3.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[12px] font-semibold text-[#1F6F4A] flex items-center gap-1.5">
              <Calculator size={14} /> Calculadora artesanal de proporción
            </span>
            <span className="text-[10px] font-medium text-[#6E6E73]">Referencia histórica</span>
          </div>

          {/* 2-Part Mode Switcher */}
          <div className="apple-segmented grid grid-cols-2 gap-1 w-full bg-white/75 border border-[#1F6F4A]/15">
            <button
              type="button"
              onClick={() => setCalcMode('scale')}
              className={`py-2 px-2 rounded-full text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                calcMode === 'scale'
                  ? 'bg-[#1F6F4A] text-white shadow-sm'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              <Scale size={13} /> Báscula (g)
            </button>
            <button
              type="button"
              onClick={() => setCalcMode('pieces')}
              className={`py-2 px-2 rounded-full text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                calcMode === 'pieces'
                  ? 'bg-[#1F6F4A] text-white shadow-sm'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              <Leaf size={13} /> Por {unitWord}
            </button>
          </div>

          {calcMode === 'scale' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#3A3A3C] block">
                  Planta seca disponible (g)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={dryGrams}
                  onChange={(e) => setDryGrams(Math.max(0.5, parseFloat(e.target.value) || 1))}
                  className="apple-input w-full px-3 py-2 text-[14px] font-semibold bg-white"
                  aria-label="Gramos de planta seca"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#3A3A3C] block">
                  Proporción artesanal
                </label>
                <div className="flex gap-1.5">
                  {[2, 5, 10].map((denom) => (
                    <button
                      key={denom}
                      type="button"
                      onClick={() => setRatioDenom(denom)}
                      className={`flex-1 py-2 rounded-xl text-[12px] font-semibold border transition-all ${
                        ratioDenom === denom
                          ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                          : 'bg-white text-[#1D1D1F] border-black/[0.1]'
                      }`}
                    >
                      1:{denom}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-medium text-[#3A3A3C]">
                  Sin báscula: indica cuántas {unitWord} tienes
                </span>
                <div className="apple-segmented inline-flex bg-white/80">
                  <button
                    type="button"
                    onClick={() => setPiecesState('dry')}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                      piecesState === 'dry' ? 'bg-[#1F6F4A] text-white' : 'text-[#6E6E73]'
                    }`}
                  >
                    Secas
                  </button>
                  <button
                    type="button"
                    onClick={() => setPiecesState('fresh')}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                      piecesState === 'fresh' ? 'bg-[#1F6F4A] text-white' : 'text-[#6E6E73]'
                    }`}
                  >
                    Frescas
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-[#3A3A3C] block">
                    Cantidad de {unitWord}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={piecesCount}
                    onChange={(e) => setPiecesCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="apple-input w-full px-3 py-2 text-[14px] font-semibold bg-white"
                    aria-label={`Cantidad de ${unitWord}`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-[#3A3A3C] block">
                    Proporción artesanal
                  </label>
                  <div className="flex gap-1.5">
                    {[2, 5, 10].map((denom) => (
                      <button
                        key={denom}
                        type="button"
                        onClick={() => setRatioDenom(denom)}
                        className={`flex-1 py-2 rounded-xl text-[12px] font-semibold border transition-all ${
                          ratioDenom === denom
                            ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                            : 'bg-white text-[#1D1D1F] border-black/[0.1]'
                        }`}
                      >
                        1:{denom}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick leaf/flower counts & kitchen references */}
              <div className="flex flex-wrap gap-1.5">
                {[10, 20, 35, 50].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPiecesCount(num)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      piecesCount === num
                        ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
                        : 'bg-white text-[#1D1D1F] border-black/[0.08]'
                    }`}
                  >
                    {num} {unitWord}
                  </button>
                ))}
                {KITCHEN_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPiecesCount(piecesState === 'fresh' ? preset.freshPieces : preset.dryPieces)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FBF6EB] text-[#8A651F] border border-[#A67C2E]/25 hover:bg-[#F3E8CE]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Output Box */}
          <div className="p-3 rounded-xl bg-white border border-[#1F6F4A]/15 space-y-1.5">
            {calcMode === 'pieces' && (
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#6E6E73]">Peso estimado ({piecesCount} {unitWord} {piecesState === 'fresh' ? 'frescas' : 'secas'}):</span>
                <span className="font-semibold text-[#1D1D1F]">
                  ~{piecesResult.estimatedGrams} g{' '}
                  {piecesState === 'fresh' && (
                    <span className="text-[#6E6E73] font-normal">(≈ {piecesResult.dryEquivalentGrams} g secos)</span>
                  )}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-[13px] gap-2 flex-wrap">
              <span className="text-[#6E6E73]">{mediumLabel}:</span>
              <span className="font-semibold text-[#1F6F4A]">
                {activeLiquidMl} ml{' '}
                <span className="text-[11px] font-normal text-[#6E6E73]">({activeRatioLabel})</span>
              </span>
            </div>
            <p className="text-[11px] text-[#6E6E73]">
              Equivalencia casera: <strong className="text-[#1D1D1F]">{activeHouseholdLiquid}</strong>
            </p>
          </div>
          <p className="text-[10px] text-[#6E6E73]">
            Proporción artesanal e histórica orientativa de cocina o taller; no representa dosificación médica.
          </p>
        </div>

        {/* Shelf life & discard signs sub-drawer */}
        {(prep.shelfLife || (prep.discardSigns && prep.discardSigns.length > 0)) && (
          <div className="p-3.5 rounded-2xl bg-[#FFFBF0] border border-amber-300/70 space-y-1.5">
            {prep.shelfLife && (
              <p className="text-[12px] text-[#6B4E16] flex items-center gap-1.5">
                <Clock size={13} className="shrink-0" />
                <span><strong>Vida útil orientativa:</strong> {prep.shelfLife}</span>
              </p>
            )}
            {prep.discardSigns && prep.discardSigns.length > 0 && (
              <div className="flex items-start gap-1.5 text-[11px] text-[#4E3A12]">
                <AlertTriangle size={13} className="shrink-0 mt-0.5 text-amber-700" />
                <span>
                  <strong>Descartar si notas:</strong> {prep.discardSigns.join(', ')}.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => onOpenSteps(macerationMethod, activeDryGrams, activeLiquidMl, activeRatioLabel)}
            className="apple-btn-secondary py-2.5 px-3 text-[12px] flex items-center justify-center gap-1 border border-black/[0.08]"
          >
            Ver pasos <ChevronRight size={14} />
          </button>
          <button
            type="button"
            onClick={() => onOpenJarLabel(payload)}
            className="apple-btn-secondary py-2.5 px-3 text-[12px] flex items-center justify-center gap-1.5 border border-black/[0.08]"
          >
            <Tag size={13} /> Etiqueta
          </button>
          <button
            type="button"
            onClick={() => onSchedule(payload)}
            className="apple-btn-primary py-2.5 px-3 text-[12px] flex items-center justify-center gap-1.5"
          >
            <Calendar size={13} /> Guardar en diario
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoricalPrepTools;
