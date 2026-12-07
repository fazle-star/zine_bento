import React from 'react';

interface BrandLogoProps {
  variant?: 'web' | 'auth';
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({
  variant = 'web',
  tone = 'dark',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const isDark = tone === 'dark';
  const zFill = isDark ? '#FFFFFF' : '#141414';
  const ringStroke = '#141414';

  if (variant === 'auth') {
    const textSize =
      size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-2xl';
    return (
      <span
        className={`inline-flex items-center gap-2.5 select-none ${className}`}
      >
        <span className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#D4FF33] border-2 border-[#141414] shadow-[2px_2px_0px_#B469FF] shrink-0">
          <svg viewBox="0 0 40 32" className="w-6 h-5" aria-hidden="true">
            <path
              d="M4 6H20L9 25H21"
              stroke="#141414"
              strokeWidth="4.5"
              strokeLinecap="square"
              strokeLinejoin="miter"
              fill="none"
            />
            <circle
              cx="29"
              cy="19"
              r="6.5"
              fill="#B469FF"
              stroke="#141414"
              strokeWidth="3"
            />
            <circle cx="29" cy="19" r="2.1" fill="#141414" />
          </svg>
        </span>
        <span className="inline-flex items-baseline gap-1.5">
          <span
            className={`font-display font-extrabold tracking-tight ${textSize} ${
              isDark ? 'text-[#FFFFFF]' : 'text-[#141414]'
            }`}
          >
            ZineBento
          </span>
          <span className="px-1.5 py-0.5 rounded-md bg-[#B469FF] text-[#141414] border border-[#141414] text-[10px] font-extrabold uppercase tracking-wider leading-none">
            Studio
          </span>
        </span>
      </span>
    );
  }

  const svgSize =
    size === 'sm'
      ? 'w-11 h-7'
      : size === 'lg'
      ? 'w-20 h-12'
      : 'w-14 h-9';

  return (
    <span
      className={`inline-flex items-center gap-1.5 select-none ${className}`}
      aria-label="Zo"
    >
      <svg
        viewBox="0 0 88 54"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={svgSize}
        aria-hidden="true"
      >
        {/* Bold Geometric Z */}
        <path
          d="M6 10H38V17.5L17.5 39H39V47H5V39.5L25.5 18H6V10Z"
          fill={zFill}
          stroke={isDark ? '#141414' : '#141414'}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Acid Lime O with bold outline */}
        <circle
          cx="58"
          cy="31"
          r="15.5"
          fill="#D4FF33"
          stroke={ringStroke}
          strokeWidth="3"
        />
        <circle
          cx="58"
          cy="31"
          r="5.6"
          fill={isDark ? '#141414' : '#F4F4F2'}
          stroke={ringStroke}
          strokeWidth="2.5"
        />

        {/* Mini 4-point starburst accent */}
        <path
          d="M76 5L78.4 10.6L84 13L78.4 15.4L76 21L73.6 15.4L68 13L73.6 10.6L76 5Z"
          fill="#B469FF"
          stroke="#141414"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
