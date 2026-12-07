import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import { db, type PageRow, type UserRow } from '../db/database.ts';
import { hashPassword, signJwt, verifyJwt, verifyPassword } from '../lib/crypto.ts';
import {
  computeAnalyticsSummary,
  DEFAULT_PAGE_CONFIG,
  normalizeProfile,
  sanitizeExternalUrl,
  validateUsername,
} from '../../src/utils/bentoLogic.ts';
import type {
  BentoBlock,
  BgPattern,
  BlockSize,
  BlockType,
  CardColor,
  PageConfig,
  ProfileHeader,
  StickerType,
  ThemeMode,
  TitleFont,
} from '../../src/types/bento.ts';

interface AuthenticatedRequest extends Request {
  auth?: {
    userId: string;
    username: string;
  };
}

const VALID_SIZES: readonly BlockSize[] = ['1x1', '2x1', '1x2', '2x2'];
const VALID_TYPES: readonly BlockType[] = ['smart_link', 'media', 'note', 'embed', 'divider'];
const VALID_COLORS: readonly CardColor[] = ['#D4FF33', '#B469FF', '#FFFFFF', '#141414'];
const VALID_TITLE_FONTS: readonly TitleFont[] = ['display', 'hand', 'graffiti'];
const VALID_STICKERS: readonly StickerType[] = [
  'none',
  'tape_purple',
  'tape_black',
  'crown_lime',
  'smiley',
  'y2k_orbit',
  'pixel_cursor',
  'triple_bang',
  'halftone_burst',
  'lily_cutout',
  'paint_drip',
  'chrome_star',
  'halftone_camera',
  'halftone_headphones',
  'hand_camera',
  'halftone_pencil',
];

function sanitizePageState(raw: unknown, fallbackUsername: string): PageConfig {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Partial<PageConfig>;
  const themeMode: ThemeMode = input.themeMode === 'light' ? 'light' : 'dark';
  const bgPattern: BgPattern = input.bgPattern === 'dot_grid' ? 'dot_grid' : 'solid';

  const rawProfile =
    input.profile && typeof input.profile === 'object'
      ? (input.profile as Partial<ProfileHeader>)
      : undefined;
  const profile = normalizeProfile(
    {
      ...rawProfile,
      handle: fallbackUsername,
    },
    fallbackUsername
  );

  const rawBlocks = Array.isArray(input.blocks) ? input.blocks.slice(0, 40) : DEFAULT_PAGE_CONFIG.blocks;
  const blocks: BentoBlock[] = rawBlocks.map((item, idx) => {
    const b = (item && typeof item === 'object' ? item : {}) as Partial<BentoBlock>;
    const type: BlockType = VALID_TYPES.includes(b.type as BlockType)
      ? (b.type as BlockType)
      : 'smart_link';
    const size: BlockSize = VALID_SIZES.includes(b.size as BlockSize)
      ? (b.size as BlockSize)
      : '1x1';
    const color: CardColor = VALID_COLORS.includes(b.color as CardColor)
      ? (b.color as CardColor)
      : '#FFFFFF';
    const sticker: StickerType = VALID_STICKERS.includes(b.sticker as StickerType)
      ? (b.sticker as StickerType)
      : 'none';
    const titleFont: TitleFont = VALID_TITLE_FONTS.includes(b.titleFont as TitleFont)
      ? (b.titleFont as TitleFont)
      : 'display';

    return {
      id:
        typeof b.id === 'string' && /^[a-zA-Z0-9_-]{2,64}$/.test(b.id)
          ? b.id
          : `blk-${idx + 1}`,
      type,
      size,
      title: typeof b.title === 'string' ? b.title.trim().slice(0, 80) : 'Untitled',
      subtitle: typeof b.subtitle === 'string' ? b.subtitle.trim().slice(0, 140) : undefined,
      url: sanitizeExternalUrl(b.url),
      imageUrl: sanitizeExternalUrl(b.imageUrl),
      badgeText: typeof b.badgeText === 'string' ? b.badgeText.trim().slice(0, 32) : undefined,
      color,
      sticker,
      titleFont,
      embedKind:
        b.embedKind === 'spotify' || b.embedKind === 'youtube' || b.embedKind === 'location'
          ? b.embedKind
          : undefined,
    };
  });

  return {
    themeMode,
    bgPattern,
    profile,
    blocks,
  };
}

function hydrateProfileFromRow(user: UserRow, page: PageRow | undefined): ProfileHeader {
  let parsedProfile: Partial<ProfileHeader> | undefined;
  if (page?.profile_json) {
    try {
      parsedProfile = JSON.parse(page.profile_json) as Partial<ProfileHeader>;
    } catch {
      parsedProfile = undefined;
    }
  }
  return normalizeProfile(
    {
      ...parsedProfile,
      displayName: parsedProfile?.displayName ?? user.display_name ?? user.username,
      handle: user.username,
      bio: parsedProfile?.bio ?? user.bio ?? '',
      avatarUrl: parsedProfile?.avatarUrl ?? user.avatar_url ?? DEFAULT_PAGE_CONFIG.profile.avatarUrl,
    },
    user.username
  );
}

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const payload = await verifyJwt(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session token' });
    return;
  }
  req.auth = { userId: payload.sub, username: payload.username };
  next();
}

