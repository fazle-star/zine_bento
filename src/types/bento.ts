export type BlockSize = '1x1' | '2x1' | '1x2' | '2x2';

export type BlockType = 'smart_link' | 'media' | 'note' | 'embed' | 'divider';

export type StickerType =
  | 'none'
  | 'tape_purple'
  | 'tape_black'
  | 'crown_lime'
  | 'smiley'
  | 'y2k_orbit'
  | 'pixel_cursor'
  | 'triple_bang'
  | 'halftone_burst'
  | 'lily_cutout'
  | 'paint_drip'
  | 'chrome_star'
  | 'halftone_camera'
  | 'halftone_headphones'
  | 'hand_camera'
  | 'halftone_pencil';

export type TitleFont = 'display' | 'hand' | 'graffiti';

export type CardColor = '#D4FF33' | '#B469FF' | '#FFFFFF' | '#141414';

export type ThemeMode = 'dark' | 'light';

export type BgPattern = 'solid' | 'dot_grid';

export type ProfileStatusType = 'online' | 'idle' | 'dnd' | 'zine';

export type ProfileThemePreset =
  | 'discord_dark'
  | 'obsidian_zine'
  | 'electric_violet'
  | 'acid_lime'
  | 'custom';

export type AvatarFrameType =
  | 'none'
  | 'lime_ring'
  | 'y2k_orbit'
  | 'chrome_star'
  | 'pixel_border';

export type RichPresenceType =
  | 'coding'
  | 'listening'
  | 'designing'
  | 'gaming'
  | 'freelance';

export interface RichPresenceActivity {
  enabled: boolean;
  type: RichPresenceType;
  title: string;
  detail: string;
  accentTag?: string;
}

export interface FreeformSticker {
  id: string;
  type: StickerType;
  xPercent: number;
  yPercent: number;
  scale: number;
  rotation: number;
}

export interface ProfileBadge {
  label: string;
  color: string;
}

export interface ProfileHeader {
  displayName: string;
  handle: string;
  role: string;
  statusText: string;
  statusType: ProfileStatusType;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  themePreset: ProfileThemePreset;
  primaryColor: string;
  accentColor: string;
  avatarFrame: AvatarFrameType;
  fontStyle: TitleFont;
  badges: ProfileBadge[];
  memberSince?: string;
  activity: RichPresenceActivity;
  freeformStickers: FreeformSticker[];
}

export type UserProfileConfig = ProfileHeader;

export interface BentoBlock {
  id: string;
  type: BlockType;
  size: BlockSize;
  title: string;
  subtitle?: string;
  url?: string;
  imageUrl?: string;
  badgeText?: string;
  color: CardColor;
  sticker: StickerType;
  titleFont?: TitleFont;
  embedKind?: 'spotify' | 'youtube' | 'location';
}

export interface PageConfig {
  themeMode: ThemeMode;
  bgPattern: BgPattern;
  profile: ProfileHeader;
  blocks: BentoBlock[];
}

export interface AuthSession {
  token: string;
  username: string;
  email: string;
  publicUrl: string;
}

export interface BlockClickStat {
  blockId: string;
  title: string;
  clicks: number;
  color: string;
}

export interface AnalyticsSummary {
  username: string;
  totalViews: number;
  totalClicks: number;
  ctr: number;
  topBlock: BlockClickStat | null;
  breakdown: BlockClickStat[];
  isSample: boolean;
}
