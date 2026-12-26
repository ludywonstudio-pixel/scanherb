import React, { useEffect, useState } from 'react';
import { BadgeCheck, ExternalLink, Leaf, X } from 'lucide-react';
import {
  VerifiedPlantPhoto,
  getSyncVerifiedPlantPhoto,
  resolveVerifiedPlantPhoto,
} from '../services/plantImageService';

interface VerifiedPlantImageProps {
  commonName: string;
  scientificName: string;
  customUrl?: string;
  alt?: string;
  className?: string;
  showBadge?: boolean;
  badgePosition?: 'bottom-left' | 'bottom-right' | 'top-right';
  iconSize?: number;
}

const VerifiedPlantImage: React.FC<VerifiedPlantImageProps> = ({
  commonName,
  scientificName,
  customUrl,
  alt,
  className = 'w-full h-full object-cover',
  showBadge = false,
  badgePosition = 'bottom-right',
  iconSize = 24,
}) => {
  const isCustomValid =
    !!customUrl && customUrl.trim() !== '' && !customUrl.startsWith('data:image/svg');

  const [photo, setPhoto] = useState<VerifiedPlantPhoto | null>(() =>
    isCustomValid ? null : getSyncVerifiedPlantPhoto(commonName, scientificName)
  );
  const [imgFailed, setImgFailed] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    if (isCustomValid) {
      setPhoto(null);
      return;
    }
    const sync = getSyncVerifiedPlantPhoto(commonName, scientificName);
    if (sync) {
      setPhoto(sync);
      return;
    }
    let cancelled = false;
    resolveVerifiedPlantPhoto(commonName, scientificName).then((resolved) => {
      if (!cancelled) setPhoto(resolved);
    });
    return () => {
      cancelled = true;
    };
  }, [commonName, scientificName, isCustomValid]);

  const src = isCustomValid ? customUrl! : photo?.url || '';
  const showPhoto = Boolean(src && !imgFailed);

  const badgePosClass =
    badgePosition === 'bottom-left'
      ? 'bottom-3 left-3'
      : badgePosition === 'top-right'
      ? 'top-3 right-3'
      : 'bottom-3 right-3';

  return (
    <div className="relative w-full h-full bg-[#EAF4EE] flex items-center justify-center overflow-hidden">
      {showPhoto ? (
        <img
          src={src}
          alt={alt || `${commonName} (${scientificName})`}
          className={className}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-[#EAF4EE] to-[#DCEBE2] text-[#1F6F4A]/55 p-2 text-center">
          <Leaf size={iconSize} />
          {showBadge && (
            <span className="text-[11px] font-medium text-[#1F6F4A]/80">
              Sin foto verificada
            </span>
          )}
        </div>
      )}

      {showBadge && photo && showPhoto && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowInfo((prev) => !prev);
            }}
            className={`absolute ${badgePosClass} z-20 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-medium flex items-center gap-1 hover:bg-black/70 transition-colors`}
            title="Ver verificación y licencia"
          >
            <BadgeCheck size={13} className="text-emerald-300 shrink-0" />
            <span>Foto botánica verificada • {photo.license}</span>
          </button>

          {showInfo && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                setShowInfo(false);
              }}
              className="fixed inset-0 z-[520] bg-black/30 backdrop-blur-[2px] flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-black/[0.06] text-left space-y-2.5 text-[#1D1D1F]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-semibold flex items-center gap-1.5 text-[#1F6F4A]">
                      <BadgeCheck size={16} /> Especie verificada
                    </p>
                    <p className="text-[13px] italic botanical-font text-[#6E6E73] mt-0.5">
                      {photo.scientificName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowInfo(false)}
                    className="w-8 h-8 rounded-full bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F] flex items-center justify-center"
                    aria-label="Cerrar información de foto"
                  >
                    <X size={15} />
                  </button>
                </div>
                <p className="text-[13px] text-[#6E6E73] leading-relaxed">
                  Fotografía real de la planta con licencia libre para uso comercial:{' '}
                  <strong className="text-[#1D1D1F]">{photo.license}</strong>
                  {photo.author ? ` • Autor: ${photo.author}` : ''}.
                </p>
                <a
                  href={photo.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1F6F4A] hover:underline"
                >
                  Ver fuente en Wikimedia Commons <ExternalLink size={13} />
                </a>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default VerifiedPlantImage;
