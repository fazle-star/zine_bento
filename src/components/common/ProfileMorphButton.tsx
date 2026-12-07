import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface PortalRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface ProfileMorphButtonProps {
  to?: string;
  label: string;
  variant?: 'dark' | 'lime' | 'nav';
  className?: string;
  stopPointerPropagation?: boolean;
}

export function ProfileMorphButton({
  to = '/profile',
  label,
  variant = 'dark',
  className = '',
  stopPointerPropagation = false,
}: ProfileMorphButtonProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const buttonRef = useRef<HTMLAnchorElement | null>(null);
  const [portalRect, setPortalRect] = useState<PortalRect | null>(null);
  const [portalFading, setPortalFading] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
      timersRef.current = [];
    };
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();

    if (location.pathname === to) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (portalRect) return;

    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) {
      navigate(to);
      return;
    }

    setPortalFading(false);
    setPortalRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });

    const navTimer = window.setTimeout(() => {
      navigate(to, { state: { fromMorphPortal: true } });
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      setPortalFading(true);
    }, 300);

    const cleanupTimer = window.setTimeout(() => {
      setPortalRect(null);
      setPortalFading(false);
    }, 640);

    timersRef.current.push(navTimer, cleanupTimer);
  };

  const baseToneClasses =
    variant === 'nav'
      ? 'px-3.5 py-1.5 text-xs font-extrabold bg-white/10 text-[#F4F4F2] border-2 border-white/25 hover:border-[#141414] shadow-[2px_2px_0px_#141414]'
      : variant === 'lime'
      ? 'px-5 py-3 text-sm font-extrabold bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414]'
      : 'px-4 py-2.5 text-xs sm:text-sm font-extrabold bg-[#141414] text-[#D4FF33] border-2 border-[#141414] shadow-[4px_4px_0px_#141414]';

  const sweepFillColor = variant === 'lime' ? 'bg-[#B469FF]' : 'bg-[#D4FF33]';
  const hoverTextClass =
    variant === 'lime' ? 'group-hover:text-[#141414]' : 'group-hover:text-[#141414]';

  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 900;

  return (
    <>
      <motion.a
        ref={buttonRef}
        href={to}
        onClick={handleClick}
        onPointerDown={
          stopPointerPropagation ? (e) => e.stopPropagation() : undefined
        }
        initial="idle"
        whileHover="hovered"
        whileTap="tapped"
        variants={{
          idle: {
            borderRadius: '999px',
            scale: 1,
            rotate: 0,
          },
          hovered: {
            borderRadius: '18px 6px 18px 6px',
            scale: 1.04,
            rotate: -1.5,
          },
          tapped: {
            borderRadius: '10px',
            scale: 0.95,
            rotate: 0,
          },
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
        className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap shrink-0 cursor-pointer select-none ${baseToneClasses} ${className}`}
      >
        {/* Sweeping Acid Lime / Violet liquid fill */}
        <motion.span
          aria-hidden="true"
          variants={{
            idle: { x: '-102%' },
            hovered: { x: '0%' },
            tapped: { x: '0%' },
          }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-none absolute inset-0 ${sweepFillColor}`}
        />

        <span className={`relative z-10 transition-colors duration-200 ${hoverTextClass}`}>
          {label}
        </span>

        <motion.span
          aria-hidden="true"
          variants={{
            idle: { rotate: 0 },
            hovered: { rotate: 45 },
            tapped: { rotate: 45 },
          }}
          transition={{ type: 'spring', stiffness: 380, damping: 20 }}
          className={`relative z-10 inline-flex items-center justify-center transition-colors duration-200 ${hoverTextClass}`}
        >
          <ArrowUpRight className="w-4 h-4" />
        </motion.span>
      </motion.a>

      {portalRect &&
        typeof document !== 'undefined' &&
        createPortal(
          <motion.div
            data-testid="profile-morph-portal"
            aria-hidden="true"
            initial={{
              top: portalRect.top,
              left: portalRect.left,
              width: portalRect.width,
              height: portalRect.height,
              borderRadius: '999px',
              opacity: 1,
            }}
            animate={
              portalFading
                ? {
                    top: 0,
                    left: 0,
                    width: viewportWidth,
                    height: viewportHeight,
                    borderRadius: '0px',
                    opacity: 0,
                  }
                : {
                    top: [portalRect.top, 16, 0],
                    left: [portalRect.left, 16, 0],
                    width: [portalRect.width, Math.max(portalRect.width, viewportWidth - 32), viewportWidth],
                    height: [portalRect.height, Math.max(portalRect.height, viewportHeight - 32), viewportHeight],
                    borderRadius: ['999px', '28px', '0px'],
                    opacity: 1,
                  }
            }
            transition={{ duration: portalFading ? 0.28 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundImage: 'linear-gradient(135deg, #D4FF33 0%, #B469FF 48%, #6E35D9 100%)',
            }}
            className="pointer-events-none fixed z-[80] border-2 border-[#141414] flex items-center justify-center overflow-hidden"
          >
            <span className="px-4 py-1.5 rounded-xl bg-[#141414] text-[#D4FF33] border-2 border-[#141414] font-mono text-xs font-extrabold uppercase tracking-[0.2em]">
              Opening Profile Studio →
            </span>
          </motion.div>,
          document.body
        )}
    </>
  );
}
