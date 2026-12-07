import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type {
  BentoBlock,
  BlockSize,
  CardColor,
  StickerType,
  TitleFont,
} from '../../types/bento';
import {
  CARD_COLORS,
  STICKER_CATALOG,
  sanitizeExternalUrl,
} from '../../utils/bentoLogic';
import { ZineStickerRenderer } from '../../assets/stickers';

interface BlockEditModalProps {
  block: BentoBlock | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<BentoBlock>) => void;
}

const PRESET_IMAGES = [
  {
    label: 'Risograph Zine',
    url: '/src/assets/images/zine_risograph_poster_1796614340038.jpg',
  },
  {
    label: 'Synth Desk',
    url: '/src/assets/images/zine_synth_desk_1796614340427.jpg',
  },
  {
    label: 'Vinyl Cover',
    url: '/src/assets/images/zine_vinyl_cover_1796614341889.jpg',
  },
  {
    label: 'Studio Portrait',
    url: '/src/assets/images/zine_creator_avatar_1796614340068.jpg',
  },
] as const;

const TITLE_FONT_OPTIONS: ReadonlyArray<{
  value: TitleFont;
  label: string;
  previewClass: string;
}> = [
  { value: 'display', label: 'Display', previewClass: 'font-display font-extrabold' },
  { value: 'hand', label: 'Hand', previewClass: 'font-hand text-base' },
  { value: 'graffiti', label: 'Graffiti', previewClass: 'font-graffiti' },
];

