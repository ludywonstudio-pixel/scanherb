import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { Camera as CapacitorCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import {
  Camera,
  Image as ImageIcon,
  X,
  Search,
  Bookmark,
  History,
  ArrowRight,
  Leaf,
  Flower2,
  Trees,
  Cherry,
  Sprout,
  Sparkles,
  Trash2,
  AlertTriangle,
  WifiOff,
  Crown,
  ScanLine,
  Plus,
} from 'lucide-react';
import Mascot from './Mascot';
import LegalDisclaimer from './LegalDisclaimer';
import {
  UserProfile,
  SavedFilter,
  PlantOrgan,
  CapturedPlantPhoto,
  ScanQuotaStatus,
} from '../types';
import { useTranslation } from 'react-i18next';

export interface ScanFeedbackBanner {
  type: 'LOW_CONFIDENCE' | 'NOT_A_PLANT' | 'QUOTA_EXCEEDED' | 'NETWORK_OFFLINE' | 'BACKEND_UNCONFIGURED' | 'UPSTREAM_ERROR';
  message: string;
  topScore?: number;
}

interface PlantScannerProps {
  onImageCapture: (base64: string) => void;
  onMultiOrganCapture?: (photos: CapturedPlantPhoto[]) => void;
  onNameSearch?: (name: string) => void;
  isProcessing: boolean;
  onCancel?: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  setShowPricing?: (show: boolean) => void;
  scanQuota?: ScanQuotaStatus | null;
  scanFeedback?: ScanFeedbackBanner | null;
  onClearFeedback?: () => void;
}

const MAX_PHOTOS = 5;
const MAX_DIMENSION = 1200;

const ORGAN_OPTIONS: Array<{
  id: PlantOrgan;
  label: string;
  short: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: 'leaf', label: 'Hoja', short: 'Hoja', icon: Leaf },
  { id: 'flower', label: 'Flor', short: 'Flor', icon: Flower2 },
  { id: 'bark', label: 'Tallo / Corteza', short: 'Tallo', icon: Trees },
  { id: 'fruit', label: 'Fruto / Semilla', short: 'Fruto', icon: Cherry },
  { id: 'habit', label: 'Planta completa', short: 'Completa', icon: Sprout },
];

const getOrganLabel = (organ: PlantOrgan): string =>
  ORGAN_OPTIONS.find((o) => o.id === organ)?.short ?? 'Auto';

const canvasToOptimizedBlob = (
  canvas: HTMLCanvasElement,
  quality = 0.82,
): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('No se pudo comprimir la fotografía.'));
      },
      'image/jpeg',
      quality,
    );
  });

const resizeImageElementToBlob = async (
  source: HTMLImageElement | HTMLVideoElement,
  rawWidth: number,
  rawHeight: number,
  canvas: HTMLCanvasElement,
  quality = 0.82,
): Promise<{ blob: Blob; previewUrl: string }> => {
  let width = rawWidth || 800;
  let height = rawHeight || 600;
  if (width > height && width > MAX_DIMENSION) {
    height = Math.round((height * MAX_DIMENSION) / width);
    width = MAX_DIMENSION;
  } else if (height > MAX_DIMENSION) {
    width = Math.round((width * MAX_DIMENSION) / height);
    height = MAX_DIMENSION;
  }
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Contexto canvas no disponible.');
  ctx.drawImage(source, 0, 0, width, height);
  const blob = await canvasToOptimizedBlob(canvas, quality);
  const previewUrl = URL.createObjectURL(blob);
  return { blob, previewUrl };
};

const dataUrlToOptimizedBlob = (
  dataUrl: string,
  canvas: HTMLCanvasElement,
): Promise<{ blob: Blob; previewUrl: string }> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async () => {
      try {
        resolve(await resizeImageElementToBlob(img, img.width, img.height, canvas, 0.82));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('No se pudo leer la imagen capturada.'));
    img.src = dataUrl;
  });

