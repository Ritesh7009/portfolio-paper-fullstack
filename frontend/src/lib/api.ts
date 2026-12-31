import {
  ACHIEVEMENTS,
  EXPERIENCE,
  PROJECTS,
  SKILL_DRAWERS,
  type Achievement,
  type ArcadeGame,
  type ExperienceItem,
  type Project,
  type SkillDrawer,
} from '../data/content';

/**
 * Optional absolute API base for split frontend/backend deployments (e.g. Render static site + web service).
 * Defaults to '' (same-origin relative /api/*) so production never hardcodes localhost or relies on Vite's dev proxy.
 */
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/+$/, '') ?? '';

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export interface SiteData {
  projects: Project[];
  drawers: SkillDrawer[];
  experience: ExperienceItem[];
  achievements: Achievement[];
  fromApi: boolean;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(apiUrl(path), { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return (await res.json()) as T;
}

/** Load live content from the API; fall back cleanly to the bundled copy if offline. */
export async function loadSiteData(): Promise<SiteData> {
  // A split static deployment already contains the complete versioned content.
  // Do not wake the API just to render a recruiter's first visit.
  if (API_BASE) return { projects: PROJECTS, drawers: SKILL_DRAWERS, experience: EXPERIENCE, achievements: ACHIEVEMENTS, fromApi: false };
  try {
    const [projects, drawers, experience, achievements] = await Promise.all([
      getJson<Project[]>('/api/projects'),
      getJson<SkillDrawer[]>('/api/skills'),
      getJson<ExperienceItem[]>('/api/experience'),
      getJson<Achievement[]>('/api/achievements'),
    ]);
    if (!Array.isArray(projects) || projects.length === 0) throw new Error('empty projects');
    return { projects, drawers, experience, achievements, fromApi: true };
  } catch {
    return {
      projects: PROJECTS,
      drawers: SKILL_DRAWERS,
      experience: EXPERIENCE,
      achievements: ACHIEVEMENTS,
      fromApi: false,
    };
  }
}

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  website: string; // honeypot — humans leave this empty
}

export async function sendContact(payload: ContactPayload): Promise<{ id?: number }> {
  const res = await fetch(apiUrl('/api/contact'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = (await res.json().catch(() => ({}))) as { error?: string; id?: number };
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body;
}

export interface ScoreEntry {
  name: string;
  score: number;
  game: ArcadeGame;
  created_at: string;
}

const LOCAL_SCORE_KEY = 'paper-arcade-scores-v1';

function readLocalScores(game: ArcadeGame): ScoreEntry[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SCORE_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as ScoreEntry[];
    return all
      .filter((s) => s.game === game)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  } catch {
    return [];
  }
}

function writeLocalScore(entry: ScoreEntry): ScoreEntry[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SCORE_KEY);
    const all = raw ? (JSON.parse(raw) as ScoreEntry[]) : [];
    const next = [...all, entry];
    window.localStorage.setItem(LOCAL_SCORE_KEY, JSON.stringify(next.slice(-100)));
    return next
      .filter((s) => s.game === entry.game)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  } catch {
    return [entry];
  }
}

export async function loadScores(game: ArcadeGame): Promise<{ scores: ScoreEntry[]; source: 'api' | 'local' }> {
  try {
    const scores = await getJson<ScoreEntry[]>(`/api/scores?game=${encodeURIComponent(game)}`);
    return { scores, source: 'api' };
  } catch {
    return { scores: readLocalScores(game), source: 'local' };
  }
}

export async function submitScore(
  name: string,
  score: number,
  game: ArcadeGame,
): Promise<{ scores: ScoreEntry[]; source: 'api' | 'local' }> {
  try {
    const res = await fetch(apiUrl('/api/scores'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, score, game }),
    });
    const body = (await res.json().catch(() => ({}))) as { error?: string; scores?: ScoreEntry[] };
    if (!res.ok) {
      throw new Error(body.error ?? `Request failed (${res.status})`);
    }
    if (!body.scores) throw new Error('Unexpected response from leaderboard API');
    return { scores: body.scores, source: 'api' };
  } catch (err) {
    // Only fall back to localStorage when the API is unreachable (network error), not on validation/409 errors.
    if (err instanceof TypeError) {
      const scores = writeLocalScore({ name, score, game, created_at: new Date().toISOString() });
      return { scores, source: 'local' };
    }
    throw err;
  }
}

/** Fire a paper-confetti burst at viewport coordinates. */
export function confettiBurst(x?: number, y?: number): void {
  window.dispatchEvent(
    new CustomEvent('paper-confetti', {
      detail: { x: x ?? window.innerWidth / 2, y: y ?? window.innerHeight / 3 },
    }),
  );
}
