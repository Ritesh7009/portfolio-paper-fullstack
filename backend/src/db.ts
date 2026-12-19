import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);

export interface ContactRow {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface ScoreRow {
  name: string;
  score: number;
  created_at: string;
}

interface Store {
  addContact(name: string, email: string, message: string): ContactRow;
  listContacts(): ContactRow[];
  addScore(name: string, score: number): void;
  topScores(limit: number): ScoreRow[];
  readonly engine: string;
}

const DATA_DIR = process.env.DATA_DIR ?? join(process.cwd(), 'data');
mkdirSync(DATA_DIR, { recursive: true });

function sqliteStore(): Store {
  // node:sqlite ships with Node 22+; typed loosely to avoid @types gaps.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');
  const db = new DatabaseSync(join(DATA_DIR, 'portfolio.db'));
  db.exec(`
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
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  return {
    engine: 'sqlite',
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
    addScore(name, score) {
      db.prepare('INSERT INTO pong_scores (name, score) VALUES (?, ?)').run(name, score);
    },
    topScores(limit) {
      return db
        .prepare('SELECT name, score, created_at FROM pong_scores ORDER BY score DESC, id ASC LIMIT ?')
        .all(limit) as unknown as ScoreRow[];
    },
  };
}

function jsonStore(): Store {
  const file = join(DATA_DIR, 'portfolio.json');
  interface Shape { contacts: ContactRow[]; scores: ScoreRow[]; nextId: number }
  const load = (): Shape =>
    existsSync(file)
      ? (JSON.parse(readFileSync(file, 'utf8')) as Shape)
      : { contacts: [], scores: [], nextId: 1 };
  const save = (s: Shape) => writeFileSync(file, JSON.stringify(s, null, 2));
  return {
    engine: 'json-fallback',
    addContact(name, email, message) {
      const s = load();
      const row: ContactRow = {
        id: s.nextId++, name, email, message,
        created_at: new Date().toISOString(),
      };
      s.contacts.push(row);
      save(s);
      return row;
    },
    listContacts() {
      return [...load().contacts].reverse();
    },
    addScore(name, score) {
      const s = load();
      s.scores.push({ name, score, created_at: new Date().toISOString() });
      save(s);
    },
    topScores(limit) {
      return [...load().scores].sort((a, b) => b.score - a.score).slice(0, limit);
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
