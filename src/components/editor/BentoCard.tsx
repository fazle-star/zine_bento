import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowUpRight,
  GripVertical,
  Image as ImageIcon,
  Link2,
  MapPin,
  Music,
  Palette,
  Pencil,
  PlayCircle,
  Sticker,
  Trash2,
} from 'lucide-react';
import type { BentoBlock, BlockSize, StickerType } from '../../types/bento';
import {
  STICKER_CATALOG,
  getCardContrastClasses,
  getFaviconUrl,
  getGridSpanClass,
  getTitleFontClass,
  sanitizeExternalUrl,
} from '../../utils/bentoLogic';
import { ZineStickerRenderer } from '../../assets/stickers';

interface BentoCardProps {
  block: BentoBlock;
  isEditable: boolean;
  isMobilePreview?: boolean;
  onResize?: (id: string, size: BlockSize) => void;
  onCycleColor?: (id: string) => void;
  onCycleSticker?: (id: string, next: StickerType) => void;
  onCycleFont?: (id: string) => void;
  onEdit?: (block: BentoBlock) => void;
  onDelete?: (id: string) => void;
  onTrackClick?: (blockId: string) => void;
}

const STICKER_ORDER: readonly StickerType[] = STICKER_CATALOG.map((item) => item.type);

const SIZE_OPTIONS: readonly BlockSize[] = ['1x1', '2x1', '1x2', '2x2'];

function getStickerPlacement(sticker: StickerType): {
  wrapperClass: string;
  stickerClass?: string;
} {
  switch (sticker) {
    case 'paint_drip':
      return {
        wrapperClass: 'absolute top-0 inset-x-0 z-20 pointer-events-none overflow-hidden rounded-t-[22px]',
        stickerClass: 'w-full h-7',
      };
    case 'pixel_cursor':
      return {
        wrapperClass: 'absolute -bottom-3 -right-2 z-20 pointer-events-none',
      };
    case 'lily_cutout':
      return {
        wrapperClass: 'absolute top-2 -right-3 z-20 pointer-events-none',
      };
    case 'halftone_burst':
      return {
        wrapperClass: 'absolute -top-4 -right-4 z-20 pointer-events-none',
      };
    default:
      return {
        wrapperClass: 'absolute -top-3 right-11 z-20 pointer-events-none',
      };
  }
}

