import { ARCADE_GAMES, type ArcadeGame } from '../data/content';
import { GAME_META } from './arcade';

export const LOCAL_SCORES_KEY = 'paper-arcade-local-v1';
export const MAX_LOCAL_ENTRIES = 10;

export interface LocalScoreEntry {
  name: string;
  score: number;
  createdAt: string;
}

export interface GameLocalState {
  highScore: number;
  entries: LocalScoreEntry[];
}

export type AllLocalScores = Record<ArcadeGame, GameLocalState>;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function emptyState(): AllLocalScores {
  return {
    pong: { highScore: 0, entries: [] },
    snake: { highScore: 0, entries: [] },
    breakout: { highScore: 0, entries: [] },
    dodge: { highScore: 0, entries: [] },
  };
}

function getDefaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function clampScore(game: ArcadeGame, raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(GAME_META[game].maxScore, Math.floor(raw)));
}

function sanitizeName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 24);
}

function sanitizeEntries(game: ArcadeGame, raw: unknown): LocalScoreEntry[] {
  if (!Array.isArray(raw)) return [];
  const valid: LocalScoreEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as { name?: unknown; score?: unknown; createdAt?: unknown };
    const name = typeof obj.name === 'string' ? sanitizeName(obj.name) : '';
    const score = typeof obj.score === 'number' ? clampScore(game, obj.score) : 0;
    const createdAt =
      typeof obj.createdAt === 'string' && obj.createdAt.length > 0
        ? obj.createdAt
        : new Date(0).toISOString();
    if (!name || score <= 0) continue;
    valid.push({ name, score, createdAt });
  }
  valid.sort((a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt));
  return valid.slice(0, MAX_LOCAL_ENTRIES);
}

export function readAllLocalScores(storage: StorageLike | null = getDefaultStorage()): AllLocalScores {
  const base = emptyState();
  if (!storage) return base;
  try {
    const raw = storage.getItem(LOCAL_SCORES_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return base;
    const record = parsed as Record<string, unknown>;
    for (const game of ARCADE_GAMES) {
      const node = record[game];
      if (!node || typeof node !== 'object') continue;
      const g = node as { highScore?: unknown; entries?: unknown };
      const entries = sanitizeEntries(game, g.entries);
      const bestEntry = entries[0]?.score ?? 0;
      const rawBest = typeof g.highScore === 'number' ? clampScore(game, g.highScore) : 0;
      base[game] = {
        highScore: Math.max(rawBest, bestEntry),
        entries,
      };
    }
    return base;
  } catch {
    return base;
  }
}

function writeAllLocalScores(
  data: AllLocalScores,
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(LOCAL_SCORES_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function getGameLocalState(
  game: ArcadeGame,
  storage: StorageLike | null = getDefaultStorage(),
): GameLocalState {
  return readAllLocalScores(storage)[game];
}

export function recordHighScore(
  game: ArcadeGame,
  rawScore: number,
  storage: StorageLike | null = getDefaultStorage(),
): { highScore: number; isNewBest: boolean } {
  const score = clampScore(game, rawScore);
  const all = readAllLocalScores(storage);
  const current = all[game];
  if (score > current.highScore) {
    all[game] = {
      highScore: score,
      entries: current.entries,
    };
    writeAllLocalScores(all, storage);
    return { highScore: score, isNewBest: true };
  }
  return { highScore: current.highScore, isNewBest: false };
}

export function saveLocalScore(
  game: ArcadeGame,
  rawName: string,
  rawScore: number,
  storage: StorageLike | null = getDefaultStorage(),
): { state: GameLocalState; saved: boolean; error?: string } {
  const name = sanitizeName(rawName);
  if (!name) {
    return {
      state: getGameLocalState(game, storage),
      saved: false,
      error: 'Enter your name first (1–24 characters).',
    };
  }
  const score = clampScore(game, rawScore);
  if (score <= 0) {
    return {
      state: getGameLocalState(game, storage),
      saved: false,
      error: 'Score must be greater than 0 to save.',
    };
  }

  const all = readAllLocalScores(storage);
  const current = all[game];
  const entries = [
    ...current.entries,
    { name, score, createdAt: new Date().toISOString() },
  ]
    .sort((a, b) => b.score - a.score || b.createdAt.localeCompare(a.createdAt))
    .slice(0, MAX_LOCAL_ENTRIES);

  const nextState: GameLocalState = {
    highScore: Math.max(current.highScore, score),
    entries,
  };
  all[game] = nextState;
  const ok = writeAllLocalScores(all, storage);
  if (!ok) {
    return {
      state: nextState,
      saved: false,
      error: 'Browser localStorage is unavailable — score could not be persisted.',
    };
  }
  return { state: nextState, saved: true };
}

export function clearGameScores(
  game: ArcadeGame,
  storage: StorageLike | null = getDefaultStorage(),
): GameLocalState {
  const all = readAllLocalScores(storage);
  const cleared: GameLocalState = { highScore: 0, entries: [] };
  all[game] = cleared;
  writeAllLocalScores(all, storage);
  return cleared;
}
