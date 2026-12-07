import React from 'react';
import { motion } from 'motion/react';
import { Briefcase, Gamepad2, Headphones, Palette, Terminal } from 'lucide-react';
import type { RichPresenceActivity, RichPresenceType } from '../../types/bento';

interface RichPresenceCardProps {
  activity: RichPresenceActivity;
  accentColor?: string;
  isLightSurface?: boolean;
}

const ACTIVITY_META: Record<
  RichPresenceType,
  { label: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  coding: { label: 'Building', Icon: Terminal },
  listening: { label: 'Listening', Icon: Headphones },
  designing: { label: 'Designing', Icon: Palette },
  gaming: { label: 'Playing', Icon: Gamepad2 },
  freelance: { label: 'Status', Icon: Briefcase },
};

export function RichPresenceCard({
  activity,
  accentColor = '#D4FF33',
  isLightSurface = false,
}: RichPresenceCardProps) {
  if (!activity.enabled) return null;

  const meta = ACTIVITY_META[activity.type] ?? ACTIVITY_META.coding;
  const Icon = meta.Icon;

  return (
    <div
      data-testid="rich-presence-card"
      className={`rounded-2xl border-2 border-[#141414] p-3.5 sm:p-4 shadow-[4px_4px_0px_#141414] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 ${
        isLightSurface ? 'bg-white text-[#141414]' : 'bg-[#1A1B1E] text-[#F4F4F2]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Icon Tile + Live Equalizer Bars */}
        <div
          style={{ backgroundColor: accentColor }}
          className="relative w-11 h-11 rounded-xl border-2 border-[#141414] text-[#141414] flex flex-col items-center justify-center shrink-0 shadow-[2px_2px_0px_#141414]"
        >
          <Icon className="w-5 h-5" />
          <div
            aria-hidden="true"
            className="absolute -bottom-1.5 -right-1.5 px-1 py-0.5 rounded-md bg-[#141414] border border-[#141414] flex items-end gap-[2px] h-4"
          >
            <motion.span
              animate={{ height: ['35%', '95%', '45%', '85%'] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
              className="w-[2.5px] rounded-full bg-[#D4FF33]"
            />
            <motion.span
              animate={{ height: ['90%', '40%', '100%', '50%'] }}
              transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut' }}
              className="w-[2.5px] rounded-full bg-[#D4FF33]"
            />
            <motion.span
              animate={{ height: ['50%', '95%', '35%', '75%'] }}
              transition={{ duration: 1.05, repeat: Infinity, ease: 'easeInOut' }}
              className="w-[2.5px] rounded-full bg-[#D4FF33]"
            />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-70">
              {meta.label}
            </span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#23A55A]" />
          </div>
          <div className="text-sm sm:text-base font-extrabold leading-tight break-words sm:truncate">
            {activity.title}
          </div>
          {activity.detail && (
            <div className="text-xs opacity-75 break-words sm:truncate mt-0.5">
              {activity.detail}
            </div>
          )}
        </div>
      </div>

      {activity.accentTag && (
        <span className="ripped-tape self-start sm:self-center shrink-0 bg-[#D4FF33] text-[#141414] border border-[#141414] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider shadow-[2px_2px_0px_#141414] -rotate-2">
          {activity.accentTag}
        </span>
      )}
    </div>
  );
}
