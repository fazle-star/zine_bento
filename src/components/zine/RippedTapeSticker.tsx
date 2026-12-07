import React from 'react';
import { ZineStickerRenderer } from '../../assets/stickers';
import type { StickerType } from '../../types/bento';

interface RippedTapeStickerProps {
  sticker: StickerType;
  label?: string;
  className?: string;
}

export function RippedTapeSticker({
  sticker,
  label,
  className = '',
}: RippedTapeStickerProps) {
  return <ZineStickerRenderer type={sticker} label={label} className={className} />;
}