export function BentoCard({
  block,
  isEditable,
  isMobilePreview = false,
  onResize,
  onCycleColor,
  onCycleSticker,
  onCycleFont,
  onEdit,
  onDelete,
  onTrackClick,
}: BentoCardProps) {
  const [imgError, setImgError] = useState(false);
  const [faviconError, setFaviconError] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: block.id,
    disabled: !isEditable,
  });

  const style: React.CSSProperties = isEditable
    ? {
        transform: CSS.Transform.toString(transform),
        transition,
        backgroundColor: block.color,
      }
    : {
        backgroundColor: block.color,
      };

  const spanClass = getGridSpanClass(block.size, block.type, isMobilePreview);
  const contrast = getCardContrastClasses(block.color);
  const safeUrl = sanitizeExternalUrl(block.url);
  const safeImageUrl = sanitizeExternalUrl(block.imageUrl);
  const faviconUrl = getFaviconUrl(block.url);
  const titleFontClass = getTitleFontClass(block.titleFont);
  const stickerPlacement = getStickerPlacement(block.sticker);

  const nextSticker = (): StickerType => {
    const idx = STICKER_ORDER.indexOf(block.sticker);
    return STICKER_ORDER[(idx + 1) % STICKER_ORDER.length];
  };

  // Divider rendering
  if (block.type === 'divider') {
    return (
      <div
        ref={setNodeRef}
        style={{
          ...style,
          backgroundColor: 'transparent',
        }}
        className={`${spanClass} relative flex items-center justify-between gap-4 px-5 py-4 rounded-[24px] border-2 border-dashed border-current/30 group ${
          isDragging ? 'opacity-60 z-30' : ''
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {block.sticker !== 'none' && (
            <div className="shrink-0">
              <ZineStickerRenderer
                type={block.sticker}
                label={block.subtitle || 'SECTION'}
                className={
                  block.sticker === 'paint_drip'
                    ? 'w-20 h-7'
                    : block.sticker === 'lily_cutout'
                    ? 'w-8 h-12'
                    : block.sticker === 'triple_bang'
                    ? 'w-12 h-10'
                    : undefined
                }
              />
            </div>
          )}
          <div className="min-w-0">
            <h3 className={`text-lg sm:text-xl font-extrabold leading-tight truncate ${titleFontClass}`}>
              {block.title}
            </h3>
            {block.subtitle && block.sticker === 'none' && (
              <p className="text-xs font-medium opacity-70 truncate">{block.subtitle}</p>
            )}
          </div>
        </div>

        {isEditable && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              {...attributes}
              {...listeners}
              aria-label={`Drag '${block.title}'`}
              className="p-2 rounded-lg bg-[#141414] text-[#F4F4F2] border border-[#F4F4F2]/25 cursor-grab active:cursor-grabbing"
            >
              <GripVertical className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onCycleFont?.(block.id)}
              aria-label={`Cycle font for '${block.title}'`}
              title={`Cycle font (${block.titleFont ?? 'display'})`}
              className="px-2 py-1.5 rounded-lg bg-white text-[#141414] border border-[#141414] text-xs font-extrabold hover:bg-[#D4FF33]"
            >
              Aa
            </button>
            <button
              type="button"
              onClick={() => onEdit?.(block)}
              aria-label={`Edit '${block.title}'`}
              className="p-2 rounded-lg bg-[#D4FF33] text-[#141414] border border-[#141414]"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(block.id)}
              aria-label={`Delete '${block.title}'`}
              className="p-2 rounded-lg bg-[#F45B9A] text-[#141414] border border-[#141414]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  const cardBody = (
    <>
      {/* Sticker Overlay */}
      {block.sticker !== 'none' && (
        <div className={stickerPlacement.wrapperClass}>
          <ZineStickerRenderer
            type={block.sticker}
            label={block.badgeText || 'ZINE'}
            className={stickerPlacement.stickerClass}
          />
        </div>
      )}

      {/* Media Block */}
      {block.type === 'media' && (
        <div className="relative w-full h-full overflow-hidden rounded-[22px]">
          {safeImageUrl && !imgError ? (
            <img
              src={safeImageUrl}
              alt={block.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 bg-gradient-to-br from-[#1f1f1f] to-[#2c2238] text-[#F4F4F2]">
              <ImageIcon className="w-8 h-8 text-[#D4FF33]" />
              <span className="text-xs font-bold text-center">{block.title}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-[#F4F4F2]">
            <div className="min-w-0">
              {block.badgeText && (
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#D4FF33] mb-0.5">
                  {block.badgeText}
                </div>
              )}
              <div
                className={`${
                  block.titleFont === 'hand' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                } font-extrabold leading-tight truncate ${titleFontClass}`}
              >
                {block.title}
              </div>
              {block.subtitle && (
                <div className="text-xs text-[#F4F4F2]/80 truncate mt-0.5">
                  {block.subtitle}
                </div>
              )}
            </div>
            {safeUrl && (
              <span className="w-8 h-8 rounded-full bg-[#D4FF33] text-[#141414] border border-[#141414] flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            )}
          </div>
        </div>
      )}

      {/* Smart Link Block */}
      {block.type === 'smart_link' && (
        <div className={`w-full h-full p-4 sm:p-5 flex flex-col justify-between ${contrast.text}`}>
          <div className="flex items-start justify-between gap-2">
            <div className="w-10 h-10 rounded-xl border-2 border-[#141414] bg-[#F4F4F2] flex items-center justify-center overflow-hidden shrink-0">
              {faviconUrl && !faviconError ? (
                <img
                  src={faviconUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={() => setFaviconError(true)}
                  className="w-6 h-6 object-contain"
                />
              ) : (
                <Link2 className="w-5 h-5 text-[#141414]" />
              )}
            </div>
            {safeUrl && (
              <ArrowUpRight className="w-5 h-5 opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            )}
          </div>

          <div className="min-w-0">
            <div
              className={`${
                block.titleFont === 'hand' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
              } font-extrabold leading-snug line-clamp-2 ${titleFontClass}`}
            >
              {block.title}
            </div>
            {block.subtitle && (
              <div className={`text-xs font-medium mt-1 truncate ${contrast.muted}`}>
                {block.subtitle}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Note / Status Block */}
      {block.type === 'note' && (
        <div className={`w-full h-full p-4 sm:p-5 flex flex-col justify-between ${contrast.text}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider">
              {block.badgeText || 'Studio Note'}
            </span>
            <span
              className="w-2.5 h-2.5 rounded-sm bg-current rotate-45 shrink-0"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <div
              className={`${
                block.titleFont === 'hand' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
              } font-extrabold leading-tight ${titleFontClass}`}
            >
              {block.title}
            </div>
            {block.subtitle && (
              <p className={`text-xs sm:text-sm font-medium mt-1 line-clamp-2 ${contrast.muted}`}>
                {block.subtitle}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Embed Block */}
      {block.type === 'embed' && (
        <div className={`w-full h-full p-4 sm:p-5 flex flex-col justify-between ${contrast.text}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
              {block.embedKind === 'youtube' ? (
                <PlayCircle className="w-4 h-4" />
              ) : block.embedKind === 'location' ? (
                <MapPin className="w-4 h-4" />
              ) : (
                <Music className="w-4 h-4" />
              )}
              <span>
                {block.embedKind === 'youtube'
                  ? 'YouTube'
                  : block.embedKind === 'location'
                  ? 'Location Pin'
                  : 'Spotify'}
              </span>
            </div>
            {safeUrl && <ArrowUpRight className="w-4 h-4 shrink-0" />}
          </div>

          <div className="min-w-0">
            <div
              className={`${
                block.titleFont === 'hand' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
              } font-extrabold leading-tight truncate ${titleFontClass}`}
            >
              {block.title}
            </div>
            {block.subtitle && (
              <div className={`text-xs font-medium mt-1 truncate ${contrast.muted}`}>
                {block.subtitle}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );

  if (!isEditable) {
    if (safeUrl) {
      return (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onTrackClick?.(block.id)}
          style={{ backgroundColor: block.color }}
          className={`${spanClass} group relative rounded-[24px] border-2 ${contrast.border} shadow-[4px_4px_0px_#141414] transition-transform duration-150 hover:rotate-[1.2deg] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4FF33] block`}
        >
          {cardBody}
        </a>
      );
    }
    return (
      <article
        style={{ backgroundColor: block.color }}
        className={`${spanClass} group relative rounded-[24px] border-2 ${contrast.border} shadow-[4px_4px_0px_#141414]`}
      >
        {cardBody}
      </article>
    );
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`${spanClass} group relative rounded-[24px] border-2 ${contrast.border} shadow-[4px_4px_0px_#141414] transition-transform duration-150 ${
        isDragging ? 'opacity-70 scale-[1.02] z-30 rotate-[1.5deg]' : 'hover:rotate-[0.75deg]'
      }`}
    >
      {cardBody}

      {/* Inline Editor Controls Toolbar (Visible on hover or keyboard focus-within) */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-30 flex flex-wrap items-center justify-between gap-1.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150">
        <div className="flex items-center gap-1 bg-[#141414]/92 text-[#F4F4F2] rounded-xl p-1 border border-[#F4F4F2]/20 shadow-md">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag '${block.title}'`}
            title="Drag to reorder"
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>

          {SIZE_OPTIONS.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onResize?.(block.id, sz)}
              aria-label={`Resize '${block.title}' to ${sz}`}
              className={`px-1.5 py-1 rounded-md text-[10px] font-extrabold tabular-nums transition-colors ${
                block.size === sz
                  ? 'bg-[#D4FF33] text-[#141414]'
                  : 'text-[#F4F4F2]/80 hover:bg-white/15'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-[#141414]/92 text-[#F4F4F2] rounded-xl p-1 border border-[#F4F4F2]/20 shadow-md">
          <button
            type="button"
            onClick={() => onCycleColor?.(block.id)}
            aria-label={`Cycle color for '${block.title}'`}
            title="Cycle card color"
            className="p-1.5 rounded-lg hover:bg-white/15"
          >
            <Palette className="w-3.5 h-3.5 text-[#D4FF33]" />
          </button>
          <button
            type="button"
            onClick={() => onCycleFont?.(block.id)}
            aria-label={`Cycle font for '${block.title}'`}
            title={`Cycle title font (${block.titleFont ?? 'display'})`}
            className="px-1.5 py-1 rounded-lg text-[11px] font-extrabold text-[#F4F4F2] hover:bg-white/15"
          >
            Aa
          </button>
          <button
            type="button"
            onClick={() => onCycleSticker?.(block.id, nextSticker())}
            aria-label={`Cycle sticker for '${block.title}'`}
            title="Cycle zine sticker"
            className="p-1.5 rounded-lg hover:bg-white/15"
          >
            <Sticker className="w-3.5 h-3.5 text-[#B469FF]" />
          </button>
          <button
            type="button"
            onClick={() => onEdit?.(block)}
            aria-label={`Edit '${block.title}'`}
            title="Edit block"
            className="p-1.5 rounded-lg hover:bg-white/15"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(block.id)}
            aria-label={`Delete '${block.title}'`}
            title="Delete block"
            className="p-1.5 rounded-lg hover:bg-[#F45B9A] hover:text-[#141414] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
