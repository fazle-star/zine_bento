import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { toPng } from 'html-to-image';
import { QRCodeSVG } from 'qrcode.react';
import { Download, GripHorizontal, Sparkles } from 'lucide-react';
import type { ProfileHeader } from '../../types/bento';
import {
  BASE_STRAP_HEIGHT,
  computeLanyardTetherGeometry,
  DEFAULT_PROFILE_HEADER,
  PROFILE_STATUS_META,
} from '../../utils/bentoLogic';
import { ProfileMorphButton } from '../common/ProfileMorphButton';

interface LanyardProfileCardProps {
  profile: ProfileHeader;
}

export function LanyardProfileCard({ profile }: LanyardProfileCardProps) {
  const [avatarError, setAvatarError] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const exportCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  // Continuous anchor-to-slot vector geometry so the strap never detaches from the clasp
  const strapLength = useTransform([dragX, dragY], ([lx, ly]: number[]) => {
    return computeLanyardTetherGeometry(lx, ly, BASE_STRAP_HEIGHT).strapLength;
  });
  const strapAngleDeg = useTransform([dragX, dragY], ([lx, ly]: number[]) => {
    return computeLanyardTetherGeometry(lx, ly, BASE_STRAP_HEIGHT).strapAngleDeg;
  });
  const cardRotate = useTransform(dragX, [-200, 200], [10, -10]);

  const statusInfo = PROFILE_STATUS_META[profile.statusType] ?? PROFILE_STATUS_META.zine;
  const displayAvatar = avatarError
    ? DEFAULT_PROFILE_HEADER.avatarUrl
    : profile.avatarUrl || DEFAULT_PROFILE_HEADER.avatarUrl;

  const cleanHandle = (profile.handle || 'demo').trim().replace(/^@/, '') || 'demo';
  const profileShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/@${cleanHandle}`
      : `/@${cleanHandle}`;

  const handleDownloadPass = async () => {
    if (!exportCardRef.current || isDownloading) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(exportCardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#F4F4F2',
        fontEmbedCSS: '',
      });
      const link = document.createElement('a');
      link.download = `zine-pass-${cleanHandle}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // Fallback safely without throwing uncaught UI errors
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <section
      id="lanyard-pass"
      aria-label="Interactive creator lanyard ID card"
      className="relative overflow-hidden bg-[#6E35D9] text-[#141414] border-b-2 border-[#141414] pb-16 sm:pb-24 px-4 sm:px-8 select-none"
    >
      {/* Subtle Paper Grain + Dot Matrix Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-dot-grid-dark opacity-25"
        aria-hidden="true"
      />

      {/* Oversized Background Outline Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col justify-between py-6 px-4 overflow-hidden opacity-35"
      >
        <div
          className="font-display font-extrabold text-[15vw] sm:text-[11vw] leading-[0.85] tracking-tighter uppercase whitespace-nowrap text-transparent"
          style={{ WebkitTextStroke: '2px rgba(20, 20, 20, 0.38)' }}
        >
          CREATOR PASS
        </div>
        <div
          className="font-display font-extrabold text-[15vw] sm:text-[11vw] leading-[0.85] tracking-tighter uppercase whitespace-nowrap text-transparent self-end"
          style={{ WebkitTextStroke: '2px rgba(212, 255, 51, 0.36)' }}
        >
          ZINE STUDIO
        </div>
      </div>

      {/* Acid Lime Starburst & Wavy Accent Lines */}
      <svg
        viewBox="0 0 120 120"
        className="pointer-events-none absolute top-10 left-8 w-20 h-20 opacity-90 hidden sm:block"
        aria-hidden="true"
      >
        <path
          d="M60 6L71 38L104 28L82 56L114 72L79 78L86 112L58 88L32 110L38 76L6 66L38 52L20 22L50 38L60 6Z"
          fill="#D4FF33"
          stroke="#141414"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        viewBox="0 0 180 64"
        className="pointer-events-none absolute bottom-12 right-10 w-36 h-14 opacity-90 hidden md:block"
        aria-hidden="true"
      >
        <path
          d="M6 32 Q 26 6, 46 32 T 86 32 T 126 32 T 166 32"
          fill="none"
          stroke="#D4FF33"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M6 48 Q 26 22, 46 48 T 86 48 T 126 48 T 166 48"
          fill="none"
          stroke="#141414"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Editorial Intro */}
        <div className="lg:col-span-5 pt-12 sm:pt-20 lg:pt-28 text-[#F4F4F2] space-y-4 sm:space-y-5 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Press Pass</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.05] text-balance">
            Your corner, worn like a{' '}
            <span className="font-hand text-4xl sm:text-6xl text-[#D4FF33] inline-block -rotate-2">
              studio badge.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-[#F4F4F2]/90 max-w-md mx-auto lg:mx-0 leading-relaxed">
            Grab and pull the hanging pass to stretch the tethered lime strap, or morph straight
            into your Discord-style profile customizer.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1">
            <ProfileMorphButton to="/profile" label="Customize Profile" variant="dark" />

            <button
              type="button"
              onClick={() => void handleDownloadPass()}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform text-xs sm:text-sm font-extrabold whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloading ? 'Exporting...' : 'Download ID Pass'}</span>
            </button>

            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/25 text-[#F4F4F2] border border-white/25 text-xs font-bold">
              <GripHorizontal className="w-3.5 h-3.5 text-[#D4FF33]" />
              <span>Drag &amp; pull the badge →</span>
            </span>
          </div>
        </div>

        {/* Right Interactive Hanging Lanyard & Tethered Badge */}
        <div className="lg:col-span-7 relative flex flex-col items-center justify-start pb-6 sm:pb-8">
          {/* Elastic Tethered Acid-Lime Strap anchored above section top (-48px) */}
          <motion.div
            data-testid="lanyard-strap"
            aria-hidden="true"
            style={{
              height: strapLength,
              rotate: strapAngleDeg,
              transformOrigin: 'top center',
              marginLeft: '-24px',
            }}
            className="pointer-events-none absolute -top-12 left-1/2 z-10 w-12 bg-[#D4FF33] border-x-2 border-b-2 border-[#141414] shadow-[3px_3px_0px_#141414] flex flex-col items-center justify-center overflow-hidden pt-12 pb-3"
          >
            <div className="w-8 h-full border-x border-dashed border-[#141414]/45 flex items-center justify-center">
              <span className="text-[8px] font-extrabold uppercase tracking-[0.2em] -rotate-90 whitespace-nowrap text-[#141414]">
                ZINEBENTO
              </span>
            </div>
          </motion.div>

          {/* Draggable ID Card with Attached Clasp Locked to Slot */}
          <motion.div
            data-testid="lanyard-badge"
            drag
            dragConstraints={
              isMobileViewport
                ? { top: -20, bottom: 130, left: -75, right: 75 }
                : { top: -25, bottom: 170, left: -190, right: 190 }
            }
            dragElastic={0.28}
            dragSnapToOrigin
            dragTransition={{ bounceStiffness: 210, bounceDamping: 16 }}
            transition={{ type: 'spring', stiffness: 210, damping: 16, mass: 0.9 }}
            style={{
              x: dragX,
              y: dragY,
              rotate: cardRotate,
              transformOrigin: '50% -24px',
            }}
            whileHover={{ scale: 1.02 }}
            whileDrag={{ scale: 1.03, cursor: 'grabbing' }}
            className="relative z-20 mt-[126px] flex flex-col items-center cursor-grab active:cursor-grabbing"
          >
            {/* Metallic Silver Swivel Lobster Clasp Locked Inside Card Slot */}
            <svg
              viewBox="0 0 64 56"
              className="pointer-events-none w-14 h-12 absolute -top-8 left-1/2 -translate-x-1/2 z-30 drop-shadow-[2px_2px_0px_#141414]"
              aria-hidden="true"
            >
              <rect
                x="16"
                y="3"
                width="32"
                height="12"
                rx="6"
                fill="#E5E7EB"
                stroke="#141414"
                strokeWidth="3"
              />
              <rect
                x="25"
                y="13"
                width="14"
                height="10"
                rx="3"
                fill="#9CA3AF"
                stroke="#141414"
                strokeWidth="2.8"
              />
              <path
                d="M27 23 C20 26, 18 36, 22 44 C25 50, 39 50, 42 44 C46 37, 44 28, 37 23"
                fill="none"
                stroke="#141414"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M27 23 C20 26, 18 36, 22 44 C25 50, 39 50, 42 44 C46 37, 44 28, 37 23"
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M42 30 L49 27"
                stroke="#141414"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>

            {/* Cream ID Badge Card (Exportable Snapshot Target) */}
            <div
              ref={exportCardRef}
              className="w-[290px] sm:w-[320px] md:w-[340px] rounded-[22px] bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] shadow-[8px_8px_0px_#141414] p-4 sm:p-5 pt-3 space-y-3.5 sm:space-y-4"
            >
              {/* Punch Slot Cutout */}
              <div className="flex justify-center">
                <div
                  className="w-14 h-3 rounded-full bg-[#6E35D9] border-2 border-[#141414]"
                  aria-hidden="true"
                />
              </div>

              {/* Stacked Editorial Headline */}
              <div className="flex items-start justify-between gap-2">
                <div className="leading-[0.95]">
                  <div className="font-display text-lg font-extrabold tracking-tight">
                    creative
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-hand text-3xl font-bold text-[#6E35D9]">
                      digital
                    </span>
                    <span className="font-graffiti text-xl text-[#141414]">
                      builder.
                    </span>
                  </div>
                </div>

                <span className="px-2 py-1 rounded-md bg-[#141414] text-[#D4FF33] text-[10px] font-mono font-extrabold uppercase tracking-wider shrink-0">
                  PASS #07
                </span>
              </div>

              {/* Portrait Row: Mini Vertical Strip + Framed Avatar */}
              <div className="flex items-stretch gap-3">
                <div
                  className="w-8 rounded-xl bg-[#141414] text-[#F4F4F2] flex flex-col items-center justify-between py-2.5 shrink-0"
                  aria-hidden="true"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: statusInfo.color }}
                  />
                  <span className="text-[9px] font-mono font-extrabold tracking-widest uppercase -rotate-90 whitespace-nowrap">
                    @{cleanHandle}
                  </span>
                  <span className="text-[10px] font-extrabold text-[#D4FF33]">★</span>
                </div>

                <div className="relative flex-1 aspect-[4/3] rounded-2xl bg-[#D4FF33] border-2 border-[#141414] shadow-[4px_4px_0px_#141414] overflow-hidden">
                  <img
                    src={displayAvatar}
                    alt={profile.displayName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#141414]/90 text-[#F4F4F2] text-[10px] font-bold flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full inline-block"
                      style={{ backgroundColor: statusInfo.color }}
                    />
                    <span className="truncate max-w-[145px]">
                      {profile.statusText || statusInfo.label}
                    </span>
                  </span>
                </div>
              </div>

              {/* Name + Role */}
              <div className="space-y-1">
                <div className="inline-block">
                  <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight bg-[#D4FF33] px-1.5 py-0.5 rounded-md border border-[#141414]">
                    {profile.displayName}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#141414]/80 truncate">
                  {profile.role}
                </p>
              </div>

              {/* Bottom Barcode + Mini QR + Shape-Morph CTA */}
              <div className="pt-2 border-t-2 border-dashed border-[#141414]/25 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="p-1 rounded-lg bg-white border border-[#141414] shrink-0"
                    title={`QR code for ${profileShareUrl}`}
                  >
                    <QRCodeSVG
                      value={profileShareUrl}
                      size={34}
                      bgColor="#FFFFFF"
                      fgColor="#141414"
                      level="M"
                    />
                  </div>
                  <div className="space-y-1">
                    <svg viewBox="0 0 80 18" className="w-16 sm:w-20 h-4" aria-hidden="true">
                      {[0, 4, 7, 12, 15, 20, 22, 27, 31, 35, 38, 43, 47, 51, 56, 60, 63, 68, 72, 76].map(
                        (x, idx) => (
                          <rect
                            key={x}
                            x={x}
                            y="0"
                            width={idx % 3 === 0 ? 3 : 1.5}
                            height="16"
                            fill="#141414"
                          />
                        )
                      )}
                    </svg>
                    <div className="text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-wider text-[#141414]/65">
                      ZINE.PASS / @{cleanHandle}
                    </div>
                  </div>
                </div>

                <ProfileMorphButton
                  to="/profile"
                  label="Go to Profile"
                  variant="dark"
                  stopPointerPropagation
                  className="px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
