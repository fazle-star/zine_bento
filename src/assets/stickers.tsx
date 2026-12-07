import React, { useId } from 'react';
import { CrownLimeDoodle, SmileyDoodle } from './doodles';
import type { StickerType } from '../types/bento';

export function Y2kOrbitSticker({ className = 'w-20 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none -rotate-8 ${className}`}
      aria-hidden="true"
    >
      <ellipse
        cx="60"
        cy="34"
        rx="48"
        ry="18"
        stroke="#141414"
        strokeWidth="7"
      />
      <ellipse
        cx="60"
        cy="34"
        rx="48"
        ry="18"
        stroke="#D4FF33"
        strokeWidth="3.5"
      />
      {/* Left 4-point star */}
      <path
        d="M16 14L19 21L26 24L19 27L16 34L13 27L6 24L13 21L16 14Z"
        fill="#FFFFFF"
        stroke="#141414"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Right 4-point star */}
      <path
        d="M102 34L105 41L112 44L105 47L102 54L99 47L92 44L99 41L102 34Z"
        fill="#D4FF33"
        stroke="#141414"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PixelCursorSticker({ className = 'w-8 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="crispEdges"
      className={`pointer-events-none select-none drop-shadow-[2px_2px_0px_#141414] ${className}`}
      aria-hidden="true"
    >
      {/* Stepped pixel black border */}
      <path
        d="M1 1H3V2H4V3H5V4H6V5H7V6H8V7H9V8H10V9H11V10H12V11H13V12H14V14H9V15H10V17H11V19H12V21H10V22H8V21H7V19H6V17H5V15H4V16H3V17H1V1Z"
        fill="#141414"
      />
      {/* Crisp white interior */}
      <path
        d="M2 3H3V4H4V5H5V6H6V7H7V8H8V9H9V10H10V11H11V12H12V13H8V15H9V17H10V19H11V20H9V18H8V16H7V14H6V13H5V14H4V15H3V16H2V3Z"
        fill="#FFFFFF"
      />
      {/* Gray pixel inner shadow */}
      <path d="M8 13H12V14H9V15H8V13ZM9 18H10V20H9V18Z" fill="#D1D5DB" />
    </svg>
  );
}

export function TripleBangSticker({ className = 'w-16 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <g transform="translate(3,3)">
        <text
          x="10"
          y="60"
          fontSize="58"
          fontWeight="900"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fill="#141414"
          transform="rotate(-10 24 40)"
        >
          !
        </text>
        <text
          x="36"
          y="58"
          fontSize="62"
          fontWeight="900"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fill="#141414"
          transform="rotate(2 48 40)"
        >
          !
        </text>
        <text
          x="62"
          y="60"
          fontSize="56"
          fontWeight="900"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fill="#141414"
          transform="rotate(14 72 40)"
        >
          !
        </text>
      </g>
      <g>
        <text
          x="10"
          y="60"
          fontSize="58"
          fontWeight="900"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fill="#D92626"
          stroke="#FFFFFF"
          strokeWidth="6"
          style={{ paintOrder: 'stroke fill' }}
          transform="rotate(-10 24 40)"
        >
          !
        </text>
        <text
          x="36"
          y="58"
          fontSize="62"
          fontWeight="900"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fill="#D92626"
          stroke="#FFFFFF"
          strokeWidth="6"
          style={{ paintOrder: 'stroke fill' }}
          transform="rotate(2 48 40)"
        >
          !
        </text>
        <text
          x="62"
          y="60"
          fontSize="56"
          fontWeight="900"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fill="#D92626"
          stroke="#FFFFFF"
          strokeWidth="6"
          style={{ paintOrder: 'stroke fill' }}
          transform="rotate(14 72 40)"
        >
          !
        </text>
      </g>
    </svg>
  );
}

export function HalftoneBurstSticker({ className = 'w-20 h-20' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const patRed = `burst-red-${uid}`;
  const patLime = `burst-lime-${uid}`;

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={patRed} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#141414" />
          <circle cx="4" cy="4" r="2.5" fill="#D92626" />
        </pattern>
        <pattern id={patLime} width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill="#141414" />
          <circle cx="3.5" cy="3.5" r="2.1" fill="#D4FF33" />
        </pattern>
      </defs>
      <polygon
        points="8,88 32,8 52,32"
        fill={`url(#${patRed})`}
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <polygon
        points="16,92 66,18 80,44"
        fill={`url(#${patLime})`}
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <polygon
        points="22,94 94,54 88,82"
        fill={`url(#${patRed})`}
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LilyCutoutSticker({ className = 'w-12 h-36' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none drop-shadow-[3px_3px_0px_#141414] ${className}`}
      aria-hidden="true"
    >
      {/* Vertical dark zine strip */}
      <rect x="14" y="6" width="36" height="168" rx="4" fill="#141414" stroke="#FFFFFF" strokeWidth="2.5" />

      {/* Bloom 1 (Top) */}
      <g transform="translate(32, 34)">
        <path d="M0 -24 C8 -16, 12 -6, 0 4 C-12 -6, -8 -16, 0 -24Z" fill="#FFFFFF" stroke="#141414" strokeWidth="1.8" />
        <path d="M22 -4 C14 6, 4 10, -2 2 C6 -10, 14 -10, 22 -4Z" fill="#D4D4D4" stroke="#141414" strokeWidth="1.8" />
        <path d="M-22 -4 C-14 6, -4 10, 2 2 C-6 -10, -14 -10, -22 -4Z" fill="#E5E5E5" stroke="#141414" strokeWidth="1.8" />
        <path d="M12 20 C2 16, -2 8, 0 0 C10 4, 16 12, 12 20Z" fill="#525252" stroke="#141414" strokeWidth="1.5" />
        <circle cx="0" cy="1" r="3.5" fill="#141414" />
      </g>

      {/* Bloom 2 (Middle) */}
      <g transform="translate(32, 92) rotate(-14)">
        <path d="M0 -22 C9 -14, 12 -4, 0 5 C-12 -4, -9 -14, 0 -22Z" fill="#D4D4D4" stroke="#141414" strokeWidth="1.8" />
        <path d="M23 -2 C14 7, 5 9, -2 2 C5 -9, 15 -9, 23 -2Z" fill="#FFFFFF" stroke="#141414" strokeWidth="1.8" />
        <path d="M-23 -2 C-14 7, -5 9, 2 2 C-5 -9, -15 -9, -23 -2Z" fill="#525252" stroke="#141414" strokeWidth="1.8" />
        <path d="M-12 20 C-2 15, 2 8, 0 0 C-10 4, -16 12, -12 20Z" fill="#FFFFFF" stroke="#141414" strokeWidth="1.5" />
        <circle cx="0" cy="1" r="3" fill="#141414" />
      </g>

      {/* Bloom 3 (Bottom) */}
      <g transform="translate(32, 146) rotate(12)">
        <path d="M0 -20 C8 -12, 10 -4, 0 4 C-10 -4, -8 -12, 0 -20Z" fill="#FFFFFF" stroke="#141414" strokeWidth="1.8" />
        <path d="M20 -2 C12 6, 4 8, -2 1 C4 -8, 12 -8, 20 -2Z" fill="#525252" stroke="#141414" strokeWidth="1.8" />
        <path d="M-20 -2 C-12 6, -4 8, 2 1 C-4 -8, -12 -8, -20 -2Z" fill="#D4D4D4" stroke="#141414" strokeWidth="1.8" />
        <circle cx="0" cy="1" r="3" fill="#141414" />
      </g>
    </svg>
  );
}

export function PaintDripSticker({ className = 'w-full h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 46"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M0 0 H320 V11 C308 11 304 28 296 28 C288 28 286 12 272 12 C258 12 254 39 245 39 C236 39 233 13 218 13 C202 13 199 26 190 26 C181 26 177 10 160 10 C143 10 139 42 129 42 C119 42 116 14 100 14 C85 14 82 29 73 29 C64 29 61 11 45 11 C30 11 26 35 17 35 C8 35 6 12 0 12 Z"
        fill="#D4FF33"
        stroke="#141414"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Glossy drip highlights */}
      <path d="M16 14V27" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M128 16V34" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <path d="M244 15V31" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="296" cy="21" r="2" fill="#FFFFFF" />
    </svg>
  );
}

export function ChromeStarSticker({ className = 'w-14 h-14' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `chrome-star-${uid}`;

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none drop-shadow-[3px_4px_0px_#141414] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="12" x2="108" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#9CA3AF" />
          <stop offset="52%" stopColor="#18181B" />
          <stop offset="76%" stopColor="#E5E7EB" />
          <stop offset="100%" stopColor="#52525B" />
        </linearGradient>
      </defs>
      <path
        d="M60 6 L72 48 L114 60 L72 72 L60 114 L48 72 L6 60 L48 48 Z"
        fill={`url(#${gradId})`}
        stroke="#141414"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Inner specular highlight */}
      <path
        d="M60 18 L66 52 L96 60 L66 64 L60 92 L54 64 L24 60 L54 52 Z"
        fill="#FFFFFF"
        fillOpacity="0.35"
      />
      <path d="M60 22 L63 48 L88 56" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function HalftoneCameraSticker({ className = 'w-20 h-16' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const patId = `ht-cam-${uid}`;

  return (
    <svg
      viewBox="0 0 140 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))' }}
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={patId} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#FFFFFF" />
          <circle cx="3" cy="3" r="1.9" fill="#141414" />
        </pattern>
      </defs>

      {/* Outer white die-cut paper silhouette */}
      <g stroke="#FFFFFF" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path d="M18 34 H42 L50 18 H90 L98 34 H122 V92 H18 V34 Z" fill="#FFFFFF" />
      </g>

      {/* SLR Camera Body */}
      <path
        d="M18 34 H42 L50 18 H90 L98 34 H122 V92 H18 V34 Z"
        fill={`url(#${patId})`}
        stroke="#141414"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Top metal plate */}
      <rect x="20" y="34" width="100" height="14" fill="#FFFFFF" stroke="#141414" strokeWidth="2.5" />
      <rect x="52" y="21" width="36" height="13" fill="#141414" />
      <rect x="26" y="26" width="12" height="8" rx="1.5" fill="#141414" />
      <circle cx="106" cy="28" r="4.5" fill="#D4FF33" stroke="#141414" strokeWidth="2" />

      {/* Lens barrel */}
      <circle cx="70" cy="64" r="24" fill="#FFFFFF" stroke="#141414" strokeWidth="3.5" />
      <circle cx="70" cy="64" r="18" fill={`url(#${patId})`} stroke="#141414" strokeWidth="2.5" />
      <circle cx="70" cy="64" r="10" fill="#141414" />
      <circle cx="65" cy="59" r="3" fill="#FFFFFF" />
      {/* Grip lines */}
      <path d="M24 54 V84 M29 54 V84 M34 54 V84" stroke="#141414" strokeWidth="2" />
    </svg>
  );
}

export function HalftoneHeadphonesSticker({ className = 'w-20 h-20' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const patId = `ht-hp-${uid}`;

  return (
    <svg
      viewBox="0 0 130 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))' }}
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={patId} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#FFFFFF" />
          <circle cx="2" cy="2" r="1.6" fill="#141414" />
          <circle cx="5" cy="5" r="1.3" fill="#141414" />
        </pattern>
      </defs>

      {/* Outer white die-cut border */}
      <g stroke="#FFFFFF" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path d="M26 70 C26 36, 104 36, 104 70" fill="none" />
        <rect x="16" y="64" width="22" height="40" rx="10" fill="#FFFFFF" />
        <rect x="92" y="64" width="22" height="40" rx="10" fill="#FFFFFF" />
      </g>

      {/* Headband */}
      <path
        d="M25 72 C25 32, 105 32, 105 72"
        stroke="#141414"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M25 72 C25 32, 105 32, 105 72"
        stroke={`url(#${patId})`}
        strokeWidth="7"
        strokeLinecap="round"
      />

      {/* Left Earcup */}
      <rect x="16" y="64" width="20" height="40" rx="9" fill={`url(#${patId})`} stroke="#141414" strokeWidth="3.5" />
      <rect x="33" y="68" width="7" height="32" rx="3" fill="#141414" />

      {/* Right Earcup */}
      <rect x="94" y="64" width="20" height="40" rx="9" fill={`url(#${patId})`} stroke="#141414" strokeWidth="3.5" />
      <rect x="90" y="68" width="7" height="32" rx="3" fill="#141414" />

      {/* Specular accents */}
      <circle cx="26" cy="84" r="4" fill="#B469FF" stroke="#141414" strokeWidth="1.5" />
      <circle cx="104" cy="84" r="4" fill="#B469FF" stroke="#141414" strokeWidth="1.5" />
    </svg>
  );
}

export function HandCameraSticker({ className = 'w-20 h-20' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const patId = `ht-hand-${uid}`;

  return (
    <svg
      viewBox="0 0 140 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))' }}
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={patId} width="5.5" height="5.5" patternUnits="userSpaceOnUse">
          <rect width="5.5" height="5.5" fill="#FFFFFF" />
          <circle cx="2.75" cy="2.75" r="1.8" fill="#141414" />
        </pattern>
      </defs>

      {/* Outer die-cut paper silhouette */}
      <g stroke="#FFFFFF" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path d="M22 86 L34 62 H44 L48 34 H104 L110 56 L122 64 V98 L94 114 H32 L22 86 Z" fill="#FFFFFF" />
      </g>

      {/* Rangefinder camera */}
      <rect x="40" y="34" width="66" height="44" rx="5" fill="#FFFFFF" stroke="#141414" strokeWidth="3.2" />
      <rect x="40" y="34" width="66" height="14" rx="4" fill={`url(#${patId})`} stroke="#141414" strokeWidth="2.5" />
      <rect x="82" y="38" width="16" height="6" fill="#141414" />
      <circle cx="72" cy="60" r="14" fill={`url(#${patId})`} stroke="#141414" strokeWidth="3" />
      <circle cx="72" cy="60" r="7" fill="#141414" />
      <circle cx="69" cy="57" r="2.2" fill="#FFFFFF" />

      {/* Newspaper halftone hand gripping camera */}
      <path
        d="M22 84 C26 70, 34 62, 42 62 C47 62, 48 68, 45 75 L54 78 C64 78, 72 86, 66 94 L94 86 C106 82, 118 86, 118 94 C118 102, 98 112, 80 114 H34 C24 114, 18 98, 22 84 Z"
        fill={`url(#${patId})`}
        stroke="#141414"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Index finger pressing shutter */}
      <path
        d="M52 34 C54 24, 66 24, 68 34"
        fill={`url(#${patId})`}
        stroke="#141414"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HalftonePencilSticker({ className = 'w-20 h-20' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const patId = `ht-pen-${uid}`;

  return (
    <svg
      viewBox="0 0 130 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))' }}
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={patId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#FFFFFF" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="#141414" strokeWidth="2.2" />
          <circle cx="4" cy="3" r="1.2" fill="#141414" />
        </pattern>
      </defs>

      <g transform="rotate(-35 65 65)">
        {/* White die-cut paper outline */}
        <path
          d="M22 52 H96 L118 65 L96 78 H22 C16 78, 12 72, 12 65 C12 58, 16 52, 22 52 Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinejoin="round"
        />

        {/* Eraser */}
        <rect x="14" y="53" width="16" height="24" rx="5" fill="#F45B9A" stroke="#141414" strokeWidth="3" />
        {/* Ferrule */}
        <rect x="28" y="53" width="12" height="24" fill="#D4D4D4" stroke="#141414" strokeWidth="3" />
        {/* Pencil shaft with crosshatch halftone */}
        <rect x="40" y="53" width="56" height="24" fill={`url(#${patId})`} stroke="#141414" strokeWidth="3" />
        <line x1="40" y1="65" x2="96" y2="65" stroke="#141414" strokeWidth="2" />
        {/* Sharpened wood cone & graphite tip */}
        <polygon points="96,53 118,65 96,77" fill="#FFFFFF" stroke="#141414" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="109,60 118,65 109,70" fill="#141414" />
      </g>
    </svg>
  );
}

export function ZineStickerRenderer({
  type,
  label,
  className = '',
}: {
  type: StickerType;
  label?: string;
  className?: string;
}) {
  switch (type) {
    case 'none':
      return null;
    case 'tape_purple':
      return (
        <div
          className={`pointer-events-none select-none ripped-tape bg-[#B469FF] text-[#141414] border border-[#141414] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider shadow-[2px_2px_0px_#141414] -rotate-3 ${className}`}
          aria-hidden="true"
        >
          {label ?? 'ZINE CUT'}
        </div>
      );
    case 'tape_black':
      return (
        <div
          className={`pointer-events-none select-none ripped-tape bg-[#141414] text-[#D4FF33] border border-[#D4FF33]/40 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider shadow-[2px_2px_0px_#D4FF33] rotate-2 ${className}`}
          aria-hidden="true"
        >
          {label ?? 'NO BORING LINKS'}
        </div>
      );
    case 'crown_lime':
      return (
        <div className={`pointer-events-none select-none drop-shadow-[2px_2px_0px_#141414] rotate-6 ${className}`} aria-hidden="true">
          <CrownLimeDoodle className="w-10 h-8" />
        </div>
      );
    case 'smiley':
      return (
        <div className={`pointer-events-none select-none drop-shadow-[2px_2px_0px_#141414] -rotate-6 ${className}`} aria-hidden="true">
          <SmileyDoodle className="w-9 h-9" />
        </div>
      );
    case 'y2k_orbit':
      return <Y2kOrbitSticker className={className || 'w-20 h-11'} />;
    case 'pixel_cursor':
      return <PixelCursorSticker className={className || 'w-8 h-11'} />;
    case 'triple_bang':
      return <TripleBangSticker className={className || 'w-14 h-12'} />;
    case 'halftone_burst':
      return <HalftoneBurstSticker className={className || 'w-16 h-16'} />;
    case 'lily_cutout':
      return <LilyCutoutSticker className={className || 'w-11 h-28'} />;
    case 'paint_drip':
      return <PaintDripSticker className={className || 'w-full h-8'} />;
    case 'chrome_star':
      return <ChromeStarSticker className={className || 'w-12 h-12'} />;
    case 'halftone_camera':
      return <HalftoneCameraSticker className={className || 'w-16 h-13'} />;
    case 'halftone_headphones':
      return <HalftoneHeadphonesSticker className={className || 'w-14 h-14'} />;
    case 'hand_camera':
      return <HandCameraSticker className={className || 'w-16 h-14'} />;
    case 'halftone_pencil':
      return <HalftonePencilSticker className={className || 'w-14 h-14'} />;
  }
}
