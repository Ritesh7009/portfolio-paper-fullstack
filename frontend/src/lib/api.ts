import {
  ACHIEVEMENTS,
  PROJECTS,
  SKILL_DRAWERS,
  type Achievement,
  type Project,
  type SkillDrawer,
} from '../data/content';

export interface SiteData {
  projects: Project[];
  drawers: SkillDrawer[];
  achievements: Achievement[];
  fromApi: boolean;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return (await res.json()) as T;
}

/** Load live content from the API; fall back to the bundled copy if it is down. */
export async function loadSiteData(): Promise<SiteData> {
  try {
    const [projects, drawers, achievements] = await Promise.all([
      getJson<Project[]>('/api/projects'),
      getJson<SkillDrawer[]>('/api/skills'),
      getJson<Achievement[]>('/api/achievements'),
    ]);
    if (!Array.isArray(projects) || projects.length === 0) throw new Error('empty projects');
    return { projects, drawers, achievements, fromApi: true };
  } catch {
    return { projects: PROJECTS, drawers: SKILL_DRAWERS, achievements: ACHIEVEMENTS, fromApi: false };
  }
}

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  website: string; // honeypot — humans leave this empty
}

export async function sendContact(payload: ContactPayload): Promise<void> {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
}

export interface PongScore {
  name: string;
  score: number;
  created_at: string;
}

export async function loadScores(): Promise<PongScore[]> {
  return getJson<PongScore[]>('/api/pong/scores');
}

export async function submitScore(name: string, score: number): Promise<PongScore[]> {
  const res = await fetch('/api/pong/scores', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, score }),
  });
  const body = (await res.json().catch(() => ({}))) as { error?: string; scores?: PongScore[] };
  if (!res.ok || !body.scores) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body.scores;
}

/** Fire a paper-confetti burst at viewport coordinates. */
export function confettiBurst(x?: number, y?: number): void {
  window.dispatchEvent(
    new CustomEvent('paper-confetti', {
      detail: { x: x ?? window.innerWidth / 2, y: y ?? window.innerHeight / 3 },
    }),
  );
}
