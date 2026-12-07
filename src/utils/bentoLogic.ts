import type {
  AnalyticsSummary,
  AvatarFrameType,
  BentoBlock,
  BlockClickStat,
  BlockSize,
  BlockType,
  CardColor,
  FreeformSticker,
  PageConfig,
  ProfileBadge,
  ProfileHeader,
  ProfileStatusType,
  ProfileThemePreset,
  RichPresenceActivity,
  RichPresenceType,
  StickerType,
  TitleFont,
} from '../types/bento';

export const STICKER_CATALOG: ReadonlyArray<{ type: StickerType; label: string }> = [
  { type: 'none', label: 'None' },
  { type: 'tape_purple', label: 'Purple Tape' },
  { type: 'tape_black', label: 'Black Tape' },
  { type: 'crown_lime', label: 'Lime Crown' },
  { type: 'smiley', label: 'Smiley' },
  { type: 'chrome_star', label: 'Chrome Star' },
  { type: 'y2k_orbit', label: 'Y2K Orbit' },
  { type: 'pixel_cursor', label: 'Pixel Cursor' },
  { type: 'triple_bang', label: 'Triple Bang' },
  { type: 'halftone_burst', label: 'Halftone Burst' },
  { type: 'lily_cutout', label: 'Lily Cutout' },
  { type: 'paint_drip', label: 'Paint Drip' },
  { type: 'halftone_camera', label: 'SLR Camera' },
  { type: 'halftone_headphones', label: 'Headphones' },
  { type: 'hand_camera', label: 'Hand Camera' },
  { type: 'halftone_pencil', label: 'Sketch Pencil' },
] as const;

export const TITLE_FONT_ORDER: readonly TitleFont[] = ['display', 'hand', 'graffiti'] as const;

export function cycleTitleFont(current?: TitleFont): TitleFont {
  const idx = current ? TITLE_FONT_ORDER.indexOf(current) : 0;
  return TITLE_FONT_ORDER[(idx + 1) % TITLE_FONT_ORDER.length];
}

export function getTitleFontClass(font?: TitleFont): string {
  switch (font) {
    case 'hand':
      return 'font-hand tracking-normal';
    case 'graffiti':
      return 'font-graffiti tracking-wide';
    case 'display':
    default:
      return 'font-display';
  }
}

export const CARD_COLORS: readonly CardColor[] = [
  '#D4FF33',
  '#B469FF',
  '#FFFFFF',
  '#141414',
] as const;

export const DONUT_PALETTE: readonly string[] = [
  '#D4FF33',
  '#B469FF',
  '#F45B9A',
  '#5CA4F5',
] as const;

export const USERNAME_REGEX = /^[a-z0-9_-]{3,20}$/;

export function validateUsername(username: string): boolean {
  return USERNAME_REGEX.test(username.trim().toLowerCase());
}

export function sanitizeExternalUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    // Allow bare domain inputs like "are.na/kiran" by upgrading to https
    if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return undefined;
  }
}

export const PROFILE_STATUS_META: Record<
  ProfileStatusType,
  { label: string; color: string }
> = {
  online: { label: 'Online', color: '#23A55A' },
  idle: { label: 'Idle', color: '#F0B232' },
  dnd: { label: 'Do Not Disturb', color: '#F23F43' },
  zine: { label: 'Zine Mode', color: '#D4FF33' },
};

export const PROFILE_THEME_PRESETS: Record<
  Exclude<ProfileThemePreset, 'custom'>,
  { label: string; primaryColor: string; accentColor: string; cardBg: string; cardText: string }
> = {
  discord_dark: {
    label: 'Discord Nitro Dark',
    primaryColor: '#1E1F22',
    accentColor: '#5865F2',
    cardBg: '#2B2D31',
    cardText: '#F2F3F5',
  },
  obsidian_zine: {
    label: 'Obsidian Zine',
    primaryColor: '#141414',
    accentColor: '#D4FF33',
    cardBg: '#1D1D1D',
    cardText: '#F4F4F2',
  },
  electric_violet: {
    label: 'Electric Violet',
    primaryColor: '#6E35D9',
    accentColor: '#D4FF33',
    cardBg: '#1C142B',
    cardText: '#F4F4F2',
  },
  acid_lime: {
    label: 'Acid Lime Pop',
    primaryColor: '#D4FF33',
    accentColor: '#B469FF',
    cardBg: '#FFFFFF',
    cardText: '#141414',
  },
};

