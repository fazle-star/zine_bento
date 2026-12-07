import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  Check,
  ExternalLink,
  Gamepad2,
  Headphones,
  ImagePlus,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Sticker,
  Terminal,
  Trash2,
  Upload,
  Briefcase,
  X,
} from 'lucide-react';
import { useBentoStore } from '../hooks/useBentoStore';
import { BrandLogo } from '../components/common/BrandLogo';
import { DiscordProfileCard } from '../components/profile/DiscordProfileCard';
import { BentoCard } from '../components/editor/BentoCard';
import { ClaimPublishModal } from '../components/editor/ClaimPublishModal';
import type {
  AvatarFrameType,
  ProfileStatusType,
  ProfileThemePreset,
  RichPresenceActivity,
  RichPresenceType,
  StickerType,
  TitleFont,
} from '../types/bento';
import {
  BANNER_PRESETS,
  DEFAULT_PROFILE_HEADER,
  PROFILE_STATUS_META,
  PROFILE_THEME_PRESETS,
} from '../utils/bentoLogic';
import { readAndResizeImageFile } from '../utils/imageUpload';

const STATUS_ORDER: readonly ProfileStatusType[] = ['online', 'idle', 'dnd', 'zine'];

const AVATAR_PRESETS = [
  {
    label: 'Studio Portrait',
    url: '/src/assets/images/zine_creator_avatar_1796614340068.jpg',
  },
  {
    label: 'Risograph Art',
    url: '/src/assets/images/zine_risograph_poster_1796614340038.jpg',
  },
  {
    label: 'Vinyl Sleeve',
    url: '/src/assets/images/zine_vinyl_cover_1796614341889.jpg',
  },
  {
    label: 'Synth Desk',
    url: '/src/assets/images/zine_synth_desk_1796614340427.jpg',
  },
] as const;

const AVATAR_FRAMES: ReadonlyArray<{ value: AvatarFrameType; label: string }> = [
  { value: 'none', label: 'None' },
  { value: 'lime_ring', label: 'Lime Ring' },
  { value: 'y2k_orbit', label: 'Y2K Orbit' },
  { value: 'chrome_star', label: 'Chrome Star' },
  { value: 'pixel_border', label: 'Pixel Border' },
];

const PROFILE_FONTS: ReadonlyArray<{
  value: TitleFont;
  label: string;
  previewClass: string;
}> = [
  { value: 'display', label: 'Display', previewClass: 'font-display' },
  { value: 'hand', label: 'Handwritten', previewClass: 'font-hand text-base' },
  { value: 'graffiti', label: 'Graffiti', previewClass: 'font-graffiti' },
];

const RICH_PRESENCE_TYPES: ReadonlyArray<{
  value: RichPresenceType;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: 'coding', label: 'Coding', Icon: Terminal },
  { value: 'listening', label: 'Listening', Icon: Headphones },
  { value: 'designing', label: 'Designing', Icon: Palette },
  { value: 'gaming', label: 'Gaming', Icon: Gamepad2 },
  { value: 'freelance', label: 'Freelance', Icon: Briefcase },
];

const BADGE_SWATCHES = ['#D4FF33', '#B469FF', '#5CA4F5', '#F45B9A'] as const;

