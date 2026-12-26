import React from 'react';
import { motion } from 'framer-motion';
import { Download, Printer, X, Calendar, CheckCircle2, Tag } from 'lucide-react';
import { FIXED_LEGAL_NOTE } from '../../services/preparationUtils';

export interface JarLabelData {
  title: string;
  plantCommonName: string;
  plantScientificName?: string;
  categoryTag?: 'Culinaria' | 'Aromática' | 'Solo uso externo';
  startDate: number;
  endDate: number;
  medium: string;
  artisanalRatio: string;
  dryGrams?: number;
  liquidMl?: number;
  macerationMethod?: 'cold' | 'warm';
  notes?: string;
}

interface JarLabelModalProps {
  data: JarLabelData;
  onClose: () => void;
  onSaveToDiary?: () => void;
  alreadyInDiary?: boolean;
}

const formatDateEs = (ts: number) =>
  new Date(ts).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

const JarLabelModal: React.FC<JarLabelModalProps> = ({
  data,
  onClose,
  onSaveToDiary,
  alreadyInDiary = false,
}) => {
  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background & Apple-botanical border
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1F6F4A';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    ctx.strokeStyle = 'rgba(31,111,74,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(38, 38, canvas.width - 76, canvas.height - 76);

    // Header badge
    ctx.fillStyle = '#1F6F4A';
    ctx.font = '600 20px system-ui, -apple-system, sans-serif';
    ctx.fillText('SCANHERB • ETIQUETA BOTÁNICA ARTESANAL', 72, 92);

    if (data.categoryTag) {
      ctx.fillStyle = data.categoryTag === 'Solo uso externo' ? '#B91C1C' : '#A67C2E';
      ctx.font = '600 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(data.categoryTag.toUpperCase(), 72, 128);
    }

    // Main title
    ctx.fillStyle = '#1D1D1F';
    ctx.font = '700 40px system-ui, -apple-system, sans-serif';
    ctx.fillText(data.title.slice(0, 34), 72, 190);

    // Species
    ctx.fillStyle = '#1F6F4A';
    ctx.font = '600 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(data.plantCommonName, 72, 236);
    if (data.plantScientificName) {
      ctx.fillStyle = '#6E6E73';
      ctx.font = 'italic 22px Georgia, serif';
      ctx.fillText(data.plantScientificName, 72, 268);
    }

    // Divider
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(72, 300);
    ctx.lineTo(canvas.width - 72, 300);
    ctx.stroke();

    // Details grid
    ctx.fillStyle = '#86868B';
    ctx.font = '600 16px system-ui, -apple-system, sans-serif';
    ctx.fillText('INICIO', 72, 340);
    ctx.fillText('COLADO ESTIMADO', 320, 340);
    ctx.fillText('PROPORCIÓN REF.', 600, 340);

    ctx.fillStyle = '#1D1D1F';
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(formatDateEs(data.startDate), 72, 376);
    ctx.fillText(formatDateEs(data.endDate), 320, 376);
    ctx.fillText(data.artisanalRatio || 'Artesanal', 600, 376);

    ctx.fillStyle = '#6E6E73';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    const detailLine = [
      `Medio: ${data.medium}`,
      data.dryGrams && data.liquidMl ? `${data.dryGrams} g secos / ${data.liquidMl} ml` : null,
      data.macerationMethod === 'warm' ? 'Baño María suave' : 'Maceración en frío',
    ]
      .filter(Boolean)
      .join('  •  ');
    ctx.fillText(detailLine.slice(0, 68), 72, 434);

    // Legal footnote
    ctx.fillStyle = '#86868B';
    ctx.font = '400 14px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      'Referencia educativa, cultural y artesanal. No constituye consejo médico ni tratamiento profesional.',
      72,
      498
    );

    const link = document.createElement('a');
    link.download = `Etiqueta_${data.plantCommonName.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const categoryClass =
    data.categoryTag === 'Solo uso externo'
      ? 'bg-red-50 text-red-700 border-red-200'
      : data.categoryTag === 'Aromática'
      ? 'bg-[#FBF6EB] text-[#8B651E] border-[#A67C2E]/30'
      : 'bg-[#EAF4EE] text-[#1F6F4A] border-[#1F6F4A]/20';

  return (
    <div
      className="fixed inset-0 z-[550] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5 text-left"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag size={18} className="text-[#1F6F4A]" />
            <h3 className="text-[17px] font-semibold text-[#1D1D1F]">Etiqueta para frasco</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F5F5F7] text-[#6E6E73] flex items-center justify-center"
            aria-label="Cerrar etiqueta"
          >
            <X size={16} />
          </button>
        </div>

        {/* Visual Printable Label */}
        <div className="border-2 border-[#1F6F4A] rounded-2xl p-5 bg-[#FAFBF9] space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1F6F4A]">
                ScanHerb • Referencia artesanal
              </p>
              <h4 className="text-[20px] font-semibold text-[#1D1D1F] leading-tight mt-1">
                {data.title}
              </h4>
              <p className="text-[14px] font-medium text-[#1F6F4A] mt-0.5">{data.plantCommonName}</p>
              {data.plantScientificName && (
                <p className="text-[12px] italic botanical-font text-[#6E6E73]">
                  {data.plantScientificName}
                </p>
              )}
            </div>
            {data.categoryTag && (
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${categoryClass}`}>
                {data.categoryTag}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-black/[0.08]">
            <div>
              <p className="text-[10px] font-semibold uppercase text-[#86868B]">Inicio</p>
              <p className="text-[13px] font-semibold text-[#1D1D1F] mt-0.5">{formatDateEs(data.startDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase text-[#86868B]">Colado est.</p>
              <p className="text-[13px] font-semibold text-[#1D1D1F] mt-0.5">{formatDateEs(data.endDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase text-[#86868B]">Proporción</p>
              <p className="text-[13px] font-semibold text-[#1F6F4A] mt-0.5">{data.artisanalRatio}</p>
            </div>
          </div>

          <div className="text-[12px] text-[#6E6E73] space-y-0.5">
            <p>
              <strong className="text-[#1D1D1F]">Medio:</strong> {data.medium}
              {data.dryGrams && data.liquidMl ? ` (${data.dryGrams} g secos / ${data.liquidMl} ml)` : ''}
            </p>
            <p>
              <strong className="text-[#1D1D1F]">Técnica:</strong>{' '}
              {data.macerationMethod === 'warm' ? 'Baño María suave' : 'Maceración en frío a la sombra'}
            </p>
            {data.notes && <p className="italic">"{data.notes}"</p>}
          </div>

          <p className="text-[10px] text-[#86868B] leading-snug pt-2 border-t border-black/[0.06]">
            {FIXED_LEGAL_NOTE}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="apple-btn-secondary py-2.5 text-[13px] flex items-center justify-center gap-1.5"
          >
            <Download size={15} /> Descargar PNG
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="apple-btn-secondary py-2.5 text-[13px] flex items-center justify-center gap-1.5"
          >
            <Printer size={15} /> Imprimir
          </button>
        </div>

        {onSaveToDiary && !alreadyInDiary && (
          <button
            type="button"
            onClick={onSaveToDiary}
            className="apple-btn-primary w-full py-3 text-[14px] flex items-center justify-center gap-2"
          >
            <Calendar size={16} /> Guardar en diario (Alquimia)
          </button>
        )}

        {alreadyInDiary && (
          <div className="p-3 rounded-2xl bg-[#EAF4EE] text-[#1F6F4A] text-[13px] font-medium flex items-center justify-center gap-1.5">
            <CheckCircle2 size={16} /> Registrada en tu diario de Alquimia
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default JarLabelModal;
