import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Minus, Plus, RotateCcw, RotateCw, Sparkles, Trash2 } from 'lucide-react';
import type { FreeformSticker, StickerType } from '../../types/bento';
import { STICKER_BOMB_PALETTE } from '../../utils/bentoLogic';
import { ZineStickerRenderer } from '../../assets/stickers';

interface StickerBombLayerProps {
  stickers: FreeformSticker[];
  isEditMode: boolean;
  selectedStickerType: StickerType;
  onSelectStickerType?: (type: StickerType) => void;
  onChangeStickers?: (next: FreeformSticker[]) => void;
  onDoneEditing?: () => void;
}

export function StickerBombLayer({
  stickers,
  isEditMode,
  selectedStickerType,
  onSelectStickerType,
  onChangeStickers,
  onDoneEditing,
}: StickerBombLayerProps) {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditMode || !onChangeStickers || !layerRef.current) return;
    if ((e.target as HTMLElement).closest('[data-sticker-item="true"]')) return;
    if ((e.target as HTMLElement).closest('[data-sticker-toolbar="true"]')) return;
    if (stickers.length >= 24) return;

    const rect = layerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const xPercent = Math.max(
      4,
      Math.min(96, Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10)
    );
    const yPercent = Math.max(
      6,
      Math.min(94, Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10)
    );

    const newSticker: FreeformSticker = {
      id: `stk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      type: selectedStickerType,
      xPercent,
      yPercent,
      scale: 1,
      rotation: Math.round((Math.random() - 0.5) * 20),
    };

    onChangeStickers([...stickers, newSticker]);
    setActiveId(newSticker.id);
  };

  const updateSticker = (id: string, patch: Partial<FreeformSticker>) => {
    if (!onChangeStickers) return;
    onChangeStickers(
      stickers.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const deleteSticker = (id: string) => {
    if (!onChangeStickers) return;
    onChangeStickers(stickers.filter((s) => s.id !== id));
    if (activeId === id) setActiveId(null);
  };

  return (
    <div
      ref={layerRef}
      data-testid="sticker-bomb-layer"
      onClick={handleCanvasClick}
      className={`absolute inset-0 z-30 ${
        isEditMode ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
      }`}
    >
      {/* Floating Palette & Stamp Instruction Banner in Sticker Bomb Mode */}
      {isEditMode && (
        <div
          data-sticker-toolbar="true"
          className="sticky top-20 mx-auto max-w-xl px-3 pt-3 z-40 pointer-events-auto"
        >
          <div className="rounded-2xl bg-[#141414]/95 text-[#F4F4F2] border-2 border-[#D4FF33] shadow-[4px_4px_0px_#141414] p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#D4FF33]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sticker Bomb Mode · Tap card to stamp ({stickers.length}/24)</span>
              </div>
              {onDoneEditing && (
                <button
                  type="button"
                  onClick={onDoneEditing}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D4FF33] text-[#141414] text-[11px] font-extrabold"
                >
                  <Check className="w-3 h-3" />
                  <span>Done</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {STICKER_BOMB_PALETTE.map((item) => {
                const selected = selectedStickerType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => onSelectStickerType?.(item.type)}
                    aria-label={`Select ${item.label} sticker`}
                    aria-pressed={selected}
                    className={`shrink-0 flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-xl border text-[10px] font-bold transition-colors ${
                      selected
                        ? 'bg-[#D4FF33] text-[#141414] border-[#141414]'
                        : 'bg-white/10 text-[#F4F4F2] border-white/20 hover:bg-white/20'
                    }`}
                  >
                    <ZineStickerRenderer type={item.type} className="w-7 h-7" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Placed Freeform Stickers */}
      {stickers.map((sticker) => {
        const isSelected = isEditMode && activeId === sticker.id;
        return (
          <motion.div
            key={sticker.id}
            data-sticker-item="true"
            data-testid={`freeform-sticker-${sticker.id}`}
            drag={isEditMode}
            dragMomentum={false}
            dragConstraints={layerRef}
            onDragEnd={(_, info) => {
              if (!isEditMode || !layerRef.current) return;
              const rect = layerRef.current.getBoundingClientRect();
              if (rect.width <= 0 || rect.height <= 0) return;
              const nextX = Math.max(
                4,
                Math.min(
                  96,
                  Math.round(
                    (sticker.xPercent + (info.offset.x / rect.width) * 100) * 10
                  ) / 10
                )
              );
              const nextY = Math.max(
                6,
                Math.min(
                  94,
                  Math.round(
                    (sticker.yPercent + (info.offset.y / rect.height) * 100) * 10
                  ) / 10
                )
              );
              updateSticker(sticker.id, { xPercent: nextX, yPercent: nextY });
            }}
            onClick={(e) => {
              if (!isEditMode) return;
              e.stopPropagation();
              setActiveId(sticker.id);
            }}
            style={{
              left: `${sticker.xPercent}%`,
              top: `${sticker.yPercent}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 select-none ${
              isEditMode
                ? 'pointer-events-auto cursor-grab active:cursor-grabbing'
                : 'pointer-events-none'
            } ${isSelected ? 'z-40' : 'z-30'}`}
          >
            <div
              style={{
                transform: `scale(${sticker.scale}) rotate(${sticker.rotation}deg)`,
              }}
              className={`rounded-xl p-1 transition-shadow ${
                isSelected ? 'ring-2 ring-[#D4FF33] bg-black/25' : ''
              }`}
            >
              <ZineStickerRenderer type={sticker.type} className="w-12 h-12 sm:w-14 sm:h-14" />
            </div>

            {isSelected && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-1 flex items-center justify-center gap-1 px-1.5 py-1 rounded-xl bg-[#141414] text-[#F4F4F2] border border-[#D4FF33] shadow-[2px_2px_0px_#141414]"
              >
                <button
                  type="button"
                  onClick={() =>
                    updateSticker(sticker.id, { rotation: sticker.rotation - 15 })
                  }
                  aria-label="Rotate sticker left 15 degrees"
                  className="p-1 rounded hover:bg-white/15"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateSticker(sticker.id, { rotation: sticker.rotation + 15 })
                  }
                  aria-label="Rotate sticker right 15 degrees"
                  className="p-1 rounded hover:bg-white/15"
                >
                  <RotateCw className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateSticker(sticker.id, {
                      scale: Math.max(0.5, Math.round((sticker.scale - 0.15) * 100) / 100),
                    })
                  }
                  aria-label="Shrink sticker"
                  className="p-1 rounded hover:bg-white/15"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateSticker(sticker.id, {
                      scale: Math.min(2.2, Math.round((sticker.scale + 0.15) * 100) / 100),
                    })
                  }
                  aria-label="Enlarge sticker"
                  className="p-1 rounded hover:bg-white/15"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteSticker(sticker.id)}
                  aria-label="Delete placed sticker"
                  className="p-1 rounded text-red-400 hover:bg-red-500/20"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