export function BlockEditModal({ block, onClose, onSave }: BlockEditModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [url, setUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [badgeText, setBadgeText] = useState('');
  const [size, setSize] = useState<BlockSize>('1x1');
  const [color, setColor] = useState<CardColor>('#FFFFFF');
  const [sticker, setSticker] = useState<StickerType>('none');
  const [titleFont, setTitleFont] = useState<TitleFont>('display');
  const [embedKind, setEmbedKind] = useState<'spotify' | 'youtube' | 'location'>('spotify');
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    if (!block) return;
    setTitle(block.title);
    setSubtitle(block.subtitle ?? '');
    setUrl(block.url ?? '');
    setImageUrl(block.imageUrl ?? '');
    setBadgeText(block.badgeText ?? '');
    setSize(block.size);
    setColor(block.color);
    setSticker(block.sticker);
    setTitleFont(block.titleFont ?? 'display');
    setEmbedKind(block.embedKind ?? 'spotify');
    setUrlError(null);
  }, [block]);

  useEffect(() => {
    if (!block) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [block, onClose]);

  if (!block) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (url.trim() && !sanitizeExternalUrl(url)) {
      setUrlError('Please enter a valid http(s) URL.');
      return;
    }

    if (imageUrl.trim() && !sanitizeExternalUrl(imageUrl)) {
      setUrlError('Please enter a valid image URL or pick a studio preset.');
      return;
    }

    onSave(block.id, {
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      url: url.trim() ? sanitizeExternalUrl(url) : undefined,
      imageUrl: imageUrl.trim() ? sanitizeExternalUrl(imageUrl) : undefined,
      badgeText: badgeText.trim() || undefined,
      size,
      color,
      sticker,
      titleFont,
      embedKind: block.type === 'embed' ? embedKind : undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-block-title"
    >
      <div className="w-full max-w-xl rounded-[24px] bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] shadow-[6px_6px_0px_#141414] p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#6D28D9]">
              Edit {block.type.replace('_', ' ')} Block
            </div>
            <h2 id="edit-block-title" className="text-xl font-extrabold tracking-tight">
              Customize Tile
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="p-2 rounded-xl border-2 border-[#141414] bg-white hover:bg-[#D4FF33] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="block-title-input" className="block text-xs font-extrabold uppercase mb-1.5">
              Title
            </label>
            <input
              id="block-title-input"
              type="text"
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#B469FF]"
            />
          </div>

          <div>
            <label htmlFor="block-subtitle-input" className="block text-xs font-extrabold uppercase mb-1.5">
              Subtitle / Description
            </label>
            <input
              id="block-subtitle-input"
              type="text"
              maxLength={140}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short context or handle"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#B469FF]"
            />
          </div>

          {block.type !== 'divider' && block.type !== 'note' && (
            <div>
              <label htmlFor="block-url-input" className="block text-xs font-extrabold uppercase mb-1.5">
                Destination URL
              </label>
              <input
                id="block-url-input"
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setUrlError(null);
                }}
                placeholder="https://are.na/your-corner"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#B469FF]"
              />
            </div>
          )}

          {block.type === 'media' && (
            <div className="space-y-2">
              <label htmlFor="block-image-input" className="block text-xs font-extrabold uppercase">
                Image URL or Studio Preset
              </label>
              <input
                id="block-image-input"
                type="text"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setUrlError(null);
                }}
                placeholder="https://... or choose below"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#B469FF]"
              />
              <div className="flex flex-wrap gap-1.5">
                {PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border border-[#141414] transition-colors ${
                      imageUrl === preset.url
                        ? 'bg-[#D4FF33] text-[#141414]'
                        : 'bg-white text-[#141414] hover:bg-[#141414]/5'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {block.type === 'embed' && (
            <div>
              <label htmlFor="block-embed-kind" className="block text-xs font-extrabold uppercase mb-1.5">
                Embed Type
              </label>
              <select
                id="block-embed-kind"
                value={embedKind}
                onChange={(e) =>
                  setEmbedKind(e.target.value as 'spotify' | 'youtube' | 'location')
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-sm font-bold"
              >
                <option value="spotify">Spotify Track / Playlist</option>
                <option value="youtube">YouTube Video</option>
                <option value="location">Studio Location Pin</option>
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="block-badge-input" className="block text-xs font-extrabold uppercase mb-1.5">
                Tape / Corner Label
              </label>
              <input
                id="block-badge-input"
                type="text"
                maxLength={32}
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="Issue 07 / ZINE CUT"
                className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium"
              />
            </div>

            <div>
              <span className="block text-xs font-extrabold uppercase mb-1.5">
                Title Typography
              </span>
              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Title typography">
                {TITLE_FONT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTitleFont(opt.value)}
                    aria-pressed={titleFont === opt.value}
                    className={`px-2 py-1.5 rounded-xl border-2 border-[#141414] text-xs transition-colors ${
                      titleFont === opt.value
                        ? 'bg-[#D4FF33] text-[#141414] shadow-[2px_2px_0px_#141414]'
                        : 'bg-white text-[#141414] hover:bg-[#141414]/5'
                    } ${opt.previewClass}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <span className="block text-xs font-extrabold uppercase mb-1.5">
              Sticker Overlay ({STICKER_CATALOG.length})
            </span>
            <div
              role="group"
              aria-label="Sticker overlay picker"
              className="grid grid-cols-4 gap-2 max-h-60 overflow-y-auto p-1 rounded-xl bg-white/70 border-2 border-[#141414]"
            >
              {STICKER_CATALOG.map((item) => {
                const selected = sticker === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setSticker(item.type)}
                    aria-pressed={selected}
                    className={`flex flex-col items-center justify-between gap-1.5 p-2 rounded-xl border-2 transition-all min-h-[76px] ${
                      selected
                        ? 'border-[#141414] bg-[#D4FF33] shadow-[2px_2px_0px_#141414]'
                        : 'border-[#141414]/20 bg-white hover:border-[#141414]'
                    }`}
                  >
                    <div className="h-9 w-full flex items-center justify-center overflow-hidden">
                      {item.type === 'none' ? (
                        <span className="text-[11px] font-extrabold text-[#141414]/45">NONE</span>
                      ) : item.type === 'paint_drip' ? (
                        <ZineStickerRenderer type={item.type} className="w-16 h-6" />
                      ) : item.type === 'lily_cutout' ? (
                        <ZineStickerRenderer type={item.type} className="w-7 h-9" />
                      ) : item.type === 'tape_purple' || item.type === 'tape_black' ? (
                        <ZineStickerRenderer
                          type={item.type}
                          label="ZINE"
                          className="scale-[0.78]"
                        />
                      ) : (
                        <ZineStickerRenderer type={item.type} className="w-9 h-9" />
                      )}
                    </div>
                    <span className="text-[10px] font-extrabold leading-tight text-center text-[#141414] truncate w-full">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {block.type !== 'divider' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-extrabold uppercase mb-1.5">Grid Size</span>
                <div className="flex items-center gap-1.5">
                  {(['1x1', '2x1', '1x2', '2x2'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSize(sz)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 border-[#141414] tabular-nums ${
                        size === sz ? 'bg-[#D4FF33]' : 'bg-white hover:bg-[#141414]/5'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-extrabold uppercase mb-1.5">Card Color</span>
                <div className="flex items-center gap-2">
                  {CARD_COLORS.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setColor(swatch)}
                      aria-label={`Select color ${swatch}`}
                      style={{ backgroundColor: swatch }}
                      className={`w-8 h-8 rounded-lg border-2 border-[#141414] ${
                        color === swatch ? 'ring-2 ring-[#B469FF] ring-offset-2' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {urlError && (
            <p role="alert" className="text-xs font-bold text-red-700 bg-red-100 border border-red-400 rounded-xl px-3 py-2">
              {urlError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border-2 border-[#141414] bg-white text-sm font-bold hover:bg-[#141414]/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl border-2 border-[#141414] bg-[#D4FF33] text-[#141414] text-sm font-extrabold shadow-[3px_3px_0px_#141414] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform"
            >
              Save Block
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
