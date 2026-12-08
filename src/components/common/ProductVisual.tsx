import { useState } from 'react';
import type { ProductSilhouette } from '../../types/marketplace';

interface ProductVisualProps {
  name: string;
  imageUrl?: string;
  silhouette: ProductSilhouette;
  tint: string;
  className?: string;
  preferIllustration?: boolean;
}

function SilhouetteArtwork({
  silhouette,
  tint,
}: {
  silhouette: ProductSilhouette;
  tint: string;
}) {
  const darkInk = '#20211F';
  const stone = '#E5E0D5';

  switch (silhouette) {
    case 'headphones':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="146" rx="58" ry="10" fill={stone} />
          <path
            d="M68 100 C68 54, 172 54, 172 100"
            fill="none"
            stroke={tint}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <rect x="54" y="92" width="22" height="44" rx="10" fill={tint} />
          <rect x="164" y="92" width="22" height="44" rx="10" fill={tint} />
          <rect x="69" y="96" width="8" height="36" rx="4" fill={darkInk} opacity="0.25" />
          <rect x="163" y="96" width="8" height="36" rx="4" fill={darkInk} opacity="0.25" />
        </svg>
      );
    case 'speaker':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="46" ry="8" fill={stone} />
          <rect x="84" y="42" width="72" height="102" rx="12" fill={tint} />
          <rect x="84" y="106" width="72" height="38" rx="8" fill={darkInk} opacity="0.16" />
          <circle cx="120" cy="125" r="9" fill="#F8F7F4" opacity="0.7" />
          <line x1="94" y1="58" x2="146" y2="58" stroke="#F8F7F4" strokeWidth="2" opacity="0.4" />
          <line x1="94" y1="68" x2="146" y2="68" stroke="#F8F7F4" strokeWidth="2" opacity="0.4" />
          <line x1="94" y1="78" x2="146" y2="78" stroke="#F8F7F4" strokeWidth="2" opacity="0.4" />
          <line x1="94" y1="88" x2="146" y2="88" stroke="#F8F7F4" strokeWidth="2" opacity="0.4" />
        </svg>
      );
    case 'turntable':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="146" rx="76" ry="9" fill={stone} />
          <rect x="46" y="64" width="148" height="76" rx="4" fill={tint} />
          <circle cx="106" cy="102" r="28" fill="#20211F" />
          <circle cx="106" cy="102" r="9" fill="#E9E5DC" />
          <circle cx="106" cy="102" r="2.5" fill="#20211F" />
          <circle cx="168" cy="78" r="6" fill="#C9C5BC" />
          <line x1="168" y1="78" x2="138" y2="118" stroke="#E5E1D8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="150" rx="42" ry="7" fill={stone} />
          <rect x="96" y="140" width="48" height="8" rx="3" fill={tint} />
          <line x1="120" y1="54" x2="120" y2="140" stroke={tint} strokeWidth="5" />
          <path d="M88 64 L102 34 L138 34 L152 64 Z" fill="#EAE4D7" stroke={tint} strokeWidth="2" />
        </svg>
      );
    case 'chair':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="64" ry="8" fill={stone} />
          <path d="M74 58 L84 114 L156 114 L166 58 Z" fill={tint} opacity="0.28" />
          <path d="M74 58 L166 58" stroke={tint} strokeWidth="7" strokeLinecap="round" />
          <path d="M70 96 L170 96" stroke={tint} strokeWidth="8" strokeLinecap="round" />
          <line x1="82" y1="98" x2="72" y2="146" stroke={tint} strokeWidth="7" strokeLinecap="round" />
          <line x1="158" y1="98" x2="168" y2="146" stroke={tint} strokeWidth="7" strokeLinecap="round" />
          <rect x="82" y="96" width="76" height="16" rx="5" fill="#D9D2C4" />
        </svg>
      );
    case 'carafe':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="42" ry="8" fill={stone} />
          <path
            d="M94 52 L144 52 L154 128 C154 139 86 139 86 128 Z"
            fill={tint}
          />
          <path
            d="M146 68 C168 68 170 110 149 114"
            fill="none"
            stroke={tint}
            strokeWidth="7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'candle':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="38" ry="7" fill={stone} />
          <rect x="92" y="72" width="56" height="72" rx="4" fill={tint} opacity="0.72" />
          <rect x="113" y="48" width="14" height="84" rx="2" fill="#EDE7D8" />
          <path d="M120 32 C125 40 125 46 120 48 C115 46 115 40 120 32 Z" fill="#C99242" />
        </svg>
      );
    case 'blanket':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="146" rx="68" ry="8" fill={stone} />
          <rect x="58" y="88" width="124" height="24" rx="5" fill={tint} />
          <rect x="64" y="64" width="112" height="24" rx="5" fill={tint} opacity="0.82" />
          <rect x="70" y="112" width="100" height="24" rx="5" fill={tint} opacity="0.92" />
        </svg>
      );
    case 'sweater':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="64" ry="8" fill={stone} />
          <path
            d="M84 44 L156 44 L182 84 L162 96 L154 78 L154 140 L86 140 L86 78 L78 96 L58 84 Z"
            fill={tint}
          />
          <path d="M104 44 C110 56 130 56 136 44" fill="#F2EFE9" />
        </svg>
      );
    case 'coat':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="150" rx="60" ry="7" fill={stone} />
          <path
            d="M86 38 L154 38 L178 98 L160 104 L152 78 L152 144 L88 144 L88 78 L80 104 L62 98 Z"
            fill={tint}
          />
          <line x1="120" y1="54" x2="120" y2="144" stroke="#F8F7F4" strokeWidth="2" opacity="0.45" />
          <path d="M104 38 L120 62 L136 38" fill="none" stroke="#F8F7F4" strokeWidth="2.5" opacity="0.6" />
        </svg>
      );
    case 'tote':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="54" ry="8" fill={stone} />
          <path
            d="M96 66 C96 38 144 38 144 66"
            fill="none"
            stroke={tint}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M72 64 L168 64 L160 142 L80 142 Z" fill={tint} />
          <line x1="78" y1="84" x2="162" y2="84" stroke="#F8F7F4" strokeWidth="1.5" opacity="0.35" />
        </svg>
      );
    case 'watch':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="152" rx="38" ry="6" fill={stone} />
          <rect x="104" y="28" width="32" height="122" rx="4" fill={tint} opacity="0.8" />
          <circle cx="120" cy="90" r="30" fill={tint} stroke="#E4E1D9" strokeWidth="3" />
          <circle cx="120" cy="90" r="23" fill="#20211F" />
          <line x1="120" y1="90" x2="120" y2="75" stroke="#F8F7F4" strokeWidth="2" strokeLinecap="round" />
          <line x1="120" y1="90" x2="131" y2="96" stroke="#F8F7F4" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'wallet':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="64" ry="8" fill={stone} />
          <rect x="64" y="64" width="112" height="72" rx="8" fill={tint} />
          <path d="M64 84 L176 84" stroke="#F8F7F4" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.45" />
          <path d="M64 104 L176 104" stroke="#F8F7F4" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.45" />
        </svg>
      );
    case 'bottle':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="150" rx="34" ry="7" fill={stone} />
          <rect x="108" y="34" width="24" height="14" rx="2" fill="#B6B7B3" />
          <path
            d="M94 64 C94 52 146 52 146 64 L146 140 C146 146 94 146 94 140 Z"
            fill={tint}
          />
        </svg>
      );
    case 'serum':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="34" ry="7" fill={stone} />
          <rect x="114" y="32" width="12" height="16" rx="6" fill="#20211F" />
          <rect x="108" y="46" width="24" height="10" rx="2" fill="#B5995D" />
          <rect x="92" y="58" width="56" height="84" rx="8" fill={tint} />
          <rect x="98" y="78" width="44" height="38" rx="2" fill="#F6F4EE" />
        </svg>
      );
    case 'cream':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="146" rx="48" ry="8" fill={stone} />
          <rect x="78" y="74" width="84" height="64" rx="10" fill={tint} stroke="#D4CEC2" strokeWidth="1.5" />
          <rect x="76" y="64" width="88" height="18" rx="6" fill="#DDD6C9" />
          <rect x="94" y="94" width="52" height="24" rx="2" fill="#F8F7F4" />
        </svg>
      );
    case 'mat':
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="66" ry="8" fill={stone} />
          <rect x="54" y="88" width="132" height="44" rx="22" fill={tint} />
          <circle cx="164" cy="110" r="22" fill="#2D2F2D" />
          <circle cx="164" cy="110" r="14" fill={tint} opacity="0.6" />
        </svg>
      );
    case 'kettle':
    default:
      return (
        <svg viewBox="0 0 240 180" className="w-3/4 h-3/4" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="48" ry="8" fill={stone} />
          <path d="M84 74 L152 74 L160 140 L76 140 Z" fill={tint} />
          <path d="M80 120 C56 116 58 76 48 64" fill="none" stroke={tint} strokeWidth="6" strokeLinecap="round" />
          <path d="M154 84 C174 84 176 120 156 124" fill="none" stroke="#7E5C3E" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ProductVisual({
  name,
  imageUrl,
  silhouette,
  tint,
  className = '',
  preferIllustration = false,
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !preferIllustration && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EFECE6] ${className}`}>
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[#EFECE6] ${className}`}
      role="img"
      aria-label={name}
    >
      <div
        className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#E5E0D5]/70 to-transparent"
        aria-hidden="true"
      />
      <SilhouetteArtwork silhouette={silhouette} tint={tint} />
    </div>
  );
}
