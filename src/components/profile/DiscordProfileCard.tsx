import React, { useState } from 'react';
import { Calendar, Camera, Pencil, Sparkles } from 'lucide-react';
import type { FreeformSticker, ProfileHeader, StickerType } from '../../types/bento';
import {
  DEFAULT_PROFILE_HEADER,
  PROFILE_STATUS_META,
  PROFILE_THEME_PRESETS,
  getTitleFontClass,
} from '../../utils/bentoLogic';
import { ChromeStarSticker, Y2kOrbitSticker } from '../../assets/stickers';
import { RichPresenceCard } from './RichPresenceCard';
import { StickerBombLayer } from '../zine/StickerBombLayer';

interface DiscordProfileCardProps {
  profile: ProfileHeader;
  isEditable?: boolean;
  onTriggerBannerUpload?: () => void;
  onTriggerAvatarUpload?: () => void;
  onCycleStatus?: () => void;
  onOpenMobileEditor?: () => void;
  stickerBombActive?: boolean;
  selectedStickerType?: StickerType;
  onSelectStickerType?: (type: StickerType) => void;
  onChangeFreeformStickers?: (stickers: FreeformSticker[]) => void;
  onExitStickerBomb?: () => void;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62;
}

export function DiscordProfileCard({
  profile,
  isEditable = false,
  onTriggerBannerUpload,
  onTriggerAvatarUpload,
  onCycleStatus,
  onOpenMobileEditor,
  stickerBombActive = false,
  selectedStickerType = 'chrome_star',
  onSelectStickerType,
  onChangeFreeformStickers,
  onExitStickerBomb,
}: DiscordProfileCardProps) {
  const [bannerError, setBannerError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const preset =
    profile.themePreset !== 'custom'
      ? PROFILE_THEME_PRESETS[profile.themePreset]
      : null;

  const outerColor = preset ? preset.primaryColor : profile.primaryColor;
  const accentColor = preset ? preset.accentColor : profile.accentColor;
  const cardBg = preset
    ? preset.cardBg
    : isLightHex(outerColor)
    ? '#FFFFFF'
    : '#232428';
  const cardText = preset
    ? preset.cardText
    : isLightHex(cardBg)
    ? '#141414'
    : '#F4F4F2';
  const isCardLight = isLightHex(cardBg);

  const statusMeta = PROFILE_STATUS_META[profile.statusType] ?? PROFILE_STATUS_META.zine;
  const fontClass = getTitleFontClass(profile.fontStyle);
  const isGradientBanner = profile.bannerUrl.startsWith('linear-gradient');
  const displayAvatar = avatarError
    ? DEFAULT_PROFILE_HEADER.avatarUrl
    : profile.avatarUrl || DEFAULT_PROFILE_HEADER.avatarUrl;

  const isPixelFrame = profile.avatarFrame === 'pixel_border';
  const avatarRoundedClass = isPixelFrame ? 'rounded-2xl' : 'rounded-full';

  return (
    <section
      aria-label={`Profile header for ${profile.displayName}`}
      style={{ backgroundColor: outerColor }}
      className="relative rounded-[26px] p-2 sm:p-3 border-2 border-[#141414] shadow-[6px_6px_0px_#141414]"
    >
      {/* Freeform Sticker Bomb Layer spanning the entire profile showcase */}
      <StickerBombLayer
        stickers={profile.freeformStickers ?? []}
        isEditMode={Boolean(isEditable && stickerBombActive)}
        selectedStickerType={selectedStickerType}
        onSelectStickerType={onSelectStickerType}
        onChangeStickers={onChangeFreeformStickers}
        onDoneEditing={onExitStickerBomb}
      />

      <div
        style={{ backgroundColor: cardBg, color: cardText }}
        className="rounded-[20px] border-2 border-[#141414] overflow-hidden"
      >
        {/* Top Cover Banner */}
        <div className="relative h-32 sm:h-40 md:h-52 w-full overflow-hidden border-b-2 border-[#141414]">
          {isGradientBanner || bannerError ? (
            <div
              className="w-full h-full"
              style={{
                backgroundImage: isGradientBanner
                  ? profile.bannerUrl
                  : DEFAULT_PROFILE_HEADER.bannerUrl,
              }}
            />
          ) : (
            <img
              src={profile.bannerUrl}
              alt={`${profile.displayName} cover banner`}
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full object-cover"
            />
          )}

          {/* Subtle gradient scrim for legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

          {isEditable && onTriggerBannerUpload && (
            <button
              type="button"
              onClick={onTriggerBannerUpload}
              className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#141414]/90 text-[#D4FF33] border-2 border-[#141414] shadow-[2px_2px_0px_#D4FF33] text-[11px] sm:text-xs font-extrabold hover:bg-[#141414] transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Change Banner</span>
            </button>
          )}
        </div>

        {/* Overlapping Avatar + Custom Status Speech Bubble + Action Row */}
        <div className="px-4 sm:px-7 pb-5 sm:pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
            <div className="flex flex-wrap items-end gap-3 sm:gap-4">
              {/* Overlapping Avatar Container */}
              <div className="relative -mt-10 sm:-mt-12 md:-mt-16 z-10 shrink-0">
                <div
                  style={{
                    borderColor: cardBg,
                    boxShadow:
                      profile.avatarFrame === 'lime_ring'
                        ? `0 0 0 4px ${accentColor}`
                        : isPixelFrame
                        ? `4px 4px 0px ${accentColor}`
                        : undefined,
                  }}
                  className={`relative w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 border-[4px] md:border-[6px] overflow-hidden bg-[#141414] ${avatarRoundedClass} ${
                    isPixelFrame ? 'outline-2 outline-[#141414]' : ''
                  }`}
                >
                  <img
                    src={displayAvatar}
                    alt={profile.displayName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />

                  {isEditable && onTriggerAvatarUpload && (
                    <button
                      type="button"
                      onClick={onTriggerAvatarUpload}
                      aria-label="Upload new avatar image"
                      className="absolute inset-0 bg-black/55 opacity-0 hover:opacity-100 focus-visible:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-[#D4FF33] text-[11px] font-extrabold"
                    >
                      <Camera className="w-5 h-5" />
                      <span>Avatar</span>
                    </button>
                  )}
                </div>

                {/* Optional Y2K / Chrome Star Avatar Frame Stickers */}
                {profile.avatarFrame === 'y2k_orbit' && (
                  <div className="pointer-events-none absolute -top-2.5 -left-2.5 md:-top-3 md:-left-3 z-20">
                    <Y2kOrbitSticker className="w-14 h-8 md:w-20 md:h-11" />
                  </div>
                )}
                {profile.avatarFrame === 'chrome_star' && (
                  <div className="pointer-events-none absolute -top-2.5 -right-2 md:-top-3 md:-right-2 z-20">
                    <ChromeStarSticker className="w-8 h-8 md:w-11 md:h-11" />
                  </div>
                )}

                {/* Status Indicator Dot */}
                {isEditable && onCycleStatus ? (
                  <button
                    type="button"
                    onClick={onCycleStatus}
                    title={`Status: ${statusMeta.label} (click to cycle)`}
                    aria-label={`Cycle status (currently ${statusMeta.label})`}
                    style={{ backgroundColor: statusMeta.color, borderColor: cardBg }}
                    className="absolute bottom-1 right-1 md:bottom-1.5 md:right-1.5 z-20 w-5 h-5 md:w-7 md:h-7 rounded-full border-[3px] md:border-[4px] hover:scale-110 transition-transform"
                  />
                ) : (
                  <span
                    title={statusMeta.label}
                    style={{ backgroundColor: statusMeta.color, borderColor: cardBg }}
                    className="absolute bottom-1 right-1 md:bottom-1.5 md:right-1.5 z-20 w-5 h-5 md:w-7 md:h-7 rounded-full border-[3px] md:border-[4px]"
                    aria-label={`Status: ${statusMeta.label}`}
                  />
                )}
              </div>

              {/* Custom Status Speech Bubble */}
              {profile.statusText && (
                <div
                  className={`relative mb-0.5 sm:mb-1 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs sm:text-sm font-bold max-w-[210px] sm:max-w-xs ${
                    isCardLight
                      ? 'bg-[#F4F4F2] text-[#141414]'
                      : 'bg-[#141414] text-[#F4F4F2]'
                  }`}
                >
                  <span
                    className="inline-block w-2 h-2 rounded-full mr-2 align-middle"
                    style={{ backgroundColor: statusMeta.color }}
                  />
                  <span className="align-middle break-words">{profile.statusText}</span>
                </div>
              )}
            </div>

            {/* Right Status + Mobile Edit Profile Action Row */}
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
              {isEditable && onOpenMobileEditor && (
                <button
                  type="button"
                  onClick={onOpenMobileEditor}
                  className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs font-extrabold active:translate-x-[1px] active:translate-y-[1px]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              )}

              <div
                style={{ backgroundColor: accentColor }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[#141414] text-[#141414] text-xs sm:text-sm font-extrabold shadow-[3px_3px_0px_#141414]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{statusMeta.label}</span>
              </div>
            </div>
          </div>

          {/* Identity + Discord Bio Inset Panel */}
          <div
            className={`mt-4 sm:mt-5 rounded-2xl border-2 border-[#141414] p-3.5 sm:p-5 space-y-4 ${
              isCardLight ? 'bg-[#F4F4F2]' : 'bg-[#141414]/65'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3 border-b border-current/15 pb-3.5">
              <div className="min-w-0">
                <h1
                  className={`text-xl sm:text-2xl md:text-3xl font-extrabold leading-tight break-words ${fontClass}`}
                >
                  {profile.displayName}
                </h1>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs sm:text-sm font-bold opacity-80">
                  <span className="font-mono">@{profile.handle}</span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.role}</span>
                </div>
              </div>

              {profile.memberSince && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-current/25 text-[11px] font-bold opacity-85 shrink-0 self-start">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{profile.memberSince}</span>
                </div>
              )}
            </div>

            {/* About Me */}
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-65 mb-1">
                About Me
              </div>
              <p className="text-xs sm:text-sm leading-relaxed opacity-95">
                {profile.bio || 'No bio added yet.'}
              </p>
            </div>

            {/* Discord Live Activity Status / Rich Presence */}
            {profile.activity?.enabled && (
              <RichPresenceCard
                activity={profile.activity}
                accentColor={accentColor}
                isLightSurface={isCardLight}
              />
            )}

            {/* Role / Skill Tags */}
            {profile.badges.length > 0 && (
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-65 mb-2">
                  Roles &amp; Craft
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.badges.map((badge, idx) => (
                    <span
                      key={`${badge.label}-${idx}`}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-extrabold ${
                        isCardLight
                          ? 'bg-white border-[#141414] text-[#141414]'
                          : 'bg-[#1E1F22] border-white/20 text-[#F4F4F2]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: badge.color }}
                      />
                      <span>{badge.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
