import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { ArrowDownRight, ArrowRight, Disc3, Sparkles } from 'lucide-react';
import { SlashLinesDoodle } from '../../assets/doodles';
import {
  ChromeStarSticker,
  PaintDripSticker,
  PixelCursorSticker,
  TripleBangSticker,
  Y2kOrbitSticker,
} from '../../assets/stickers';

interface ScrollStageDemoProps {
  onJumpToEditor: () => void;
}

const STAGE_LABELS = [
  { id: 1, title: '01 · Chaos Hook' },
  { id: 2, title: '02 · Snap to Bento' },
  { id: 3, title: '03 · Zine Stickers' },
  { id: 4, title: '04 · Live Editor' },
] as const;

export function ScrollStageDemo({ onJumpToEditor }: ScrollStageDemoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const [activeStage, setActiveStage] = useState<number>(1);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (latest < 0.25) setActiveStage(1);
    else if (latest < 0.55) setActiveStage(2);
    else if (latest < 0.8) setActiveStage(3);
    else setActiveStage(4);
  });

  // Smooth background interpolation: #141414 -> #F4F4F2 early in stage 3 (0.50 -> 0.62)
  // while snapping text color cleanly at the midpoint so text never matches mid-grey
  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.5, 0.62, 1],
    ['#141414', '#141414', '#F4F4F2', '#F4F4F2']
  );
  const textColor = useTransform(
    scrollYProgress,
    [0, 0.55, 0.56, 1],
    ['#F4F4F2', '#F4F4F2', '#141414', '#141414']
  );

  // Card 1 (Main Zine Poster): Tilted chaos -> Aligned bento -> Sticker slap
  const card1Rotate = useTransform(scrollYProgress, [0, 0.28, 0.55], [-6, 0, 0]);
  const card1X = useTransform(scrollYProgress, [0, 0.28], [-18, 0]);
  const card1Y = useTransform(scrollYProgress, [0, 0.28], [-10, 0]);

  // Card 2 (Status Note)
  const card2Rotate = useTransform(scrollYProgress, [0, 0.28, 0.55], [4.5, 0, 0]);
  const card2X = useTransform(scrollYProgress, [0, 0.28], [18, 0]);
  const card2Y = useTransform(scrollYProgress, [0, 0.28], [-6, 0]);

  // Card 3 (Vinyl Cover)
  const card3Rotate = useTransform(scrollYProgress, [0, 0.28, 0.55], [-4, 0, 0]);
  const card3X = useTransform(scrollYProgress, [0, 0.28], [6, 0]);
  const card3Y = useTransform(scrollYProgress, [0, 0.28], [8, 0]);

  // Card 4 (Synth Desk / Are.na)
  const card4Rotate = useTransform(scrollYProgress, [0, 0.28, 0.55], [6, 0, 0]);
  const card4X = useTransform(scrollYProgress, [0, 0.28], [16, 0]);
  const card4Y = useTransform(scrollYProgress, [0, 0.28], [14, 0]);

  const showStickers = activeStage >= 3;
  const showHandoff = activeStage >= 4;

  const jumpToStageProgress = (stageId: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetFraction =
      stageId === 1 ? 0.04 : stageId === 2 ? 0.36 : stageId === 3 ? 0.66 : 0.92;
    window.scrollTo({
      top: docTop + scrollable * targetFraction,
      behavior: 'smooth',
    });
  };

  const isLightStage = activeStage >= 3;

  return (
    <section
      ref={containerRef}
      id="showcase"
      aria-label="Interactive Zine-Bento showcase"
      className="relative h-[320vh]"
    >
      <motion.div
        style={{ backgroundColor, color: textColor }}
        className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-20 pb-4 sm:pb-8 px-4 sm:px-8 lg:px-12 border-b-2 border-[#141414]"
      >
        {/* Subtle dot grid texture */}
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            isLightStage ? 'bg-dot-grid opacity-50' : 'bg-dot-grid-dark opacity-35'
          }`}
          aria-hidden="true"
        />

        {/* Top Stage Stepper */}
        <div className="relative z-10 max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
            {STAGE_LABELS.map((stage) => {
              const active = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => jumpToStageProgress(stage.id)}
                  className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-bold tracking-tight transition-all whitespace-nowrap shrink-0 border-2 ${
                    active
                      ? 'bg-[#D4FF33] text-[#141414] border-[#141414] shadow-[2px_2px_0px_#141414]'
                      : isLightStage
                      ? 'bg-white/80 text-[#141414]/70 border-[#141414]/20 hover:border-[#141414]'
                      : 'bg-[#1F1F1F] text-[#F4F4F2]/75 border-[#F4F4F2]/20 hover:border-[#F4F4F2]'
                  }`}
                >
                  {stage.title}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onJumpToEditor}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[1px] active:translate-y-[1px] font-extrabold text-xs sm:text-sm transition-transform whitespace-nowrap shrink-0"
          >
            <span>Langsung Coba Editor (Tanpa Login)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Center Hero + Morphing Bento Stage */}
        <div className="relative z-10 max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-10 items-center my-auto">
          {/* Left Headline Column */}
          <div className="lg:col-span-5 flex flex-col items-start gap-2.5 sm:gap-5">
            <div className="inline-flex items-center gap-2">
              <div className="ripped-tape bg-[#B469FF] text-[#141414] border border-[#141414] px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider -rotate-2 shadow-[2px_2px_0px_#141414]">
                NO BORING LINKS
              </div>
              <SlashLinesDoodle className="w-8 h-4 sm:w-10 sm:h-5 opacity-70" />
            </div>

            <h1 className="text-3xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.05] text-balance">
              Build your corner{' '}
              <span className="font-graffiti text-[#D4FF33] bg-[#141414] px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-xl inline-block -rotate-2 border-2 border-[#D4FF33]/50 shadow-[3px_3px_0px_#B469FF]">
                today?
              </span>
            </h1>

            <p
              className={`text-xs sm:text-lg max-w-md leading-snug sm:leading-relaxed ${
                isLightStage ? 'text-[#141414]/80' : 'text-[#F4F4F2]/80'
              }`}
            >
              Arrange tactile bento tiles, slap on ripped zine stickers, preview mobile framing, and claim your{' '}
              <span className="font-bold underline decoration-[#B469FF] decoration-2 underline-offset-4">
                /@handle
              </span>{' '}
              in seconds—no account required to start building.
            </p>

            {/* Stage 4 Handoff Callout */}
            <motion.div
              initial={false}
              animate={{ opacity: showHandoff ? 1 : 0, y: showHandoff ? 0 : 18 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={`${
                showHandoff ? 'flex pointer-events-auto' : 'hidden lg:flex pointer-events-none'
              } w-full max-w-md p-3 sm:p-4 rounded-2xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414] items-center justify-between gap-3 sm:gap-4`}
            >
              <div>
                <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider">
                  Stage 4 · Ready to Edit
                </div>
                <div className="text-xs sm:text-sm font-bold">
                  Your sandbox is loaded and auto-saving below.
                </div>
              </div>
              <button
                type="button"
                onClick={onJumpToEditor}
                className="px-3 py-2 rounded-xl bg-[#141414] text-[#D4FF33] font-bold text-xs whitespace-nowrap shrink-0 hover:bg-[#242424] transition-colors"
              >
                Open Studio ↓
              </button>
            </motion.div>
          </div>

          {/* Right Morphing Bento Grid */}
          <div className="lg:col-span-7 mt-3 sm:mt-0">
            <div className="grid grid-cols-2 sm:grid-cols-4 auto-rows-[76px] sm:auto-rows-[132px] gap-2 sm:gap-3.5 max-w-2xl mx-auto">
              {/* Card 1: 2x2 Media Showcase + Paint Drip + Chrome Star */}
              <motion.div
                style={{ rotate: card1Rotate, x: card1X, y: card1Y }}
                className="relative col-span-2 row-span-2 rounded-[20px] sm:rounded-[24px] border-2 border-[#141414] bg-[#141414] shadow-[4px_4px_0px_#141414]"
              >
                <div className="relative w-full h-full overflow-hidden rounded-[18px] sm:rounded-[22px]">
                  <img
                    src="/src/assets/images/zine_risograph_poster_1796614340038.jpg"
                    alt="Risograph zine poster art"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <PaintDripSticker className="absolute top-0 inset-x-0 w-full h-6 sm:h-8 z-10" />
                </div>

                {/* Dynamic Span Tag (Stage 2) */}
                <span className="absolute top-5 left-7 sm:top-6 sm:left-9 z-20 px-2 py-0.5 rounded-md bg-[#141414]/90 text-[#D4FF33] border border-[#D4FF33]/50 text-[10px] sm:text-[11px] font-bold tabular-nums">
                  {activeStage >= 2 ? '2x2 · Bento' : '1x1 · Float'}
                </span>

                {/* Stage 3 Sticker: Chrome Star */}
                <motion.div
                  initial={false}
                  animate={{ opacity: showStickers ? 1 : 0, scale: showStickers ? 1 : 1.3 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="absolute -top-3 -left-2.5 sm:-top-4 sm:-left-3 z-20 pointer-events-none"
                >
                  <ChromeStarSticker className="w-9 h-9 sm:w-12 sm:h-12" />
                </motion.div>

                <div className="absolute bottom-2.5 left-3.5 right-3.5 sm:bottom-3.5 sm:left-4 sm:right-4 z-20 text-[#F4F4F2] flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[11px] sm:text-xs font-bold text-[#D4FF33]">Issue 07 · Risograph</div>
                    <div className="text-base sm:text-lg font-extrabold leading-tight">
                      Dissent &amp; Distortion
                    </div>
                  </div>
                  <ArrowDownRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#D4FF33]" />
                </div>
              </motion.div>

              {/* Card 2: 2x1 Note + Triple Bang */}
              <motion.div
                style={{ rotate: card2Rotate, x: card2X, y: card2Y }}
                className="relative col-span-2 row-span-1 rounded-[20px] sm:rounded-[24px] p-3 sm:p-4 bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414] flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider">
                    Status · {activeStage >= 2 ? '2x1' : 'Tile'}
                  </span>
                  <motion.div
                    initial={false}
                    animate={{ opacity: showStickers ? 1 : 0, scale: showStickers ? 1 : 1.3 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="-mt-4 -mr-2 pointer-events-none"
                  >
                    <TripleBangSticker className="w-14 h-11" />
                  </motion.div>
                </div>
                <div>
                  <div className="text-lg font-graffiti leading-tight">Open for Work</div>
                  <div className="text-xs font-bold text-[#141414]/80 truncate">
                    Art direction &amp; interactive zine builds
                  </div>
                </div>
              </motion.div>

              {/* Card 3: 1x1 Vinyl + Y2K Orbit */}
              <motion.div
                style={{ rotate: card3Rotate, x: card3X, y: card3Y }}
                className="relative col-span-1 row-span-1 rounded-[24px] bg-[#B469FF] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414]"
              >
                <div className="relative w-full h-full overflow-hidden rounded-[22px]">
                  <img
                    src="/src/assets/images/zine_vinyl_cover_1796614341889.jpg"
                    alt="Structural Echoes vinyl cover"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                </div>
                <motion.div
                  initial={false}
                  animate={{ opacity: showStickers ? 1 : 0, scale: showStickers ? 1 : 1.3 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="absolute -top-3 -left-3 z-20 pointer-events-none"
                >
                  <Y2kOrbitSticker className="w-16 h-9" />
                </motion.div>
                <div className="absolute top-2.5 right-2.5 z-10">
                  <Disc3 className="w-4 h-4 text-[#D4FF33]" />
                </div>
                <div className="absolute bottom-2.5 left-3 right-3 z-10 text-[#F4F4F2]">
                  <div className="text-xs font-extrabold leading-tight truncate">Echoes LP</div>
                </div>
              </motion.div>

              {/* Card 4: 1x1 Link + Pixel Cursor */}
              <motion.div
                style={{ rotate: card4Rotate, x: card4X, y: card4Y }}
                className="relative col-span-1 row-span-1 rounded-[24px] p-3.5 bg-[#FFFFFF] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414] flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-[#141414]/70">1x1</span>
                  <motion.div
                    initial={false}
                    animate={{ opacity: showStickers ? 1 : 0, scale: showStickers ? 1 : 1.3 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="absolute -bottom-3 -right-2 z-20 pointer-events-none"
                  >
                    <PixelCursorSticker className="w-7 h-10" />
                  </motion.div>
                </div>
                <div>
                  <div className="text-sm font-extrabold leading-tight">Are.na</div>
                  <div className="text-[11px] font-bold text-[#141414]/70">Visual Archive</div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Cue */}
        <div className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between gap-3 text-[11px] sm:text-xs font-bold opacity-80">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-[#B469FF] shrink-0" />
            <span className="truncate">
              Scroll to morph the grid
              <span className="hidden sm:inline"> · Local draft auto-saves</span>
            </span>
          </div>
          <span className="tabular-nums whitespace-nowrap shrink-0">Stage {activeStage} / 4</span>
        </div>
      </motion.div>
    </section>
  );
}
