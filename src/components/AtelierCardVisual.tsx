import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { AtelierMotif, Product } from '../types/store';
import { getWorkspaceAccessToken } from '../services/firebaseAuth';
import { fetchDriveImageBlobUrl } from '../services/googleWorkspace';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

function MotifIllustration({ motif }: { motif: AtelierMotif }) {
  switch (motif) {
    case 'jewellery-drop':
      return (
        <svg viewBox="0 0 180 135" className="w-40 h-32 text-[#6E2535]" fill="none" aria-hidden="true">
          <circle cx="62" cy="36" r="6" stroke="currentColor" strokeWidth="1.25" />
          <path
            d="M44 68C44 54 52 46 62 46C72 46 80 54 80 68C80 82 70 92 62 92C54 92 44 82 44 68Z"
            stroke="#9A7B4F"
            strokeWidth="1.35"
          />
          <circle cx="62" cy="68" r="10" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="52" cy="94" r="2.2" fill="#9A7B4F" />
          <circle cx="62" cy="97" r="2.5" fill="currentColor" />
          <circle cx="72" cy="94" r="2.2" fill="#9A7B4F" />

          <circle cx="118" cy="36" r="6" stroke="currentColor" strokeWidth="1.25" />
          <path
            d="M100 68C100 54 108 46 118 46C128 46 136 54 136 68C136 82 126 92 118 92C110 92 100 82 100 68Z"
            stroke="#9A7B4F"
            strokeWidth="1.35"
          />
          <circle cx="118" cy="68" r="10" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="108" cy="94" r="2.2" fill="#9A7B4F" />
          <circle cx="118" cy="97" r="2.5" fill="currentColor" />
          <circle cx="128" cy="94" r="2.2" fill="#9A7B4F" />
        </svg>
      );
    case 'dress-abaya':
      return (
        <svg viewBox="0 0 180 135" className="w-40 h-32 text-[#1C1917]" fill="none" aria-hidden="true">
          <path
            d="M78 24C82 28 98 28 102 24L122 36L134 86L122 89L114 52L118 114H62L66 52L58 89L46 86L58 36L78 24Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M74 58H106" stroke="#9A7B4F" strokeWidth="1.2" />
          <path d="M84 58L82 114M96 58L98 114" stroke="#9A7B4F" strokeWidth="0.9" strokeDasharray="3 3" />
        </svg>
      );
    case 'baby-romper':
      return (
        <svg viewBox="0 0 180 135" className="w-40 h-32 text-[#1C1917]" fill="none" aria-hidden="true">
          <path
            d="M74 30C80 36 100 36 106 30L122 40L116 58L108 54L110 92C110 102 100 108 90 108C80 108 70 102 70 92L72 54L64 58L58 40L74 30Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M74 44H106M73 49H107" stroke="#9A7B4F" strokeWidth="1" />
          <circle cx="90" cy="66" r="2.5" stroke="#6E2535" strokeWidth="1.1" />
        </svg>
      );
    case 'hijab-pleat':
      return (
        <svg viewBox="0 0 180 135" className="w-40 h-32 text-[#6E2535]" fill="none" aria-hidden="true">
          <rect x="42" y="34" width="96" height="68" rx="4" stroke="#1C1917" strokeWidth="1.2" />
          <path
            d="M42 52C64 46 82 58 104 52C118 48 128 50 138 54"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M42 68C64 62 82 74 104 68C118 64 128 66 138 70"
            stroke="#9A7B4F"
            strokeWidth="1.2"
          />
          <path
            d="M42 84C64 78 82 90 104 84C118 80 128 82 138 86"
            stroke="#1C1917"
            strokeWidth="1.1"
          />
        </svg>
      );
    case 'shari-katan':
      return (
        <svg viewBox="0 0 180 135" className="w-40 h-32 text-[#9A7B4F]" fill="none" aria-hidden="true">
          <rect x="38" y="30" width="104" height="75" stroke="#1C1917" strokeWidth="1.2" />
          <rect x="46" y="38" width="88" height="59" stroke="currentColor" strokeWidth="1.1" />
          <path
            d="M66 56L74 48L82 56L74 64L66 56ZM98 56L106 48L114 56L106 64L98 56ZM82 76L90 68L98 76L90 84L82 76Z"
            stroke="#6E2535"
            strokeWidth="1.15"
          />
        </svg>
      );
  }
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [imgSrc, setImgSrc] = useState<string>(product.image ?? '');
  const [fallbackStep, setFallbackStep] = useState<number>(0);

  useEffect(() => {
    setImgSrc(product.image ?? '');
    setFallbackStep(0);
  }, [product.image, product.driveFileId]);

  const handleImgError = async () => {
    if (product.driveFileId && fallbackStep === 0) {
      setFallbackStep(1);
      setImgSrc(`https://drive.google.com/thumbnail?id=${product.driveFileId}&sz=w1000`);
      return;
    }

    if (product.driveFileId && fallbackStep === 1) {
      setFallbackStep(2);
      const token = getWorkspaceAccessToken();
      if (token) {
        try {
          const blobUrl = await fetchDriveImageBlobUrl(token, product.driveFileId);
          setImgSrc(blobUrl);
          return;
        } catch {
          // Fall through to SVG card
        }
      }
    }

    setFallbackStep(3);
  };

  if (imgSrc && fallbackStep < 3) {
    return (
      <div className={`relative w-full aspect-[4/3] overflow-hidden bg-[#F3EFEA] ${className}`}>
        <img
          src={imgSrc}
          alt={`${product.name} — ${product.material}`}
          referrerPolicy="no-referrer"
          onError={handleImgError}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#F7F3ED] via-[#F2ECE3] to-[#EAE2D6] border border-[#E5DFD7] flex flex-col items-center justify-between p-5 ${className}`}
    >
      <div className="w-full flex items-center justify-between text-[11px] tracking-[0.06em] text-[#6B6560]">
        <span>আর্টিসান সংস্করণ</span>
        <span>{product.category}</span>
      </div>

      <div className="my-auto flex flex-col items-center justify-center">
        {product.motif ? (
          <MotifIllustration motif={product.motif} />
        ) : (
          <Sparkles className="w-8 h-8 text-[#9A7B4F]" aria-hidden="true" />
        )}
      </div>

      <div className="w-full flex items-center justify-between pt-2 border-t border-[#E5DFD7]/80">
        <span className="text-[11px] text-[#6B6560] truncate pr-2">{product.material}</span>
        {product.swatches && product.swatches.length > 0 && (
          <div className="flex items-center gap-1.5 shrink-0" aria-label="উপলব্ধ রঙের ধরন">
            {product.swatches.map((hex) => (
              <span
                key={hex}
                className="w-3 h-3 rounded-full border border-black/15"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
