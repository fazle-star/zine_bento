import React from 'react';
import { Image, Link2, Minus, Music, StickyNote } from 'lucide-react';
import type { BlockType } from '../../types/bento';

interface AddBlockBarProps {
  onAdd: (type: BlockType) => void;
}

const BLOCK_ITEMS: Array<{
  type: BlockType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  { type: 'smart_link', label: 'Smart Link', icon: Link2, accent: 'hover:bg-[#D4FF33]' },
  { type: 'media', label: 'Media Card', icon: Image, accent: 'hover:bg-[#B469FF]' },
  { type: 'note', label: 'Status Note', icon: StickyNote, accent: 'hover:bg-[#D4FF33]' },
  { type: 'embed', label: 'Embed / Pin', icon: Music, accent: 'hover:bg-[#5CA4F5]' },
  { type: 'divider', label: 'Section Divider', icon: Minus, accent: 'hover:bg-[#F45B9A]' },
];

export function AddBlockBar({ onAdd }: AddBlockBarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Add bento block"
      className="flex flex-wrap items-center justify-center gap-2.5 p-3 rounded-[24px] bg-[#141414] text-[#F4F4F2] border-2 border-[#141414] shadow-[4px_4px_0px_#B469FF]"
    >
      <span className="text-xs font-extrabold uppercase tracking-wider px-2 text-[#D4FF33] whitespace-nowrap shrink-0">
        + Add Block
      </span>
      {BLOCK_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.type}
            type="button"
            onClick={() => onAdd(item.type)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${item.accent}`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
