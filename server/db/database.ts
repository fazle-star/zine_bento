import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'zine-bento.db');

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    display_name TEXT,
    bio TEXT,
    avatar_url TEXT,
    created_at INTEGER DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS pages (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    theme_mode TEXT NOT NULL DEFAULT 'dark',
    bg_pattern TEXT NOT NULL DEFAULT 'solid',
    blocks_json TEXT NOT NULL,
    profile_json TEXT,
    updated_at INTEGER DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS analytics_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    block_id TEXT,
    event_type TEXT CHECK(event_type IN ('view', 'click')) NOT NULL,
    created_at INTEGER DEFAULT (unixepoch())
  );

  CREATE INDEX IF NOT EXISTS idx_analytics_user_type
    ON analytics_events(username, event_type);
`);

const pageColumns = db.prepare(`PRAGMA table_info(pages)`).all() as Array<{ name: string }>;
if (!pageColumns.some((col) => col.name === 'profile_json')) {
  db.exec(`ALTER TABLE pages ADD COLUMN profile_json TEXT;`);
}

export interface UserRow {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  salt: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
}

export interface PageRow {
  user_id: string;
  theme_mode: string;
  bg_pattern: string;
  blocks_json: string;
  profile_json: string | null;
  updated_at: number;
}
