import React, { useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  HalftoneCameraSticker,
  HalftoneHeadphonesSticker,
  HalftonePencilSticker,
  HandCameraSticker,
} from '../../assets/stickers';

interface FloatingStickerLayerProps {
  visible: boolean;
}

type ReactionState = {
  hand_camera: number;
  halftone_headphones: number;
  halftone_pencil: number;
  halftone_camera: number;
};

export function FloatingStickerLayer({ visible }: FloatingStickerLayerProps) {
  const { scrollY } = useScroll();
  const parallaxSlow = useTransform(scrollY, [0, 2400], [0, -70]);
  const parallaxMedium = useTransform(scrollY, [0, 2400], [0, -110]);
  const parallaxReverse = useTransform(scrollY, [0, 2400], [0, 65]);

  const [reactions, setReactions] = useState<ReactionState>({
    hand_camera: 0,
    halftone_headphones: 0,
    halftone_pencil: 0,
    halftone_camera: 0,
  });

  const triggerReaction = (key: keyof ReactionState) => {
    setReactions((prev) => ({ ...prev, [key]: prev[key] + 1 }));
  };

  if (!visible) return null;

  return (
    <div
      data-testid="floating-sticker-layer"
      className="fixed inset-0 pointer-events-none z-30 overflow-hidden"
    >
      {/* 1. Hand Camera — Upper Right on mobile, Upper Left on desktop */}
      <motion.div
        style={{ y: parallaxSlow }}
        className="absolute top-[13%] right-2 md:top-[22%] md:right-auto md:left-10 pointer-events-auto cursor-grab active:cursor-grabbing select-none"
        drag
        dragElastic={0.2}
        whileHover={{ scale: 1.08 }}
        whileDrag={{ scale: 1.16, rotate: 0, zIndex: 50 }}
        initial={{ rotate: -8 }}
      >
        <motion.button
          type="button"
          onClick={() => triggerReaction('hand_camera')}
          aria-label="Snap hand camera sticker"
          animate={{ y: [-5, 5, -5] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative block focus-visible:outline-2 focus-visible:outline-[#D4FF33] rounded-2xl"
        >
          <HandCameraSticker className="w-12 sm:w-16 md:w-32 h-auto" />
          <AnimatePresence>
            {reactions.hand_camera > 0 && (
              <motion.span
                key={`hc-flash-${reactions.hand_camera}`}
                initial={{ scale: 0.4, opacity: 0.95 }}
                animate={{ scale: 2.2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="pointer-events-none absolute inset-0 rounded-full border-4 border-white"
              />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {reactions.hand_camera > 0 && (
              <motion.span
                key={`hc-snap-${reactions.hand_camera}`}
                initial={{ y: 4, opacity: 1, scale: 0.8 }}
                animate={{ y: -26, opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.65 }}
                className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#D4FF33] text-[#141414] border border-[#141414] text-[10px] font-extrabold tracking-wider"
              >
                SNAP!
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>

      {/* 2. Halftone Headphones — Upper Right */}
      <motion.div
        style={{ y: parallaxMedium }}
        className="absolute top-[25%] right-1 md:top-[23%] md:right-12 pointer-events-auto cursor-grab active:cursor-grabbing select-none"
        drag
        dragElastic={0.2}
        whileHover={{ scale: 1.08 }}
        whileDrag={{ scale: 1.16, rotate: 0, zIndex: 50 }}
        initial={{ rotate: 10 }}
      >
        <motion.button
          type="button"
          onClick={() => triggerReaction('halftone_headphones')}
          aria-label="Play note bounce on headphones sticker"
          animate={
            reactions.halftone_headphones > 0
              ? { y: [-5, 5, -5], scale: [1, 1.15, 1] }
              : { y: [-5, 5, -5] }
          }
          transition={{
            y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
            scale: { duration: 0.35 },
          }}
          className="relative block focus-visible:outline-2 focus-visible:outline-[#D4FF33] rounded-2xl"
        >
          <HalftoneHeadphonesSticker className="w-12 sm:w-16 md:w-32 h-auto" />
          <AnimatePresence>
            {reactions.halftone_headphones > 0 && (
              <motion.div
                key={`hp-notes-${reactions.halftone_headphones}`}
                className="pointer-events-none absolute -top-3 inset-x-0 flex justify-center gap-2"
              >
                <motion.span
                  initial={{ y: 6, opacity: 1, rotate: -10 }}
                  animate={{ y: -28, opacity: 0, rotate: -20 }}
                  transition={{ duration: 0.7 }}
                  className="text-lg font-extrabold text-[#D4FF33] drop-shadow-[1px_1px_0px_#141414]"
                >
                  ♪
                </motion.span>
                <motion.span
                  initial={{ y: 10, opacity: 1, rotate: 10 }}
                  animate={{ y: -34, opacity: 0, rotate: 24 }}
                  transition={{ duration: 0.8 }}
                  className="text-xl font-extrabold text-[#B469FF] drop-shadow-[1px_1px_0px_#141414]"
                >
                  ♫
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>

      {/* 3. Halftone Pencil — Lower Left */}
      <motion.div
        style={{ y: parallaxReverse }}
        className="absolute bottom-[3%] left-1 md:bottom-[16%] md:left-16 pointer-events-auto cursor-grab active:cursor-grabbing select-none"
        drag
        dragElastic={0.2}
        whileHover={{ scale: 1.08 }}
        whileDrag={{ scale: 1.16, rotate: 0, zIndex: 50 }}
        initial={{ rotate: 14 }}
      >
        <motion.button
          type="button"
          onClick={() => triggerReaction('halftone_pencil')}
          aria-label="Wiggle sketch pencil sticker"
          animate={
            reactions.halftone_pencil > 0
              ? { y: [-5, 5, -5], rotate: [0, -14, 14, -8, 0] }
              : { y: [-5, 5, -5] }
          }
          transition={{
            y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: 0.45 },
          }}
          className="relative block focus-visible:outline-2 focus-visible:outline-[#D4FF33] rounded-2xl"
        >
          <HalftonePencilSticker className="w-12 sm:w-16 md:w-32 h-auto" />
          <AnimatePresence>
            {reactions.halftone_pencil > 0 && (
              <motion.svg
                key={`pen-scribble-${reactions.halftone_pencil}`}
                viewBox="0 0 80 30"
                className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 w-16 h-7"
                initial={{ pathLength: 0, opacity: 1 }}
                animate={{ pathLength: 1, opacity: 0 }}
                transition={{ duration: 0.65 }}
              >
                <motion.path
                  d="M6 20 Q 20 4, 34 18 T 62 12 T 76 20"
                  fill="none"
                  stroke="#D4FF33"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.svg>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>

      {/* 4. Halftone SLR Camera — Lower Right */}
      <motion.div
        style={{ y: parallaxSlow }}
        className="absolute bottom-[3%] right-1 md:bottom-[14%] md:right-14 pointer-events-auto cursor-grab active:cursor-grabbing select-none"
        drag
        dragElastic={0.2}
        whileHover={{ scale: 1.08 }}
        whileDrag={{ scale: 1.16, rotate: 0, zIndex: 50 }}
        initial={{ rotate: -6 }}
      >
        <motion.button
          type="button"
          onClick={() => triggerReaction('halftone_camera')}
          aria-label="Snap SLR camera sticker"
          animate={{ y: [-5, 5, -5] }}
          transition={{ duration: 5.1, repeat: Infinity, ease: 'easeInOut' }}
          className="relative block focus-visible:outline-2 focus-visible:outline-[#D4FF33] rounded-2xl"
        >
          <HalftoneCameraSticker className="w-12 sm:w-16 md:w-32 h-auto" />
          <AnimatePresence>
            {reactions.halftone_camera > 0 && (
              <motion.span
                key={`cam-flash-${reactions.halftone_camera}`}
                initial={{ scale: 0.4, opacity: 0.95 }}
                animate={{ scale: 2.2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="pointer-events-none absolute inset-0 rounded-full border-4 border-white"
              />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {reactions.halftone_camera > 0 && (
              <motion.span
                key={`cam-snap-${reactions.halftone_camera}`}
                initial={{ y: 4, opacity: 1, scale: 0.8 }}
                animate={{ y: -26, opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.65 }}
                className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#D4FF33] text-[#141414] border border-[#141414] text-[10px] font-extrabold tracking-wider"
              >
                SNAP!
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>
    </div>
  );
}
