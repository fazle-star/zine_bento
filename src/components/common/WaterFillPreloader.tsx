import React, { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface WaterFillPreloaderProps {
  onComplete?: () => void;
}

export function WaterFillPreloader({ onComplete }: WaterFillPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const uid = useId().replace(/:/g, '');
  const clipId = `zo-water-clip-${uid}`;
  const gradId = `zo-water-grad-${uid}`;

  useEffect(() => {
    let rafId = 0;
    let finishTimer = 0;
    const durationMs = 1350;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const ratio = Math.max(0, Math.min(1, elapsed / durationMs));
      // Ease-out cubic curve so 0 -> 100 feels snappy and natural
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      const nextValue = Math.max(0, Math.min(100, Math.round(eased * 100)));
      setProgress(nextValue);

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        finishTimer = window.setTimeout(() => {
          setVisible(false);
          onComplete?.();
        }, 200);
      }
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(finishTimer);
    };
  }, [onComplete]);

  // Translate liquid wave vertically from bottom (y=156) up to top (y=-28)
  const waveOffsetY = 156 - (progress / 100) * 184;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-testid="water-fill-preloader"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[70] bg-[#141414] text-[#F4F4F2] flex flex-col items-center justify-center p-6 select-none overflow-hidden"
          role="status"
          aria-live="polite"
          aria-label={`Loading ZineBento studio ${progress}%`}
        >
          {/* Subtle dot grid backdrop */}
          <div
            className="pointer-events-none absolute inset-0 bg-dot-grid-dark opacity-30"
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-center gap-6">
            {/* Vector Zo Outline + Liquid Wave ClipPath */}
            <svg
              viewBox="0 0 240 150"
              className="w-56 sm:w-72 h-auto drop-shadow-[6px_6px_0px_#000000]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#D4FF33" />
                  <stop offset="65%" stopColor="#B469FF" />
                  <stop offset="100%" stopColor="#D4FF33" />
                </linearGradient>

                <clipPath id={clipId}>
                  {/* Stylized Z */}
                  <path d="M18 24H106V45L50 105H108V128H16V107L72 47H18V24Z" />
                  {/* Stylized O ring (outer minus inner using evenodd) */}
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M164 42C190.51 42 212 63.49 212 90C212 116.51 190.51 138 164 138C137.49 138 116 116.51 116 90C116 63.49 137.49 42 164 42ZM164 73C154.611 73 147 80.611 147 90C147 99.389 154.611 107 164 107C173.389 107 181 99.389 181 90C181 80.611 173.389 73 164 73Z"
                  />
                  {/* Starburst Spark */}
                  <path d="M212 12L218 26L232 32L218 38L212 52L206 38L192 32L206 26L212 12Z" />
                </clipPath>
              </defs>

              {/* Ghost Outline */}
              <g
                fill="#1F1F1F"
                stroke="#F4F4F2"
                strokeOpacity="0.32"
                strokeWidth="3"
                strokeLinejoin="round"
              >
                <path d="M18 24H106V45L50 105H108V128H16V107L72 47H18V24Z" />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M164 42C190.51 42 212 63.49 212 90C212 116.51 190.51 138 164 138C137.49 138 116 116.51 116 90C116 63.49 137.49 42 164 42ZM164 73C154.611 73 147 80.611 147 90C147 99.389 154.611 107 164 107C173.389 107 181 99.389 181 90C181 80.611 173.389 73 164 73Z"
                />
                <path d="M212 12L218 26L232 32L218 38L212 52L206 38L192 32L206 26L212 12Z" />
              </g>

              {/* Liquid Wave Fill inside Zo ClipPath */}
              <g clipPath={`url(#${clipId})`}>
                <g transform={`translate(0, ${waveOffsetY})`}>
                  <motion.path
                    d="M -120 12 Q -90 0 -60 12 T 0 12 T 60 12 T 120 12 T 180 12 T 240 12 T 300 12 T 360 12 V 210 H -120 Z"
                    fill={`url(#${gradId})`}
                    animate={{ x: [0, 120] }}
                    transition={{
                      duration: 1.1,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                  <motion.path
                    d="M -120 16 Q -90 26 -60 16 T 0 16 T 60 16 T 120 16 T 180 16 T 240 16 T 300 16 T 360 16 V 210 H -120 Z"
                    fill="#D4FF33"
                    fillOpacity="0.45"
                    animate={{ x: [120, 0] }}
                    transition={{
                      duration: 1.4,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                </g>
              </g>

              {/* Crisp Outer Edge Highlight */}
              <g
                fill="none"
                stroke="#F4F4F2"
                strokeOpacity="0.85"
                strokeWidth="2.5"
                strokeLinejoin="round"
              >
                <path d="M18 24H106V45L50 105H108V128H16V107L72 47H18V24Z" />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M164 42C190.51 42 212 63.49 212 90C212 116.51 190.51 138 164 138C137.49 138 116 116.51 116 90C116 63.49 137.49 42 164 42ZM164 73C154.611 73 147 80.611 147 90C147 99.389 154.611 107 164 107C173.389 107 181 99.389 181 90C181 80.611 173.389 73 164 73Z"
                />
                <path d="M212 12L218 26L232 32L218 38L212 52L206 38L192 32L206 26L212 12Z" />
              </g>
            </svg>

            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-lg bg-[#D4FF33] text-[#141414] border-2 border-[#141414] font-mono text-sm font-extrabold tabular-nums">
                {String(progress).padStart(2, '0')}%
              </span>
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F4F4F2]/75">
                Loading Zine Studio
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setVisible(false);
              onComplete?.();
            }}
            className="absolute bottom-6 right-6 px-3 py-1.5 rounded-lg border border-[#F4F4F2]/25 text-xs font-bold text-[#F4F4F2]/70 hover:text-[#D4FF33] hover:border-[#D4FF33] transition-colors"
          >
            Skip →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