export const BANNER_PRESETS: ReadonlyArray<{ label: string; value: string }> = [
  {
    label: 'Zine Violet Gradient',
    value: 'linear-gradient(135deg, #6E35D9 0%, #B469FF 55%, #D4FF33 100%)',
  },
  {
    label: 'Discord Nitro Dusk',
    value: 'linear-gradient(135deg, #1E1F22 0%, #5865F2 55%, #F45B9A 100%)',
  },
  {
    label: 'Risograph Studio',
    value: '/src/assets/images/zine_risograph_poster_1796614340038.jpg',
  },
  {
    label: 'Synth Desk',
    value: '/src/assets/images/zine_synth_desk_1796614340427.jpg',
  },
];

const SAFE_RASTER_DATA_URL_REGEX =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_GRADIENT_REGEX =
  /^linear-gradient\([a-zA-Z0-9\s,%.#-]+\)$/;
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export function normalizeHexColor(raw: unknown, fallback: string): string {
  if (typeof raw === 'string' && HEX_COLOR_REGEX.test(raw.trim())) {
    return raw.trim().toUpperCase();
  }
  return fallback;
}

export function sanitizeImageSource(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (SAFE_GRADIENT_REGEX.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 750_000 && SAFE_RASTER_DATA_URL_REGEX.test(trimmed)) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}

const VALID_STATUS_TYPES: readonly ProfileStatusType[] = ['online', 'idle', 'dnd', 'zine'];
const VALID_THEME_PRESETS: readonly ProfileThemePreset[] = [
  'discord_dark',
  'obsidian_zine',
  'electric_violet',
  'acid_lime',
  'custom',
];
const VALID_AVATAR_FRAMES: readonly AvatarFrameType[] = [
  'none',
  'lime_ring',
  'y2k_orbit',
  'chrome_star',
  'pixel_border',
];
const VALID_PROFILE_FONTS: readonly TitleFont[] = ['display', 'hand', 'graffiti'];
const VALID_ACTIVITY_TYPES: readonly RichPresenceType[] = [
  'coding',
  'listening',
  'designing',
  'gaming',
  'freelance',
];
const VALID_FREEFORM_STICKERS: readonly StickerType[] = [
  'chrome_star',
  'triple_bang',
  'halftone_camera',
  'halftone_headphones',
  'hand_camera',
  'halftone_pencil',
  'y2k_orbit',
  'pixel_cursor',
  'smiley',
  'crown_lime',
  'halftone_burst',
  'lily_cutout',
  'tape_purple',
  'tape_black',
];

export const STICKER_BOMB_PALETTE: ReadonlyArray<{ type: StickerType; label: string }> = [
  { type: 'chrome_star', label: 'Chrome Star' },
  { type: 'triple_bang', label: 'Triple Bang' },
  { type: 'halftone_camera', label: 'SLR Camera' },
  { type: 'halftone_headphones', label: 'Headphones' },
  { type: 'hand_camera', label: 'Hand Camera' },
  { type: 'halftone_pencil', label: 'Sketch Pencil' },
  { type: 'y2k_orbit', label: 'Y2K Orbit' },
  { type: 'pixel_cursor', label: 'Pixel Cursor' },
  { type: 'smiley', label: 'Smiley' },
  { type: 'crown_lime', label: 'Lime Crown' },
];

export function normalizeActivity(raw?: Partial<RichPresenceActivity>): RichPresenceActivity {
  const base = DEFAULT_PROFILE_HEADER.activity;
  const type: RichPresenceType = VALID_ACTIVITY_TYPES.includes(raw?.type as RichPresenceType)
    ? (raw?.type as RichPresenceType)
    : base.type;

  return {
    enabled: typeof raw?.enabled === 'boolean' ? raw.enabled : base.enabled,
    type,
    title:
      typeof raw?.title === 'string' && raw.title.trim()
        ? raw.title.trim().slice(0, 60)
        : base.title,
    detail:
      typeof raw?.detail === 'string' && raw.detail.trim()
        ? raw.detail.trim().slice(0, 80)
        : base.detail,
    accentTag:
      typeof raw?.accentTag === 'string' && raw.accentTag.trim()
        ? raw.accentTag.trim().slice(0, 24)
        : base.accentTag,
  };
}

export function normalizeFreeformStickers(raw?: unknown): FreeformSticker[] {
  if (!Array.isArray(raw)) return DEFAULT_PROFILE_HEADER.freeformStickers;
  return raw
    .slice(0, 24)
    .map((item, idx) => {
      const s = (item && typeof item === 'object' ? item : {}) as Partial<FreeformSticker>;
      const type = VALID_FREEFORM_STICKERS.includes(s.type as StickerType)
        ? (s.type as StickerType)
        : 'chrome_star';
      const xPercent =
        typeof s.xPercent === 'number' && Number.isFinite(s.xPercent)
          ? Math.max(4, Math.min(96, Math.round(s.xPercent * 10) / 10))
          : 50;
      const yPercent =
        typeof s.yPercent === 'number' && Number.isFinite(s.yPercent)
          ? Math.max(6, Math.min(94, Math.round(s.yPercent * 10) / 10))
          : 50;
      const scale =
        typeof s.scale === 'number' && Number.isFinite(s.scale)
          ? Math.max(0.5, Math.min(2.2, Math.round(s.scale * 100) / 100))
          : 1;
      const rotation =
        typeof s.rotation === 'number' && Number.isFinite(s.rotation)
          ? Math.max(-180, Math.min(180, Math.round(s.rotation)))
          : 0;
      return {
        id:
          typeof s.id === 'string' && /^[a-zA-Z0-9_-]{2,64}$/.test(s.id)
            ? s.id
            : `stk-${idx + 1}`,
        type,
        xPercent,
        yPercent,
        scale,
        rotation,
      };
    });
}

export function normalizeProfile(
  raw?: Partial<ProfileHeader>,
  fallbackHandle?: string
): ProfileHeader {
  const base = DEFAULT_PROFILE_HEADER;
  const themePreset: ProfileThemePreset = VALID_THEME_PRESETS.includes(
    raw?.themePreset as ProfileThemePreset
  )
    ? (raw?.themePreset as ProfileThemePreset)
    : base.themePreset;

  const statusType: ProfileStatusType = VALID_STATUS_TYPES.includes(
    raw?.statusType as ProfileStatusType
  )
    ? (raw?.statusType as ProfileStatusType)
    : base.statusType;

  const avatarFrame: AvatarFrameType = VALID_AVATAR_FRAMES.includes(
    raw?.avatarFrame as AvatarFrameType
  )
    ? (raw?.avatarFrame as AvatarFrameType)
    : base.avatarFrame;

  const fontStyle: TitleFont = VALID_PROFILE_FONTS.includes(raw?.fontStyle as TitleFont)
    ? (raw?.fontStyle as TitleFont)
    : base.fontStyle;

  const rawBadges = Array.isArray(raw?.badges) ? raw.badges.slice(0, 8) : base.badges;
  const badges: ProfileBadge[] = rawBadges
    .map((b) => ({
      label: typeof b?.label === 'string' ? b.label.trim().slice(0, 28) : '',
      color: normalizeHexColor(b?.color, '#D4FF33'),
    }))
    .filter((b) => b.label.length > 0);

  return {
    displayName:
      typeof raw?.displayName === 'string' && raw.displayName.trim()
        ? raw.displayName.trim().slice(0, 60)
        : fallbackHandle || base.displayName,
    handle:
      typeof raw?.handle === 'string' && raw.handle.trim()
        ? raw.handle.trim().toLowerCase().replace(/^@/, '')
        : fallbackHandle || base.handle,
    role:
      typeof raw?.role === 'string' && raw.role.trim()
        ? raw.role.trim().slice(0, 80)
        : base.role,
    statusText:
      typeof raw?.statusText === 'string'
        ? raw.statusText.trim().slice(0, 60)
        : base.statusText,
    statusType,
    bio: typeof raw?.bio === 'string' ? raw.bio.trim().slice(0, 240) : base.bio,
    avatarUrl: sanitizeImageSource(raw?.avatarUrl) ?? base.avatarUrl,
    bannerUrl: sanitizeImageSource(raw?.bannerUrl) ?? base.bannerUrl,
    themePreset,
    primaryColor: normalizeHexColor(raw?.primaryColor, base.primaryColor),
    accentColor: normalizeHexColor(raw?.accentColor, base.accentColor),
    avatarFrame,
    fontStyle,
    badges: badges.length > 0 ? badges : base.badges,
    memberSince:
      typeof raw?.memberSince === 'string' && raw.memberSince.trim()
        ? raw.memberSince.trim().slice(0, 32)
        : base.memberSince,
    activity: normalizeActivity(raw?.activity),
    freeformStickers:
      raw?.freeformStickers !== undefined
        ? normalizeFreeformStickers(raw.freeformStickers)
        : base.freeformStickers,
  };
}

export function buildRemixDraft(source: PageConfig, sourceHandle?: string): PageConfig {
  const cleanSource = sourceHandle?.trim().toLowerCase().replace(/^@/, '') || source.profile.handle;
  return {
    themeMode: source.themeMode,
    bgPattern: source.bgPattern,
    profile: normalizeProfile(
      {
        ...source.profile,
        displayName: `${source.profile.displayName} Remix`,
        handle: 'remix-draft',
        statusText: `Remixed from @${cleanSource}`,
      },
      'remix-draft'
    ),
    blocks: source.blocks.map((block, index) => ({
      ...block,
      id: `${block.id}-rmx-${index + 1}`,
    })),
  };
}

export function extractHostname(raw?: string): string | null {
  const safe = sanitizeExternalUrl(raw);
  if (!safe || safe.startsWith('/')) return null;
  try {
    return new URL(safe).hostname;
  } catch {
    return null;
  }
}

export function getFaviconUrl(raw?: string): string | null {
  const host = extractHostname(raw);
  if (!host) return null;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
}

export function getGridSpanClass(
  size: BlockSize,
  type: BlockType,
  isMobilePreview = false
): string {
  if (type === 'divider') {
    return isMobilePreview ? 'col-span-2 row-span-1' : 'col-span-2 md:col-span-4 row-span-1';
  }
  switch (size) {
    case '2x1':
      return 'col-span-2 row-span-1';
    case '1x2':
      return 'col-span-1 row-span-2';
    case '2x2':
      return 'col-span-2 row-span-2';
    case '1x1':
    default:
      return 'col-span-1 row-span-1';
  }
}

export const BASE_STRAP_HEIGHT = 150;

export function computeLanyardTetherGeometry(
  x: number,
  y: number,
  baseStrapHeight = BASE_STRAP_HEIGHT
): {
  strapLength: number;
  strapAngleDeg: number;
  cardRotate: number;
} {
  const dy = Math.max(40, baseStrapHeight + y);
  const strapLength = Math.hypot(x, dy);
  const strapAngleDeg = -Math.atan2(x, dy) * (180 / Math.PI) || 0;
  const clampedX = Math.max(-200, Math.min(200, x));
  const cardRotate = -(clampedX / 200) * 10 || 0;
  return { strapLength, strapAngleDeg, cardRotate };
}

export function cycleBlockColor(current: CardColor): CardColor {
  const idx = CARD_COLORS.indexOf(current);
  if (idx === -1) return CARD_COLORS[0];
  return CARD_COLORS[(idx + 1) % CARD_COLORS.length];
}

export function getCardContrastClasses(color: CardColor): {
  text: string;
  muted: string;
  chipBg: string;
  border: string;
} {
  if (color === '#141414') {
    return {
      text: 'text-[#F4F4F2]',
      muted: 'text-[#F4F4F2]/75',
      chipBg: 'bg-[#F4F4F2]/12 text-[#F4F4F2]',
      border: 'border-[#2E2E2E]',
    };
  }
  return {
    text: 'text-[#141414]',
    muted: 'text-[#141414]/75',
    chipBg: 'bg-[#141414]/10 text-[#141414]',
    border: 'border-[#141414]',
  };
}

export function createDefaultBlock(type: BlockType, id: string): BentoBlock {
  switch (type) {
    case 'smart_link':
      return {
        id,
        type: 'smart_link',
        size: '1x1',
        title: 'New Corner Link',
        subtitle: 'Read the latest drop',
        url: 'https://are.na',
        color: '#FFFFFF',
        sticker: 'none',
      };
    case 'media':
      return {
        id,
        type: 'media',
        size: '2x2',
        title: 'Studio Print Issue 04',
        subtitle: 'Limited risograph run',
        badgeText: 'Featured Zine',
        imageUrl: '/src/assets/images/zine_risograph_poster_1796614340038.jpg',
        url: 'https://instagram.com',
        color: '#141414',
        sticker: 'tape_purple',
      };
    case 'note':
      return {
        id,
        type: 'note',
        size: '2x1',
        title: 'Open for Work',
        subtitle: 'Booking art direction & interactive zines for Q1.',
        badgeText: 'Available',
        color: '#D4FF33',
        sticker: 'smiley',
      };
    case 'embed':
      return {
        id,
        type: 'embed',
        size: '2x1',
        title: 'Late Night Print Mix',
        subtitle: 'Spotify · 42 min loop',
        url: 'https://open.spotify.com',
        embedKind: 'spotify',
        color: '#B469FF',
        sticker: 'none',
      };
    case 'divider':
      return {
        id,
        type: 'divider',
        size: '2x1',
        title: 'Selected Releases & Radio',
        subtitle: 'Archive 2026',
        color: '#141414',
        sticker: 'tape_black',
      };
  }
}

export function computeAnalyticsSummary(
  username: string,
  totalViews: number,
  clicksByBlockId: Record<string, number>,
  blocks: BentoBlock[],
  isSample: boolean
): AnalyticsSummary {
  const clickableBlocks = blocks.filter((b) => b.type !== 'divider');
  const breakdown: BlockClickStat[] = clickableBlocks
    .map((block, index) => ({
      blockId: block.id,
      title: block.title || 'Untitled Block',
      clicks: Math.max(0, clicksByBlockId[block.id] ?? 0),
      color: DONUT_PALETTE[index % DONUT_PALETTE.length],
    }))
    .sort((a, b) => b.clicks - a.clicks);

  const totalClicks = breakdown.reduce((sum, item) => sum + item.clicks, 0);
  const safeViews = Math.max(0, totalViews);
  const ctr = safeViews > 0 ? Math.round((totalClicks / safeViews) * 1000) / 10 : 0;
  const topBlock = breakdown.length > 0 && breakdown[0].clicks > 0 ? breakdown[0] : null;

  return {
    username,
    totalViews: safeViews,
    totalClicks,
    ctr,
    topBlock,
    breakdown,
    isSample,
  };
}

export function buildSampleAnalytics(blocks: BentoBlock[]): AnalyticsSummary {
  const sampleCounts: Record<string, number> = {};
  const weights = [412, 286, 194, 148, 92, 64];
  let idx = 0;
  let totalSampleClicks = 0;
  for (const block of blocks) {
    if (block.type !== 'divider') {
      const val = weights[idx % weights.length];
      sampleCounts[block.id] = val;
      totalSampleClicks += val;
      idx += 1;
    }
  }
  const realisticViews = Math.max(2400, Math.round(totalSampleClicks * 1.85));
  return computeAnalyticsSummary('preview', realisticViews, sampleCounts, blocks, true);
}

export const DEFAULT_PROFILE_HEADER: ProfileHeader = {
  displayName: 'Kiran Vance',
  handle: 'kiran',
  role: 'Printmaker & Creative Technologist',
  statusText: 'Cooking Issue 08 in Bandung',
  statusType: 'zine',
  bio: 'Printmaker, synth builder & digital zine editor in Bandung. Crafting tactile microsites, two-color risograph monographs & interactive audio experiments.',
  avatarUrl: '/src/assets/images/zine_creator_avatar_1796614340068.jpg',
  bannerUrl: 'linear-gradient(135deg, #6E35D9 0%, #B469FF 55%, #D4FF33 100%)',
  themePreset: 'discord_dark',
  primaryColor: '#1E1F22',
  accentColor: '#D4FF33',
  avatarFrame: 'lime_ring',
  fontStyle: 'display',
  badges: [
    { label: 'Risograph Press', color: '#D4FF33' },
    { label: 'Synth DIY', color: '#B469FF' },
    { label: 'Web Shaders', color: '#5CA4F5' },
  ],
  memberSince: 'Issue 01 · 2024',
  activity: {
    enabled: true,
    type: 'coding',
    title: 'Coding: ZineBento',
    detail: 'Shipping halftone shaders & risograph layouts',
    accentTag: 'LIVE BUILD',
  },
  freeformStickers: [
    {
      id: 'stk-default-star',
      type: 'chrome_star',
      xPercent: 10,
      yPercent: 11,
      scale: 0.9,
      rotation: -12,
    },
  ],
};

export const DEFAULT_PAGE_CONFIG: PageConfig = {
  themeMode: 'dark',
  bgPattern: 'dot_grid',
  profile: DEFAULT_PROFILE_HEADER,
  blocks: [
    {
      id: 'blk-risograph',
      type: 'media',
      size: '2x2',
      title: 'Dissent & Distortion Zine',
      subtitle: '48-page two-color risograph monograph',
      badgeText: 'Issue 07',
      imageUrl: '/src/assets/images/zine_risograph_poster_1796614340038.jpg',
      url: 'https://are.na',
      color: '#141414',
      sticker: 'chrome_star',
      titleFont: 'display',
    },
    {
      id: 'blk-status',
      type: 'note',
      size: '2x1',
      title: 'Open for Work',
      subtitle: 'Art direction, editorial microsites & custom print runs.',
      badgeText: 'Q1 Booking',
      color: '#D4FF33',
      sticker: 'paint_drip',
      titleFont: 'graffiti',
    },
    {
      id: 'blk-arena',
      type: 'smart_link',
      size: '1x1',
      title: 'Are.na Archive',
      subtitle: '140+ visual refs',
      url: 'https://www.are.na',
      color: '#FFFFFF',
      sticker: 'pixel_cursor',
      titleFont: 'display',
    },
    {
      id: 'blk-github',
      type: 'smart_link',
      size: '1x1',
      title: 'GitHub Lab',
      subtitle: 'Shaders & zine tools',
      url: 'https://github.com',
      color: '#B469FF',
      sticker: 'y2k_orbit',
      titleFont: 'display',
    },
    {
      id: 'blk-divider-1',
      type: 'divider',
      size: '2x1',
      title: 'Sound & Studio Dispatches',
      subtitle: 'Curated drops',
      color: '#141414',
      sticker: 'triple_bang',
      titleFont: 'display',
    },
    {
      id: 'blk-vinyl',
      type: 'media',
      size: '1x2',
      title: 'Structural Echoes LP',
      subtitle: 'Pressed 180g vinyl',
      badgeText: 'Listen',
      imageUrl: '/src/assets/images/zine_vinyl_cover_1796614341889.jpg',
      url: 'https://bandcamp.com',
      color: '#141414',
      sticker: 'lily_cutout',
      titleFont: 'display',
    },
    {
      id: 'blk-desk',
      type: 'media',
      size: '2x1',
      title: 'Hardware & Sketchbook Notes',
      subtitle: 'Inside my analog synth corner',
      badgeText: 'Studio Log',
      imageUrl: '/src/assets/images/zine_synth_desk_1796614340427.jpg',
      url: 'https://substack.com',
      color: '#FFFFFF',
      sticker: 'halftone_burst',
      titleFont: 'display',
    },
    {
      id: 'blk-spotify',
      type: 'embed',
      size: '1x1',
      title: 'Print Shop Radio',
      subtitle: 'Spotify Playlist',
      url: 'https://open.spotify.com',
      embedKind: 'spotify',
      color: '#D4FF33',
      sticker: 'halftone_headphones',
      titleFont: 'hand',
    },
    {
      id: 'blk-location',
      type: 'embed',
      size: '2x1',
      title: 'Bandung Studio Pin',
      subtitle: 'Jl. Braga · Sat Open Studio 13:00',
      url: 'https://maps.google.com',
      embedKind: 'location',
      color: '#FFFFFF',
      sticker: 'tape_purple',
      titleFont: 'display',
    },
  ],
};