const PlantScanner: React.FC<PlantScannerProps> = ({
  onImageCapture,
  onMultiOrganCapture,
  onNameSearch: onNameSubmit,
  isProcessing,
  onCancel,
  userProfile,
  onUpdateProfile,
  setShowPricing,
  scanQuota,
  scanFeedback,
  onClearFeedback,
}) => {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photosRef = useRef<CapturedPlantPhoto[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameSearch, setNameSearch] = useState('');
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [selectedOrgan, setSelectedOrgan] = useState<PlantOrgan>('leaf');
  const [photos, setPhotos] = useState<CapturedPlantPhoto[]>([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => {
        if (p.previewUrl.startsWith('blob:')) URL.revokeObjectURL(p.previewUrl);
      });
    };
  }, []);

  const addCapturedPhoto = (blob: Blob, previewUrl: string, organ: PlantOrgan) => {
    setError(null);
    onClearFeedback?.();
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setPhotos((prev) => {
      if (prev.length >= MAX_PHOTOS) return prev;
      return [...prev, { id, organ, previewUrl, blob }];
    });
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.previewUrl.startsWith('blob:')) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const updatePhotoOrgan = (id: string, organ: PlantOrgan) => {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, organ } : p)));
  };

  const clearPhotos = () => {
    photos.forEach((p) => {
      if (p.previewUrl.startsWith('blob:')) URL.revokeObjectURL(p.previewUrl);
    });
    setPhotos([]);
  };

  const submitPhotosForAnalysis = async () => {
    if (photos.length === 0) return;
    setError(null);
    onClearFeedback?.();
    if (onMultiOrganCapture) {
      onMultiOrganCapture(photos);
      return;
    }
    // Fallback for legacy single-image handler
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      onImageCapture(base64);
    };
    reader.readAsDataURL(photos[0].blob);
  };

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

  const ensureCanvas = (): HTMLCanvasElement => {
    if (!canvasRef.current) {
      const c = document.createElement('canvas');
      canvasRef.current = c;
    }
    return canvasRef.current;
  };

  const captureNative = async (source: CameraSource) => {
    try {
      setError(null);
      onClearFeedback?.();
      const image = await CapacitorCamera.getPhoto({
        quality: 85,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source,
        correctOrientation: true,
        width: MAX_DIMENSION,
      });
      if (!image?.dataUrl) return;
      const { blob, previewUrl } = await dataUrlToOptimizedBlob(image.dataUrl, ensureCanvas());
      addCapturedPhoto(blob, previewUrl, selectedOrgan);
    } catch (err: any) {
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('cancel') || msg.includes('user cancelled')) return;
      setError('No se pudo abrir la cámara o galería nativa. Intenta nuevamente o revisa los permisos.');
    }
  };

  const startCamera = async () => {
    if (photos.length >= MAX_PHOTOS) {
      setError(`Puedes añadir máximo ${MAX_PHOTOS} vistas por análisis.`);
      return;
    }
    if (Capacitor.isNativePlatform()) {
      await captureNative(CameraSource.Camera);
      return;
    }
    try {
      setError(null);
      onClearFeedback?.();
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

  const openGallery = async () => {
    if (photos.length >= MAX_PHOTOS) {
      setError(`Puedes añadir máximo ${MAX_PHOTOS} vistas por análisis.`);
      return;
    }
    if (Capacitor.isNativePlatform()) {
      await captureNative(CameraSource.Photos);
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
    setShowCamera(false);
  };

  const capturePhoto = () => {
    setIsCapturing(true);
    setTimeout(async () => {
      try {
        if (videoRef.current) {
          const { blob, previewUrl } = await resizeImageElementToBlob(
            videoRef.current,
            videoRef.current.videoWidth,
            videoRef.current.videoHeight,
            ensureCanvas(),
            0.84,
          );
          addCapturedPhoto(blob, previewUrl, selectedOrgan);
          stopCamera();
        }
      } catch {
        setError('No se pudo capturar el fotograma. Intenta de nuevo.');
      } finally {
        setIsCapturing(false);
      }
    }, 180);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const remaining = MAX_PHOTOS - photos.length;
    const files: File[] = Array.from(fileList as ArrayLike<File>).slice(0, Math.max(remaining, 0));

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const { blob, previewUrl } = await dataUrlToOptimizedBlob(
            String(reader.result || ''),
            ensureCanvas(),
          );
          addCapturedPhoto(blob, previewUrl, selectedOrgan);
        } catch {
          setError('No se pudo procesar una de las imágenes seleccionadas.');
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  if (isProcessing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F5F5F7] text-center space-y-6">
        <div className="w-32 h-32 rounded-[32px] bg-white shadow-sm border border-black/[0.06] flex items-center justify-center">
          <Mascot variant="thinking" size={96} />
        </div>
        <div className="space-y-2 max-w-sm">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
            {t('scanner.analyzing', 'Identificando con Pl@ntNet + Gemini')}
          </h2>
          <p className="text-[14px] text-[#6E6E73]">
            {t('scanner.analyzing_desc', 'Comparando rasgos taxonómicos de los órganos capturados y consultando referencias botánicas...')}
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
  const isPro = userProfile.subscriptionStatus === 'premium' || scanQuota?.is_unlimited;
  const remainingFree = scanQuota?.remaining ?? (isPro ? null : 3);
  const dailyLimit = scanQuota?.daily_limit ?? 3;
  const isNative = Capacitor.isNativePlatform();

  return (
    <div className="space-y-6 py-2">
      <canvas ref={canvasRef} className="hidden" />

      {/* Header + Quota Pill */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
              Identificar planta
            </h1>
            <button
              type="button"
              onClick={() => !isPro && setShowPricing?.(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                isPro
                  ? 'bg-[#FBF6EB] text-[#8A651F] border-[#A67C2E]/25'
                  : remainingFree === 0
                    ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                    : 'bg-[#EAF4EE] text-[#1F6F4A] border-[#1F6F4A]/20 hover:bg-[#DDECE3]'
              }`}
            >
              {isPro ? (
                <>
                  <Crown size={12} />
                  <span>ScanHerb Pro · Ilimitado</span>
                </>
              ) : (
                <>
                  <ScanLine size={12} />
                  <span>
                    {remainingFree ?? 3} / {dailyLimit} escaneos gratis hoy
                  </span>
                </>
              )}
            </button>
          </div>
          <p className="text-[14px] sm:text-[15px] text-[#6E6E73] max-w-xl">
            Toma una o varias fotos claras (hoja, flor, tallo) para explorar su perfil botánico y usos tradicionales.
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
            placeholder="Buscar planta por nombre científico o común"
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
          <span>Buscar</span>
          <ArrowRight size={16} />
        </button>
      </form>

      {/* Real Feedback / Error Banner (Zero fake Manzanilla fallback) */}
      <AnimatePresence>
        {scanFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`p-4 rounded-2xl border flex items-start gap-3 text-left ${
              scanFeedback.type === 'QUOTA_EXCEEDED'
                ? 'bg-[#FBF6EB] border-[#A67C2E]/35 text-[#6B4E16]'
                : scanFeedback.type === 'NETWORK_OFFLINE' || scanFeedback.type === 'BACKEND_UNCONFIGURED'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-[#FFFBF0] border-amber-300 text-[#6B4E16]'
            }`}
          >
            {scanFeedback.type === 'NETWORK_OFFLINE' ? (
              <WifiOff size={18} className="shrink-0 mt-0.5" />
            ) : scanFeedback.type === 'QUOTA_EXCEEDED' ? (
              <Crown size={18} className="shrink-0 mt-0.5 text-[#A67C2E]" />
            ) : (
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            )}
            <div className="flex-1 space-y-2">
              <p className="text-[13px] font-semibold leading-snug">
                {scanFeedback.type === 'QUOTA_EXCEEDED' && 'Límite diario alcanzado (3 / 3 gratis)'}
                {scanFeedback.type === 'LOW_CONFIDENCE' &&
                  `Certeza insuficiente${typeof scanFeedback.topScore === 'number' ? ` (${Math.round(scanFeedback.topScore * 100)}%)` : ''}`}
                {scanFeedback.type === 'NOT_A_PLANT' && 'No se detectó una planta clara'}
                {scanFeedback.type === 'NETWORK_OFFLINE' && 'Sin conexión a internet'}
                {scanFeedback.type === 'BACKEND_UNCONFIGURED' && 'Backend de identificación pendiente de configurar'}
                {scanFeedback.type === 'UPSTREAM_ERROR' && 'No se pudo completar el análisis'}
              </p>
              <p className="text-[12px] leading-relaxed opacity-90">{scanFeedback.message}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {scanFeedback.type === 'QUOTA_EXCEEDED' && setShowPricing && (
                  <button
                    type="button"
                    onClick={() => setShowPricing(true)}
                    className="px-3.5 py-1.5 rounded-full bg-[#1F6F4A] text-white text-[12px] font-semibold"
                  >
                    Ver ScanHerb Pro y Founder
                  </button>
                )}
                {(scanFeedback.type === 'LOW_CONFIDENCE' || scanFeedback.type === 'NOT_A_PLANT') && (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="px-3.5 py-1.5 rounded-full bg-[#1F6F4A] text-white text-[12px] font-semibold"
                  >
                    Añadir otra vista (hoja / flor)
                  </button>
                )}
                {onClearFeedback && (
                  <button
                    type="button"
                    onClick={onClearFeedback}
                    className="px-3 py-1.5 rounded-full bg-white/80 border border-black/[0.08] text-[12px] font-medium"
                  >
                    Cerrar
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Multi-Organ Camera / Upload Card */}
      <div className="apple-card p-6 sm:p-7 flex flex-col items-center text-center space-y-5">
        {photos.length === 0 ? (
          <>
            <div className="w-20 h-20 rounded-[26px] bg-[#EAF4EE] flex items-center justify-center">
              <Mascot variant="happy" size={64} />
            </div>
            <div className="space-y-1 max-w-md">
              <h2 className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
                Escáner multi-órgano Pl@ntNet
              </h2>
              <p className="text-[13px] text-[#6E6E73]">
                Elige qué parte vas a fotografiar. Combinar hoja + flor aumenta notablemente la precisión taxonómica.
              </p>
            </div>
          </>
        ) : (
          <div className="w-full space-y-3 text-left">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#1D1D1F]">
                Vistas listas para analizar ({photos.length}/{MAX_PHOTOS})
              </h2>
              <button
                type="button"
                onClick={clearPhotos}
                className="text-[12px] font-medium text-[#6E6E73] hover:text-red-600 inline-flex items-center gap-1"
              >
                <Trash2 size={13} />
                Limpiar
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-2xl overflow-hidden bg-[#F5F5F7] border border-black/[0.07] flex flex-col"
                >
                  <div className="relative aspect-square bg-black/5">
                    <img
                      src={photo.previewUrl}
                      alt={getOrganLabel(photo.organ)}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center"
                      aria-label="Eliminar vista"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="p-2 bg-white">
                    <select
                      value={photo.organ}
                      onChange={(e) => updatePhotoOrgan(photo.id, e.target.value as PlantOrgan)}
                      className="w-full text-[12px] font-medium text-[#1D1D1F] bg-[#F5F5F7] rounded-lg px-2 py-1.5 outline-none"
                      aria-label="Órgano de la planta"
                    >
                      {ORGAN_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                      <option value="auto">Automático</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Organ Selector Chips */}
        <div className="w-full space-y-2 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86868B] text-center">
            {photos.length === 0 ? 'Selecciona la parte a capturar' : 'Añadir otra parte de la misma planta'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {ORGAN_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = selectedOrgan === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedOrgan(opt.id)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium border flex items-center gap-1.5 transition-all ${
                    active
                      ? 'bg-[#1F6F4A] text-white border-[#1F6F4A] shadow-sm'
                      : 'bg-white text-[#1D1D1F] border-black/[0.08] hover:border-[#1F6F4A]/40'
                  }`}
                >
                  <Icon size={13} />
                  <span>{opt.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="w-full max-w-md p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-[13px] text-left">
            {error}
          </div>
        )}

        {/* Capture Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
          <button
            type="button"
            onClick={startCamera}
            disabled={photos.length >= MAX_PHOTOS}
            className="apple-btn-secondary h-12 px-5 flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {photos.length > 0 ? <Plus size={17} /> : <Camera size={18} />}
            <span>
              {photos.length > 0
                ? `Foto (${getOrganLabel(selectedOrgan)})`
                : 'Usar cámara'}
            </span>
          </button>

          {isNative ? (
            <button
              type="button"
              onClick={openGallery}
              disabled={photos.length >= MAX_PHOTOS}
              className="apple-btn-secondary h-12 px-5 flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <ImageIcon size={18} />
              <span>Elegir galería</span>
            </button>
          ) : (
            <label
              className={`apple-btn-secondary h-12 px-5 flex items-center justify-center gap-2 cursor-pointer ${
                photos.length >= MAX_PHOTOS ? 'opacity-40 pointer-events-none' : ''
              }`}
            >
              <ImageIcon size={18} />
              <span>Subir foto</span>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
              />
            </label>
          )}
        </div>

        {photos.length > 0 && (
          <button
            type="button"
            onClick={submitPhotosForAnalysis}
            className="apple-btn-primary w-full max-w-md h-14 px-6 flex items-center justify-center gap-2.5 shadow-sm"
          >
            <Sparkles size={18} />
            <span>
              Analizar {photos.length === 1 ? 'foto' : `${photos.length} vistas`} con Pl@ntNet + IA
            </span>
          </button>
        )}
      </div>

      {/* Clean Start Guide */}
      <div className="apple-card p-5 sm:p-6 bg-[#EAF4EE]/45 border-[#1F6F4A]/15 text-left space-y-3">
        <div className="flex items-center gap-2 text-[#1F6F4A]">
          <Sparkles size={16} />
          <h3 className="text-[14px] font-semibold">Tu biblioteca empieza limpia</h3>
        </div>
        <p className="text-[13px] text-[#6E6E73] leading-relaxed">
          ScanHerb no precarga plantas de ejemplo ni inventa resultados cuando falla la conexión. Cada identificación se verifica con Pl@ntNet y referencias reales de PubMed y Kew Gardens.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <div className="p-3 rounded-2xl bg-white border border-black/[0.06] flex items-center gap-2.5 text-[12px] text-[#1D1D1F]">
            <Leaf size={16} className="text-[#1F6F4A] shrink-0" />
            <span>Combina hoja + flor con luz natural para máxima certeza.</span>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-black/[0.06] flex items-center gap-2.5 text-[12px] text-[#1D1D1F]">
            <Search size={16} className="text-[#1F6F4A] shrink-0" />
            <span>Si la certeza es baja, te pediremos otro ángulo antes de gastar tu cuota.</span>
          </div>
        </div>
      </div>

      <LegalDisclaimer variant="fixed" />

      {/* Web Camera Overlay */}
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
            <span className="text-[13px] font-medium text-white/95 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md">
              Encuadra: {getOrganLabel(selectedOrgan)}
            </span>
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
            <div className="w-64 h-64 sm:w-80 sm:h-80 border-2 border-white/60 rounded-[32px] pointer-events-none absolute" />
          </div>

          <div className="p-8 bg-black/90 flex items-center justify-center">
            <button
              type="button"
              onClick={capturePhoto}
              className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-95 transition-transform"
              aria-label="Capturar foto"
            >
              <span className="w-14 h-14 bg-white rounded-full" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlantScanner;
