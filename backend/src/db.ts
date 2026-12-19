import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { ArcadeGame } from './data.js';

const require = createRequire(import.meta.url);

export interface ContactRow {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface ScoreRow {
  id?: number;
  name: string;
  score: number;
  game: ArcadeGame;
  created_at: string;
}

export interface Store {
  addContact(name: string, email: string, message: string): ContactRow;
  listContacts(): ContactRow[];
  addScore(name: string, score: number, game?: ArcadeGame): ScoreRow;
  topScores(limit: number, game?: ArcadeGame): ScoreRow[];
  checkHealth(): void;
  readonly engine: string;
}

const DB_PATH = process.env.DB_PATH?.trim();
const DATA_DIR = DB_PATH ? dirname(DB_PATH) : (process.env.DATA_DIR?.trim() || join(process.cwd(), 'data'));
const SQLITE_FILE = DB_PATH || join(DATA_DIR, 'portfolio.db');
mkdirSync(DATA_DIR, { recursive: true });

function sqliteStore(): Store {
  // node:sqlite ships natively with Node 22+ (zero native npm addon required).
  const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');
  const db = new DatabaseSync(SQLITE_FILE);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS pong_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      score INTEGER NOT NULL,
      game TEXT NOT NULL DEFAULT 'pong',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe non-destructive migration for pre-existing pong_scores tables without a game column.
  const cols = db.prepare('PRAGMA table_info(pong_scores)').all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === 'game')) {
    db.exec("ALTER TABLE pong_scores ADD COLUMN game TEXT NOT NULL DEFAULT 'pong'");
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_pong_scores_game_score ON pong_scores (game, score DESC, id ASC)');

  return {
    engine: 'sqlite',
    checkHealth() {
      db.prepare('SELECT 1').get();
    },
    addContact(name, email, message) {
      const info = db
        .prepare('INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)')
        .run(name, email, message);
      return db
        .prepare('SELECT id, name, email, message, created_at FROM contact_messages WHERE id = ?')
        .get(Number(info.lastInsertRowid)) as unknown as ContactRow;
    },
    listContacts() {
      return db
        .prepare('SELECT id, name, email, message, created_at FROM contact_messages ORDER BY id DESC')
        .all() as unknown as ContactRow[];
    },
    addScore(name, score, game = 'pong') {
      const info = db
        .prepare('INSERT INTO pong_scores (name, score, game) VALUES (?, ?, ?)')
        .run(name, score, game);
      return db
        .prepare('SELECT id, name, score, game, created_at FROM pong_scores WHERE id = ?')
        .get(Number(info.lastInsertRowid)) as unknown as ScoreRow;
    },
    topScores(limit, game) {
      if (game) {
        return db
          .prepare(
            'SELECT name, score, game, created_at FROM pong_scores WHERE game = ? ORDER BY score DESC, id ASC LIMIT ?',
          )
          .all(game, limit) as unknown as ScoreRow[];
      }
      return db
        .prepare('SELECT name, score, game, created_at FROM pong_scores ORDER BY score DESC, id ASC LIMIT ?')
        .all(limit) as unknown as ScoreRow[];
    },
  };
}

function jsonStore(): Store {
  const file = join(DATA_DIR, 'portfolio.json');
  interface Shape {
    contacts: ContactRow[];
    scores: ScoreRow[];
    nextId: number;
  }
  const load = (): Shape => {
    if (!existsSync(file)) return { contacts: [], scores: [], nextId: 1 };
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as Partial<Shape>;
    return {
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
      scores: Array.isArray(parsed.scores)
        ? parsed.scores.map((s) => ({ ...s, game: s.game ?? 'pong' }))
        : [],
      nextId: typeof parsed.nextId === 'number' ? parsed.nextId : 1,
    };
  };
  const save = (s: Shape) => writeFileSync(file, JSON.stringify(s, null, 2));
  return {
    engine: 'json-fallback',
    checkHealth() {
      load();
    },
    addContact(name, email, message) {
      const s = load();
      const row: ContactRow = {
        id: s.nextId++,
        name,
        email,
        message,
        created_at: new Date().toISOString(),
      };
      s.contacts.push(row);
      save(s);
      return row;
    },
    listContacts() {
      return [...load().contacts].reverse();
    },
    addScore(name, score, game = 'pong') {
      const s = load();
      const row: ScoreRow = {
        id: s.nextId++,
        name,
        score,
        game,
        created_at: new Date().toISOString(),
      };
      s.scores.push(row);
      save(s);
      return row;
    },
    topScores(limit, game) {
      return [...load().scores]
        .filter((s) => !game || s.game === game)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
    },
  };
}

function createStore(): Store {
  try {
    return sqliteStore();
  } catch (err) {
    console.warn('[db] node:sqlite unavailable, using JSON fallback:', err);
    return jsonStore();
  }
}

export const store: Store = createStore();
