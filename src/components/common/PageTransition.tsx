import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface PageTransitionProps {
  children: React.ReactNode;
  skipCurtain?: boolean;
}

const ZINE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function PageTransition({ children, skipCurtain = false }: PageTransitionProps) {
  const [enterCurtainDone, setEnterCurtainDone] = useState(skipCurtain);

  useEffect(() => {
    if (skipCurtain) {
      setEnterCurtainDone(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setEnterCurtainDone(true);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [skipCurtain]);

  return (
    <div className="relative">
      {/* Enter Zine Collage Curtain (sweeps clear on route entry) */}
      {!enterCurtainDone && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[65] overflow-hidden"
        >
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: '115%' }}
            transition={{ duration: 0.42, ease: ZINE_EASE }}
            onAnimationComplete={() => setEnterCurtainDone(true)}
            className="absolute inset-x-0 top-0 h-1/2 bg-[#141414] border-r-4 border-[#D4FF33] flex items-center justify-center"
          >
            <span className="-rotate-2 px-4 py-1.5 rounded-lg bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#B469FF] font-mono text-xs font-extrabold uppercase tracking-[0.22em]">
              LOADING ZINE //
            </span>
          </motion.div>
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: '120%' }}
            transition={{ duration: 0.42, delay: 0.05, ease: ZINE_EASE }}
            className="absolute inset-x-0 bottom-0 h-1/2 bg-[#D4FF33] border-t-4 border-[#141414] flex items-center justify-center"
          >
            <span className="rotate-1 px-3 py-1 rounded-md bg-[#141414] text-[#D4FF33] font-mono text-[11px] font-extrabold uppercase tracking-[0.22em]">
              ZINEBENTO STUDIO
            </span>
          </motion.div>
        </div>
      )}

      {/* Exit Zine Collage Curtain (sweeps across viewport on route leave) */}
      {!skipCurtain && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[65] overflow-hidden"
        >
          <motion.div
            initial={{ x: '-115%' }}
            animate={{ x: '-115%' }}
            exit={{ x: '0%' }}
            transition={{ duration: 0.42, ease: ZINE_EASE }}
            className="absolute inset-x-0 top-0 h-1/2 bg-[#141414] border-r-4 border-[#D4FF33] flex items-center justify-center"
          >
            <span className="-rotate-2 px-4 py-1.5 rounded-lg bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#B469FF] font-mono text-xs font-extrabold uppercase tracking-[0.22em]">
              LOADING ZINE //
            </span>
          </motion.div>
          <motion.div
            initial={{ x: '-120%' }}
            animate={{ x: '-120%' }}
            exit={{ x: '0%' }}
            transition={{ duration: 0.42, delay: 0.04, ease: ZINE_EASE }}
            className="absolute inset-x-0 bottom-0 h-1/2 bg-[#D4FF33] border-t-4 border-[#141414] flex items-center justify-center"
          >
            <span className="rotate-1 px-3 py-1 rounded-md bg-[#141414] text-[#D4FF33] font-mono text-[11px] font-extrabold uppercase tracking-[0.22em]">
              ZINEBENTO STUDIO
            </span>
          </motion.div>
        </div>
      )}

      {/* Main Route Content */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -14, scale: 0.97 }}
        transition={{ duration: 0.42, ease: ZINE_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}
