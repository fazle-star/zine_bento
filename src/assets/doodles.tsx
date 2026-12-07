import React from 'react';

export function CrownLimeDoodle({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6 39L10 14L24 25L32 7L40 25L54 14L58 39H6Z"
        fill="#D4FF33"
        stroke="#141414"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <rect
        x="8"
        y="39"
        width="48"
        height="6"
        rx="2"
        fill="#141414"
      />
      <circle cx="10" cy="11" r="3.5" fill="#B469FF" stroke="#141414" strokeWidth="2.5" />
      <circle cx="32" cy="5" r="3.5" fill="#D4FF33" stroke="#141414" strokeWidth="2.5" />
      <circle cx="54" cy="11" r="3.5" fill="#F45B9A" stroke="#141414" strokeWidth="2.5" />
    </svg>
  );
}

export function SmileyDoodle({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="28"
        cy="28"
        r="24"
        fill="#D4FF33"
        stroke="#141414"
        strokeWidth="3.5"
      />
      <ellipse cx="20" cy="22" rx="3" ry="4.5" fill="#141414" />
      <ellipse cx="36" cy="22" rx="3" ry="4.5" fill="#141414" />
      <path
        d="M17 32C19.5 39 36.5 39 39 32"
        stroke="#141414"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SlashLinesDoodle({ className = 'w-12 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 24L20 4" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M26 24L34 4" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 24L48 4" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowCurvedDoodle({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 52 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 12C18 10 34 18 36 38"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M27 32L36 40L44 30"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