export const apiRouter = express.Router();

apiRouter.post('/auth/claim', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      username?: unknown;
      email?: unknown;
      password?: unknown;
      pageState?: unknown;
    };

    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!validateUsername(username)) {
      res.status(400).json({
        error: 'Username must be 3-20 characters using lowercase letters, numbers, _ or -.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const existingUser = db
      .prepare('SELECT id, username, email FROM users WHERE username = ? OR email = ?')
      .get(username, email) as { id: string; username: string; email: string } | undefined;

    if (existingUser) {
      if (existingUser.username === username) {
        res.status(409).json({ error: `Username @${username} is already claimed.` });
        return;
      }
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const userId = crypto.randomUUID();
    const { hash, salt } = await hashPassword(password);
    const cleanPage = sanitizePageState(body.pageState, username);

    db.exec('BEGIN');
    try {
      db.prepare(
        `INSERT INTO users (id, username, email, password_hash, salt, display_name, bio, avatar_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        userId,
        username,
        email,
        hash,
        salt,
        cleanPage.profile.displayName,
        cleanPage.profile.bio,
        cleanPage.profile.avatarUrl
      );

      db.prepare(
        `INSERT INTO pages (user_id, theme_mode, bg_pattern, blocks_json, profile_json)
         VALUES (?, ?, ?, ?, ?)`
      ).run(
        userId,
        cleanPage.themeMode,
        cleanPage.bgPattern,
        JSON.stringify(cleanPage.blocks),
        JSON.stringify(cleanPage.profile)
      );
      db.exec('COMMIT');
    } catch (txError) {
      db.exec('ROLLBACK');
      throw txError;
    }

    const token = await signJwt({ sub: userId, username });

    res.status(201).json({
      token,
      username,
      email,
      publicUrl: `/@${username}`,
      pageState: cleanPage,
    });
  } catch (err) {
    console.error('Error claiming username:', err);
    res.status(500).json({ error: 'Failed to claim username and publish page.' });
  }
});

apiRouter.post('/auth/login', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      identifier?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const identifierRaw =
      typeof body.identifier === 'string'
        ? body.identifier
        : typeof body.email === 'string'
        ? body.email
        : '';
    const identifier = identifierRaw.trim().toLowerCase().replace(/^@/, '');
    const password = typeof body.password === 'string' ? body.password : '';

    if (!identifier || !password) {
      res.status(400).json({ error: 'Username/email and password are required.' });
      return;
    }

    const user = db
      .prepare('SELECT * FROM users WHERE email = ? OR username = ?')
      .get(identifier, identifier) as UserRow | undefined;

    if (!user) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const valid = await verifyPassword(password, user.password_hash, user.salt);
    if (!valid) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const page = db
      .prepare('SELECT * FROM pages WHERE user_id = ?')
      .get(user.id) as PageRow | undefined;

    const blocks: BentoBlock[] = page
      ? (JSON.parse(page.blocks_json) as BentoBlock[])
      : DEFAULT_PAGE_CONFIG.blocks;

    const pageState: PageConfig = {
      themeMode: page?.theme_mode === 'light' ? 'light' : 'dark',
      bgPattern: page?.bg_pattern === 'dot_grid' ? 'dot_grid' : 'solid',
      profile: hydrateProfileFromRow(user, page),
      blocks,
    };

    const token = await signJwt({ sub: user.id, username: user.username });

    res.json({
      token,
      username: user.username,
      email: user.email,
      publicUrl: `/@${user.username}`,
      pageState,
    });
  } catch (err) {
    console.error('Error logging in:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

apiRouter.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.auth!.userId;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as UserRow | undefined;
  const page = db.prepare('SELECT * FROM pages WHERE user_id = ?').get(userId) as PageRow | undefined;

  if (!user || !page) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  res.json({
    username: user.username,
    email: user.email,
    publicUrl: `/@${user.username}`,
    pageState: {
      themeMode: page.theme_mode === 'light' ? 'light' : 'dark',
      bgPattern: page.bg_pattern === 'dot_grid' ? 'dot_grid' : 'solid',
      profile: hydrateProfileFromRow(user, page),
      blocks: JSON.parse(page.blocks_json) as BentoBlock[],
    },
  });
});

apiRouter.put('/pages/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId, username } = req.auth!;
    const cleanPage = sanitizePageState(req.body, username);

    db.exec('BEGIN');
    try {
      db.prepare(
        `UPDATE users SET display_name = ?, bio = ?, avatar_url = ? WHERE id = ?`
      ).run(
        cleanPage.profile.displayName,
        cleanPage.profile.bio,
        cleanPage.profile.avatarUrl,
        userId
      );

      db.prepare(
        `UPDATE pages
         SET theme_mode = ?, bg_pattern = ?, blocks_json = ?, profile_json = ?, updated_at = unixepoch()
         WHERE user_id = ?`
      ).run(
        cleanPage.themeMode,
        cleanPage.bgPattern,
        JSON.stringify(cleanPage.blocks),
        JSON.stringify(cleanPage.profile),
        userId
      );
      db.exec('COMMIT');
    } catch (txError) {
      db.exec('ROLLBACK');
      throw txError;
    }

    res.json({
      ok: true,
      username,
      publicUrl: `/@${username}`,
      pageState: cleanPage,
    });
  } catch (err) {
    console.error('Error updating page:', err);
    res.status(500).json({ error: 'Failed to save published page.' });
  }
});

apiRouter.get('/p/:username', (req: Request, res: Response) => {
  const rawUsername = String(req.params.username ?? '').trim().toLowerCase().replace(/^@/, '');
  if (!validateUsername(rawUsername)) {
    res.status(404).json({ error: 'Creator profile not found.' });
    return;
  }

  const user = db
    .prepare('SELECT * FROM users WHERE username = ?')
    .get(rawUsername) as UserRow | undefined;

  if (!user) {
    if (rawUsername === 'kiran' || rawUsername === 'demo') {
      db.prepare(
        `INSERT INTO analytics_events (username, block_id, event_type) VALUES (?, NULL, 'view')`
      ).run(rawUsername);

      res.json({
        username: rawUsername,
        pageState: {
          ...DEFAULT_PAGE_CONFIG,
          profile: {
            ...DEFAULT_PAGE_CONFIG.profile,
            handle: rawUsername,
          },
        },
      });
      return;
    }

    res.status(404).json({ error: `Creator @${rawUsername} has not published a corner yet.` });
    return;
  }

  const page = db
    .prepare('SELECT * FROM pages WHERE user_id = ?')
    .get(user.id) as PageRow | undefined;

  if (!page) {
    res.status(404).json({ error: 'Published page not found.' });
    return;
  }

  db.prepare(
    `INSERT INTO analytics_events (username, block_id, event_type) VALUES (?, NULL, 'view')`
  ).run(user.username);

  res.json({
    username: user.username,
    pageState: {
      themeMode: page.theme_mode === 'light' ? 'light' : 'dark',
      bgPattern: page.bg_pattern === 'dot_grid' ? 'dot_grid' : 'solid',
      profile: hydrateProfileFromRow(user, page),
      blocks: JSON.parse(page.blocks_json) as BentoBlock[],
    },
  });
});

apiRouter.post('/track/click', (req: Request, res: Response) => {
  try {
    let payload: { username?: unknown; blockId?: unknown } = {};
    if (typeof req.body === 'string') {
      payload = JSON.parse(req.body) as { username?: unknown; blockId?: unknown };
    } else if (req.body && typeof req.body === 'object') {
      payload = req.body as { username?: unknown; blockId?: unknown };
    }

    const username =
      typeof payload.username === 'string'
        ? payload.username.trim().toLowerCase().replace(/^@/, '')
        : '';
    const blockId = typeof payload.blockId === 'string' ? payload.blockId.trim().slice(0, 64) : '';

    if (!validateUsername(username) || !blockId) {
      res.status(400).json({ error: 'Invalid tracking payload.' });
      return;
    }

    db.prepare(
      `INSERT INTO analytics_events (username, block_id, event_type) VALUES (?, ?, 'click')`
    ).run(username, blockId);

    res.status(204).end();
  } catch {
    res.status(400).json({ error: 'Invalid tracking request.' });
  }
});

apiRouter.get('/analytics/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { userId, username } = req.auth!;
  const page = db.prepare('SELECT blocks_json FROM pages WHERE user_id = ?').get(userId) as
    | { blocks_json: string }
    | undefined;

  const blocks: BentoBlock[] = page ? (JSON.parse(page.blocks_json) as BentoBlock[]) : [];

  const viewRow = db
    .prepare(
      `SELECT COUNT(*) AS count FROM analytics_events WHERE username = ? AND event_type = 'view'`
    )
    .get(username) as { count: number };

  const clickRows = db
    .prepare(
      `SELECT block_id, COUNT(*) AS count
       FROM analytics_events
       WHERE username = ? AND event_type = 'click' AND block_id IS NOT NULL
       GROUP BY block_id`
    )
    .all(username) as Array<{ block_id: string; count: number }>;

  const clicksByBlockId: Record<string, number> = {};
  for (const row of clickRows) {
    clicksByBlockId[row.block_id] = row.count;
  }

  const summary = computeAnalyticsSummary(
    username,
    viewRow?.count ?? 0,
    clicksByBlockId,
    blocks,
    false
  );

  res.json(summary);
});