export function ProfileEditorPage() {
  const store = useBentoStore();
  const { profile, blocks } = store.pageConfig;

  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [newBadgeLabel, setNewBadgeLabel] = useState('');
  const [newBadgeColor, setNewBadgeColor] = useState<string>('#D4FF33');
  const [claimOpen, setClaimOpen] = useState(false);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'identity' | 'style'>('identity');
  const [stickerBombActive, setStickerBombActive] = useState(false);
  const [selectedStickerType, setSelectedStickerType] =
    useState<StickerType>('chrome_star');

  const activity: RichPresenceActivity =
    profile.activity ?? DEFAULT_PROFILE_HEADER.activity!;
  const freeformStickers = profile.freeformStickers ?? [];

  const updateActivity = (patch: Partial<RichPresenceActivity>) => {
    store.updateProfile({
      activity: {
        ...activity,
        ...patch,
      },
    });
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await readAndResizeImageFile(file, 1280, 460);
      store.updateProfile({ bannerUrl: dataUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Banner upload failed.');
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await readAndResizeImageFile(file, 480, 480);
      store.updateProfile({ avatarUrl: dataUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Avatar upload failed.');
    }
  };

  const handleCycleStatus = () => {
    const idx = STATUS_ORDER.indexOf(profile.statusType);
    const next = STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
    store.updateProfile({ statusType: next });
  };

  const handleApplyPreset = (presetKey: Exclude<ProfileThemePreset, 'custom'>) => {
    const preset = PROFILE_THEME_PRESETS[presetKey];
    store.updateProfile({
      themePreset: presetKey,
      primaryColor: preset.primaryColor,
      accentColor: preset.accentColor,
    });
  };

  const handleAddBadge = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newBadgeLabel.trim().slice(0, 28);
    if (!label || profile.badges.length >= 8) return;
    store.updateProfile({
      badges: [...profile.badges, { label, color: newBadgeColor }],
    });
    setNewBadgeLabel('');
  };

  const handleRemoveBadge = (index: number) => {
    store.updateProfile({
      badges: profile.badges.filter((_, idx) => idx !== index),
    });
  };

  const effectiveHandle = store.authSession?.username ?? profile.handle;

  const renderIdentityAndPresence = (scope: 'desktop' | 'mobile') => (
    <div className="space-y-4">
      {uploadError && (
        <p
          role="alert"
          className="text-xs font-bold text-red-800 bg-red-100 border border-red-400 rounded-xl px-3 py-2"
        >
          {uploadError}
        </p>
      )}

      {/* Banner & Avatar Uploaders */}
      <div className="space-y-3">
        <span className="block text-xs font-extrabold uppercase">
          Cover Banner &amp; Avatar
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => bannerInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#D4FF33] border-2 border-[#141414] shadow-[2px_2px_0px_#141414] text-xs font-extrabold hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>Upload Banner</span>
          </button>
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#B469FF] border-2 border-[#141414] shadow-[2px_2px_0px_#141414] text-xs font-extrabold hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Avatar</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {BANNER_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => store.updateProfile({ bannerUrl: preset.value })}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold border border-[#141414] ${
                profile.bannerUrl === preset.value
                  ? 'bg-[#141414] text-[#D4FF33]'
                  : 'bg-white text-[#141414] hover:bg-[#141414]/5'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {AVATAR_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => store.updateProfile({ avatarUrl: preset.url })}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold border border-[#141414] ${
                profile.avatarUrl === preset.url
                  ? 'bg-[#D4FF33] text-[#141414]'
                  : 'bg-white text-[#141414] hover:bg-[#141414]/5'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Identity Fields */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor={`${scope}-display-name`}
              className="block text-xs font-extrabold uppercase mb-1"
            >
              Display Name
            </label>
            <input
              id={`${scope}-display-name`}
              type="text"
              maxLength={60}
              value={profile.displayName}
              onChange={(e) => store.updateProfile({ displayName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#141414] text-sm font-bold"
            />
          </div>

          <div>
            <label
              htmlFor={`${scope}-handle`}
              className="block text-xs font-extrabold uppercase mb-1"
            >
              Handle (@)
            </label>
            <input
              id={`${scope}-handle`}
              type="text"
              maxLength={30}
              value={profile.handle}
              onChange={(e) =>
                store.updateProfile({
                  handle: e.target.value.replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase(),
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#141414] text-sm font-mono font-bold"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${scope}-role`}
            className="block text-xs font-extrabold uppercase mb-1"
          >
            Role / Tagline
          </label>
          <input
            id={`${scope}-role`}
            type="text"
            maxLength={80}
            value={profile.role}
            onChange={(e) => store.updateProfile({ role: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium"
          />
        </div>

        <div>
          <label
            htmlFor={`${scope}-status-text`}
            className="block text-xs font-extrabold uppercase mb-1"
          >
            Custom Status Bubble
          </label>
          <input
            id={`${scope}-status-text`}
            type="text"
            maxLength={60}
            value={profile.statusText}
            onChange={(e) => store.updateProfile({ statusText: e.target.value })}
            placeholder="What are you making right now?"
            className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium"
          />
        </div>

        <div>
          <span className="block text-xs font-extrabold uppercase mb-1.5">
            Presence Status
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {STATUS_ORDER.map((statusKey) => {
              const meta = PROFILE_STATUS_META[statusKey];
              const active = profile.statusType === statusKey;
              return (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => store.updateProfile({ statusType: statusKey })}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 px-2.5 py-2 rounded-xl border-2 border-[#141414] text-xs font-extrabold ${
                    active ? 'bg-[#141414] text-[#D4FF33]' : 'bg-white text-[#141414]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span className="truncate">{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor={`${scope}-bio`}
            className="block text-xs font-extrabold uppercase mb-1"
          >
            About Me
          </label>
          <textarea
            id={`${scope}-bio`}
            rows={3}
            maxLength={240}
            value={profile.bio}
            onChange={(e) => store.updateProfile({ bio: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#141414] text-sm font-medium"
          />
        </div>
      </div>

      {/* Live Rich Presence Editor */}
      <div className="p-3.5 rounded-2xl bg-white border-2 border-[#141414] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#6D28D9]" />
            <span className="text-xs font-extrabold uppercase">Live Rich Presence</span>
          </div>
          <button
            type="button"
            onClick={() => updateActivity({ enabled: !activity.enabled })}
            aria-pressed={activity.enabled}
            className={`px-2.5 py-1 rounded-lg border-2 border-[#141414] text-[11px] font-extrabold transition-colors ${
              activity.enabled
                ? 'bg-[#D4FF33] text-[#141414]'
                : 'bg-[#F4F4F2] text-[#141414]/70'
            }`}
          >
            {activity.enabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {RICH_PRESENCE_TYPES.map(({ value, label, Icon }) => {
            const active = activity.type === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => updateActivity({ type: value })}
                aria-pressed={active}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#141414] text-[11px] font-extrabold ${
                  active
                    ? 'bg-[#141414] text-[#D4FF33]'
                    : 'bg-[#F4F4F2] text-[#141414]'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div>
            <label
              htmlFor={`${scope}-activity-title`}
              className="block text-[11px] font-extrabold uppercase mb-0.5"
            >
              Activity Headline
            </label>
            <input
              id={`${scope}-activity-title`}
              type="text"
              maxLength={60}
              value={activity.title}
              onChange={(e) => updateActivity({ title: e.target.value })}
              placeholder="e.g. Crafting zine-bento v2"
              className="w-full px-2.5 py-1.5 rounded-xl bg-[#F4F4F2] border border-[#141414] text-xs font-bold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label
                htmlFor={`${scope}-activity-detail`}
                className="block text-[11px] font-extrabold uppercase mb-0.5"
              >
                Detail
              </label>
              <input
                id={`${scope}-activity-detail`}
                type="text"
                maxLength={80}
                value={activity.detail}
                onChange={(e) => updateActivity({ detail: e.target.value })}
                placeholder="Tool, album, or workspace"
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#F4F4F2] border border-[#141414] text-xs font-medium"
              />
            </div>

            <div>
              <label
                htmlFor={`${scope}-activity-tag`}
                className="block text-[11px] font-extrabold uppercase mb-0.5"
              >
                Tape Tag
              </label>
              <input
                id={`${scope}-activity-tag`}
                type="text"
                maxLength={24}
                value={activity.accentTag ?? ''}
                onChange={(e) => updateActivity({ accentTag: e.target.value })}
                placeholder="IN THE LAB"
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#F4F4F2] border border-[#141414] text-xs font-extrabold uppercase"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStyleAndStickers = (scope: 'desktop' | 'mobile') => (
    <div className="space-y-4">
      {/* Sticker Bomb Mode Trigger */}
      <div className="p-3.5 rounded-2xl bg-[#141414] text-[#F4F4F2] border-2 border-[#141414] shadow-[3px_3px_0px_#B469FF] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sticker className="w-4 h-4 text-[#D4FF33]" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Sticker Bomb Mode ({freeformStickers.length}/16)
            </span>
          </div>
          {freeformStickers.length > 0 && (
            <button
              type="button"
              onClick={() => store.updateProfile({ freeformStickers: [] })}
              className="text-[11px] font-bold text-[#F4F4F2]/70 hover:text-red-300 underline"
            >
              Clear All
            </button>
          )}
        </div>
        <p className="text-[11px] text-[#F4F4F2]/75 leading-snug">
          Stamp draggable, rotatable SVG stickers directly onto your profile card.
        </p>
        <button
          type="button"
          onClick={() => {
            setStickerBombActive((prev) => !prev);
            if (scope === 'mobile') {
              setMobileDrawerOpen(false);
            }
          }}
          aria-pressed={stickerBombActive}
          className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 border-[#141414] text-xs font-extrabold transition-colors ${
            stickerBombActive
              ? 'bg-[#B469FF] text-[#141414]'
              : 'bg-[#D4FF33] text-[#141414] hover:bg-[#e1ff66]'
          }`}
        >
          <Sticker className="w-3.5 h-3.5" />
          <span>
            {stickerBombActive
              ? 'Sticker Bomb Active (Finish on Card)'
              : scope === 'mobile'
              ? 'Activate & Tap Card to Stamp'
              : 'Toggle Sticker Bomb Mode'}
          </span>
        </button>
      </div>

      {/* Theme Presets & Color Pickers */}
      <div className="space-y-3">
        <span className="block text-xs font-extrabold uppercase">
          Profile Theme Preset
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            Object.keys(PROFILE_THEME_PRESETS) as Array<
              Exclude<ProfileThemePreset, 'custom'>
            >
          ).map((key) => {
            const preset = PROFILE_THEME_PRESETS[key];
            const active = profile.themePreset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleApplyPreset(key)}
                aria-pressed={active}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border-2 border-[#141414] text-xs font-extrabold text-left ${
                  active
                    ? 'bg-[#D4FF33] text-[#141414] shadow-[2px_2px_0px_#141414]'
                    : 'bg-white text-[#141414]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-sm border border-[#141414] shrink-0"
                  style={{ backgroundColor: preset.primaryColor }}
                />
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border-2 border-[#141414] text-xs font-extrabold cursor-pointer">
            <span>Primary</span>
            <input
              type="color"
              value={profile.primaryColor}
              onChange={(e) =>
                store.updateProfile({
                  themePreset: 'custom',
                  primaryColor: e.target.value.toUpperCase(),
                })
              }
              aria-label="Primary profile color"
              className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border-2 border-[#141414] text-xs font-extrabold cursor-pointer">
            <span>Accent</span>
            <input
              type="color"
              value={profile.accentColor}
              onChange={(e) =>
                store.updateProfile({
                  themePreset: 'custom',
                  accentColor: e.target.value.toUpperCase(),
                })
              }
              aria-label="Accent profile color"
              className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Avatar Frame & Typography */}
      <div className="space-y-3">
        <div>
          <span className="block text-xs font-extrabold uppercase mb-1.5">
            Avatar Frame
          </span>
          <div className="flex flex-wrap gap-1.5">
            {AVATAR_FRAMES.map((frame) => {
              const active = profile.avatarFrame === frame.value;
              return (
                <button
                  key={frame.value}
                  type="button"
                  onClick={() => store.updateProfile({ avatarFrame: frame.value })}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 rounded-xl border-2 border-[#141414] text-xs font-extrabold ${
                    active ? 'bg-[#B469FF] text-[#141414]' : 'bg-white text-[#141414]'
                  }`}
                >
                  {frame.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-extrabold uppercase mb-1.5">
            Profile Font
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {PROFILE_FONTS.map((font) => {
              const active = profile.fontStyle === font.value;
              return (
                <button
                  key={font.value}
                  type="button"
                  onClick={() => store.updateProfile({ fontStyle: font.value })}
                  aria-pressed={active}
                  className={`px-2.5 py-2 rounded-xl border-2 border-[#141414] text-xs font-extrabold ${
                    active
                      ? 'bg-[#D4FF33] text-[#141414] shadow-[2px_2px_0px_#141414]'
                      : 'bg-white text-[#141414]'
                  } ${font.previewClass}`}
                >
                  {font.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Editable Role / Skill Tags */}
      <div className="space-y-2.5">
        <span className="block text-xs font-extrabold uppercase">
          Role / Skill Tags ({profile.badges.length}/8)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {profile.badges.map((badge, idx) => (
            <span
              key={`${badge.label}-${idx}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#141414] text-xs font-extrabold"
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: badge.color }}
              />
              <span>{badge.label}</span>
              <button
                type="button"
                onClick={() => handleRemoveBadge(idx)}
                aria-label={`Remove tag ${badge.label}`}
                className="text-[#141414]/60 hover:text-red-700"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <form onSubmit={handleAddBadge} className="flex items-center gap-2">
          <input
            id={`${scope}-new-badge`}
            type="text"
            maxLength={28}
            value={newBadgeLabel}
            onChange={(e) => setNewBadgeLabel(e.target.value)}
            placeholder="Add skill tag..."
            aria-label="New role or skill tag"
            className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white border-2 border-[#141414] text-xs font-bold"
          />
          <div className="flex items-center gap-1">
            {BADGE_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setNewBadgeColor(swatch)}
                aria-label={`Tag color ${swatch}`}
                style={{ backgroundColor: swatch }}
                className={`w-5 h-5 rounded-full border border-[#141414] ${
                  newBadgeColor === swatch ? 'ring-2 ring-[#141414]' : ''
                }`}
              />
            ))}
          </div>
          <button
            type="submit"
            aria-label="Add skill tag"
            className="p-2 rounded-xl bg-[#141414] text-[#D4FF33] border border-[#141414]"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#141414] bg-dot-grid-dark text-[#F4F4F2]">
      {/* Hidden File Inputs */}
      <input
        ref={bannerInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleBannerUpload}
        className="sr-only"
        aria-label="Upload profile cover banner"
      />
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleAvatarUpload}
        className="sr-only"
        aria-label="Upload profile avatar"
      />

      {/* Top Sticky Studio Bar */}
      <header className="sticky top-0 z-40 h-16 bg-[#141414]/92 backdrop-blur-md border-b border-[#F4F4F2]/15">
        <div className="max-w-7xl h-full mx-auto px-4 sm:px-8 flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link to="/" className="shrink-0">
              <BrandLogo variant="web" tone="dark" size="sm" />
            </Link>
            <Link
              to="/?autostart=1"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 text-[#F4F4F2] border border-white/20 text-xs font-extrabold hover:bg-[#D4FF33] hover:text-[#141414] hover:border-[#141414] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid Studio</span>
              <span className="sm:hidden">Studio</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/@${store.authSession?.username ?? 'demo'}`}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-[#B469FF] text-[#141414] border-2 border-[#141414] text-xs font-extrabold whitespace-nowrap"
            >
              <span className="max-w-[84px] sm:max-w-none truncate">
                /@{effectiveHandle}
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </Link>

            {store.authSession ? (
              <button
                type="button"
                onClick={() => void store.syncPublishedPage()}
                disabled={store.isSyncing}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs font-extrabold whitespace-nowrap"
              >
                {store.syncNotice === 'Published' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>
                  {store.isSyncing
                    ? 'Saving...'
                    : store.syncNotice || 'Publish'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setClaimOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs font-extrabold whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Claim &amp; Publish</span>
                <span className="sm:hidden">Publish</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Discord Profile Preview + Embedded Bento Grid */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-8">
          <DiscordProfileCard
            profile={profile}
            isEditable
            onTriggerBannerUpload={() => bannerInputRef.current?.click()}
            onTriggerAvatarUpload={() => avatarInputRef.current?.click()}
            onCycleStatus={handleCycleStatus}
            onOpenMobileEditor={() => setMobileDrawerOpen(true)}
            stickerBombActive={stickerBombActive}
            selectedStickerType={selectedStickerType}
            onSelectStickerType={setSelectedStickerType}
            onChangeFreeformStickers={(next) =>
              store.updateProfile({ freeformStickers: next })
            }
            onExitStickerBomb={() => setStickerBombActive(false)}
          />

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-extrabold tracking-tight">
                Embedded Bento Corner
              </h2>
              <Link
                to="/?autostart=1"
                className="text-xs font-extrabold text-[#D4FF33] hover:underline"
              >
                Edit Blocks in Studio →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 grid-flow-dense auto-rows-[165px] gap-4">
              {blocks.map((block) => (
                <BentoCard key={block.id} block={block} isEditable={false} />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Desktop-Only Live Discord Profile Customizer Panel */}
        <aside
          aria-label="Profile style customizer"
          className="hidden md:block lg:col-span-5 xl:col-span-4 rounded-[24px] bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] shadow-[6px_6px_0px_#D4FF33] p-5 sm:p-6 space-y-5 lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between gap-2 border-b-2 border-[#141414]/15 pb-3">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6D28D9]">
                Discord-Style Customizer
              </div>
              <h2 className="text-xl font-extrabold tracking-tight">
                Customize Profile
              </h2>
            </div>
            <button
              type="button"
              onClick={() => store.updateProfile(DEFAULT_PROFILE_HEADER)}
              title="Reset profile style to studio default"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border-2 border-[#141414] text-xs font-bold hover:bg-[#D4FF33]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {renderIdentityAndPresence('desktop')}
          <div className="border-t-2 border-[#141414]/15 pt-4">
            {renderStyleAndStickers('desktop')}
          </div>
        </aside>
      </main>

      {/* Mobile Unified 2-Tab Slide-Up Bottom Sheet Drawer (< md only) */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <>
            <motion.div
              key="mobile-profile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/65 backdrop-blur-xs"
            />
            <motion.section
              key="mobile-profile-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile profile editor"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="md:hidden fixed inset-x-0 bottom-0 z-50 h-[82vh] rounded-t-[28px] bg-[#F4F4F2] text-[#141414] border-t-2 border-x-2 border-[#141414] shadow-[0_-12px_40px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden"
            >
              {/* Drag Handle + Sticky Sheet Header + 2 Tabs */}
              <div className="shrink-0 px-4 pt-3 pb-3 bg-[#F4F4F2] border-b-2 border-[#141414]/15 space-y-3">
                <div className="w-12 h-1.5 rounded-full bg-[#141414]/25 mx-auto" />
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#6D28D9]">
                      Live Card Customizer
                    </div>
                    <h2 className="text-base font-extrabold tracking-tight">
                      Edit Profile
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => store.updateProfile(DEFAULT_PROFILE_HEADER)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border-2 border-[#141414] text-[11px] font-extrabold"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileDrawerOpen(false)}
                      aria-label="Close mobile editor"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#141414] text-[#D4FF33]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 2 Sticky Sheet Tabs */}
                <div role="tablist" className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileTab === 'identity'}
                    onClick={() => setMobileTab('identity')}
                    className={`px-3 py-2 rounded-xl border-2 border-[#141414] text-xs font-extrabold transition-colors ${
                      mobileTab === 'identity'
                        ? 'bg-[#D4FF33] text-[#141414] shadow-[2px_2px_0px_#141414]'
                        : 'bg-white text-[#141414]/75'
                    }`}
                  >
                    Identity &amp; Presence
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileTab === 'style'}
                    onClick={() => setMobileTab('style')}
                    className={`px-3 py-2 rounded-xl border-2 border-[#141414] text-xs font-extrabold transition-colors ${
                      mobileTab === 'style'
                        ? 'bg-[#B469FF] text-[#141414] shadow-[2px_2px_0px_#141414]'
                        : 'bg-white text-[#141414]/75'
                    }`}
                  >
                    Style, Frames &amp; Sticker Bomb
                  </button>
                </div>
              </div>

              {/* Scrollable Sheet Body */}
              <div className="flex-1 overflow-y-auto px-4 py-4 pb-8">
                {mobileTab === 'identity'
                  ? renderIdentityAndPresence('mobile')
                  : renderStyleAndStickers('mobile')}
              </div>
            </motion.section>
          </>
        )}
      </AnimatePresence>

      <ClaimPublishModal
        isOpen={claimOpen}
        onClose={() => setClaimOpen(false)}
        defaultHandle={profile.handle}
        onClaim={store.claimAndPublish}
        onLogin={store.loginAndLoad}
      />
    </div>
  );
}
