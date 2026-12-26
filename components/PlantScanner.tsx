import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera, Image as ImageIcon, X, Search, Bookmark, History,
  ArrowRight, Leaf, Sparkles
} from 'lucide-react';
import Mascot from './Mascot';
import LegalDisclaimer from './LegalDisclaimer';
import { UserProfile, SavedFilter } from '../types';
import { useTranslation } from 'react-i18next';

interface PlantScannerProps {
  onImageCapture: (base64: string) => void;
  onNameSearch?: (name: string) => void;
  isProcessing: boolean;
  onCancel?: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  setShowPricing?: (show: boolean) => void;
}

const PlantScanner: React.FC<PlantScannerProps> = ({
  onImageCapture,
  onNameSearch: onNameSubmit,
  isProcessing,
  onCancel,
  userProfile,
  onUpdateProfile,
}) => {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameSearch, setNameSearch] = useState('');
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  const handleNameSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameSearch.trim()) return;
    onNameSubmit?.(nameSearch.trim());
  };

  const saveNameSearch = () => {
    if (!nameSearch.trim()) return;
    const newSavedFilter: SavedFilter = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: nameSearch.trim(),
      type: 'scanner',
      timestamp: Date.now(),
      filters: { nameSearch: nameSearch.trim() },
    };
    onUpdateProfile({
      ...userProfile,
      savedFilters: [...(userProfile.savedFilters || []), newSavedFilter],
    });
  };

  const applySavedSearch = (sf: SavedFilter) => {
    setNameSearch(sf.filters.nameSearch);
    setShowSavedFilters(false);
    onNameSubmit?.(sf.filters.nameSearch);
  };

  const deleteSavedSearch = (id: string) => {
    onUpdateProfile({
      ...userProfile,
      savedFilters: (userProfile.savedFilters || []).filter((f) => f.id !== id),
    });
  };

  const videoRefCallback = (el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && stream) el.srcObject = stream;
  };

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      setStream(mediaStream);
      setShowCamera(true);
    } catch (err: any) {
      if (err?.name === 'NotAllowedError') {
        setError('Permiso de cámara denegado. Puedes usar "Subir foto" para elegir una imagen.');
      } else {
        setError('No se pudo acceder a la cámara en este dispositivo. Puedes subir una foto.');
      }
      setShowCamera(false);
      setStream(null);
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
    setShowCamera(false);
  };

  const capturePhoto = () => {
    setIsCapturing(true);
    setTimeout(() => {
      if (videoRef.current && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          const MAX = 1024;
          let width = videoRef.current.videoWidth || 640;
          let height = videoRef.current.videoHeight || 480;
          if (width > height && width > MAX) {
            height *= MAX / width;
            width = MAX;
          } else if (height > MAX) {
            width *= MAX / height;
            height = MAX;
          }
          canvasRef.current.width = width;
          canvasRef.current.height = height;
          ctx.drawImage(videoRef.current, 0, 0, width, height);
          const base64 = canvasRef.current.toDataURL('image/jpeg', 0.85).split(',')[1];
          onImageCapture(base64);
          stopCamera();
        }
      }
      setIsCapturing(false);
    }, 350);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        if (!canvasRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;
        const MAX = 1024;
        let width = img.width;
        let height = img.height;
        if (width > height && width > MAX) {
          height *= MAX / width;
          width = MAX;
        } else if (height > MAX) {
          width *= MAX / height;
          height = MAX;
        }
        canvasRef.current.width = width;
        canvasRef.current.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        const base64 = canvasRef.current.toDataURL('image/jpeg', 0.78).split(',')[1];
        onImageCapture(base64);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  if (isProcessing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F5F5F7] text-center space-y-6">
        <div className="w-32 h-32 rounded-[32px] bg-white shadow-sm border border-black/[0.06] flex items-center justify-center">
          <Mascot variant="thinking" size={96} />
        </div>
        <div className="space-y-2 max-w-sm">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
            {t('scanner.analyzing', 'Consultando referencias botánicas')}
          </h2>
          <p className="text-[14px] text-[#6E6E73]">
            {t('scanner.analyzing_desc', 'Observando rasgos de la hoja o flor y revisando literatura pública...')}
          </p>
        </div>
        <div className="w-64 h-1.5 bg-black/[0.08] rounded-full overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
            className="w-1/2 h-full bg-[#1F6F4A] rounded-full"
          />
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-full bg-white border border-black/[0.1] text-[#1D1D1F] text-[13px] font-medium hover:bg-black/[0.03]"
          >
            Cancelar
          </button>
        )}
      </div>
    );
  }

  const savedScannerFilters = (userProfile.savedFilters || []).filter((f) => f.type === 'scanner');

  return (
    <div className="space-y-6 py-2">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
            Identificar planta
          </h1>
          <p className="text-[14px] sm:text-[15px] text-[#6E6E73] max-w-xl">
            Toma una foto clara de la hoja o flor para explorar su perfil botánico y usos tradicionales.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowSavedFilters(!showSavedFilters)}
          className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition-all ${
            showSavedFilters
              ? 'bg-[#1F6F4A] text-white border-[#1F6F4A]'
              : 'bg-white text-[#1D1D1F] border-black/[0.08] hover:bg-black/[0.03]'
          }`}
          aria-label="Búsquedas guardadas"
          title="Búsquedas guardadas"
        >
          <Bookmark size={18} />
        </button>
      </div>

      {/* Saved searches */}
      <AnimatePresence>
        {showSavedFilters && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="apple-card p-5 space-y-3"
          >
            <h3 className="text-[13px] font-semibold text-[#1D1D1F] flex items-center gap-2">
              <History size={16} className="text-[#1F6F4A]" /> Búsquedas guardadas
            </h3>
            {savedScannerFilters.length > 0 ? (
              <div className="divide-y divide-black/[0.06]">
                {savedScannerFilters.map((sf) => (
                  <div key={sf.id} className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[14px] text-[#1D1D1F] truncate">{sf.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => applySavedSearch(sf)}
                        className="px-3 py-1 rounded-full bg-[#EAF4EE] text-[#1F6F4A] text-[12px] font-semibold"
                      >
                        Buscar
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedSearch(sf.id)}
                        className="p-1 text-[#86868B] hover:text-red-600"
                        aria-label="Eliminar búsqueda"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[#6E6E73]">Aún no has guardado búsquedas.</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search bar */}
      <form onSubmit={handleNameSearch} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B]" size={18} />
          <input
            type="text"
            placeholder="Buscar planta por nombre (ej. Manzanilla)"
            value={nameSearch}
            onChange={(e) => setNameSearch(e.target.value)}
            className="apple-input w-full pl-11 pr-20 py-3"
          />
          {nameSearch.trim() && (
            <button
              type="button"
              onClick={saveNameSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#1F6F4A] hover:bg-[#EAF4EE]"
            >
              Guardar
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={!nameSearch.trim()}
          className="apple-btn-primary px-6 py-3 flex items-center justify-center gap-2 disabled:opacity-40 shrink-0"
        >
          <span>Identificar</span>
          <ArrowRight size={16} />
        </button>
      </form>

      {/* Main Camera / Upload Card */}
      <div className="apple-card p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
        <div className="w-24 h-24 rounded-[28px] bg-[#EAF4EE] flex items-center justify-center">
          <Mascot variant="happy" size={76} />
        </div>
        <div className="space-y-1.5 max-w-md">
          <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
            Escáner visual botánico
          </h2>
          <p className="text-[14px] text-[#6E6E73]">
            Usa buena luz natural y encuadra la hoja o flor completa para obtener mejores referencias.
          </p>
        </div>

        {error && (
          <div className="w-full max-w-md p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-[13px] text-left">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
          <button
            type="button"
            onClick={startCamera}
            className="apple-btn-primary h-14 px-5 flex items-center justify-center gap-2.5"
          >
            <Camera size={19} />
            <span>Usar cámara</span>
          </button>
          <label className="apple-btn-secondary h-14 px-5 flex items-center justify-center gap-2.5 cursor-pointer">
            <ImageIcon size={19} />
            <span>Subir foto</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
          </label>
        </div>
      </div>

      {/* Clean Start Guide (No pre-established plants) */}
      <div className="apple-card p-5 sm:p-6 bg-[#EAF4EE]/45 border-[#1F6F4A]/15 text-left space-y-3">
        <div className="flex items-center gap-2 text-[#1F6F4A]">
          <Sparkles size={16} />
          <h3 className="text-[14px] font-semibold">Tu biblioteca empieza limpia</h3>
        </div>
        <p className="text-[13px] text-[#6E6E73] leading-relaxed">
          ScanHerb no precarga plantas de ejemplo. Escribe el nombre de cualquier especie en el buscador superior o usa la cámara para crear tu propio Codex personal.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <div className="p-3 rounded-2xl bg-white border border-black/[0.06] flex items-center gap-2.5 text-[12px] text-[#1D1D1F]">
            <Leaf size={16} className="text-[#1F6F4A] shrink-0" />
            <span>Identifica con luz natural y hoja o flor completa.</span>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-black/[0.06] flex items-center gap-2.5 text-[12px] text-[#1D1D1F]">
            <Search size={16} className="text-[#1F6F4A] shrink-0" />
            <span>Consulta referencias reales de PubMed y Kew Gardens.</span>
          </div>
        </div>
      </div>

      <LegalDisclaimer variant="fixed" />

      {/* Camera Overlay */}
      {showCamera && (
        <div className="fixed inset-0 z-[500] bg-black flex flex-col">
          <div className="flex justify-between items-center p-5 text-white absolute top-0 left-0 right-0 z-10">
            <button
              type="button"
              onClick={stopCamera}
              className="w-10 h-10 bg-white/15 rounded-full backdrop-blur-md flex items-center justify-center"
              aria-label="Cerrar cámara"
            >
              <X size={20} />
            </button>
            <span className="text-[13px] font-medium text-white/90">Encuadra la hoja o flor</span>
            <div className="w-10" />
          </div>

          <div className="flex-1 relative overflow-hidden flex items-center justify-center">
            <video
              ref={videoRefCallback}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${isCapturing ? 'brightness-125' : ''}`}
            />
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-10">
              <div className="w-full max-w-sm aspect-square border-2 border-white/50 rounded-3xl relative overflow-hidden">
                <div className="absolute left-0 right-0 h-0.5 bg-emerald-400/80 animate-[scan_2.6s_infinite]" />
              </div>
            </div>
          </div>

          <div className="p-8 bg-black/90 flex justify-center">
            <button
              type="button"
              onClick={capturePhoto}
              className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-lg active:scale-95"
              aria-label="Tomar foto"
            >
              <span className="w-16 h-16 rounded-full border-2 border-black/15" />
            </button>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default PlantScanner;
