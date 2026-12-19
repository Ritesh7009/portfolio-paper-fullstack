import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderCvHtml } from './cv.js';
import { ACHIEVEMENTS, PROJECTS, SKILL_DRAWERS } from './data.js';
import { store } from './db.js';

const PORT = Number(process.env.PORT ?? 4000);
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '32kb' }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

/* ---------------------------------- API ---------------------------------- */

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'portfolio-paper-api', store: store.engine, time: new Date().toISOString() });
});

app.get('/api/projects', (_req, res) => res.json(PROJECTS));
app.get('/api/skills', (_req, res) => res.json(SKILL_DRAWERS));
app.get('/api/achievements', (_req, res) => res.json(ACHIEVEMENTS));

app.get('/api/cv', (_req, res) => {
  res.type('html').send(renderCvHtml());
});

/* Contact: validated, honeypot, basic per-IP rate limit. */
const contactHits = new Map<string, number[]>();
const CONTACT_LIMIT = 5;
const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

app.post('/api/contact', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';

  if (honeypot) {
    // Bots fill the hidden field; pretend success, store nothing.
    res.status(201).json({ ok: true });
    return;
  }
  if (name.length < 2 || name.length > 80) {
    res.status(400).json({ error: 'Please enter your name (2–80 characters).' });
    return;
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (message.length < 10 || message.length > 2000) {
    res.status(400).json({ error: 'Message must be 10–2000 characters.' });
    return;
  }

  const ip = req.ip ?? 'unknown';
  const now = Date.now();
  const hits = (contactHits.get(ip) ?? []).filter((t) => now - t < CONTACT_WINDOW_MS);
  if (hits.length >= CONTACT_LIMIT) {
    res.status(429).json({ error: 'Too many messages — please wait a few minutes and try again.' });
    return;
  }
  hits.push(now);
  contactHits.set(ip, hits);

  const row = store.addContact(name, email, message);
  res.status(201).json({ ok: true, id: row.id });
});

/* Pong leaderboard */
app.get('/api/pong/scores', (_req, res) => {
  res.json(store.topScores(10));
});

app.post('/api/pong/scores', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
  const score = typeof body.score === 'number' ? body.score : NaN;
  if (name.length < 1 || name.length > 24) {
    res.status(400).json({ error: 'Name must be 1–24 characters.' });
    return;
  }
  if (!Number.isInteger(score) || score < 0 || score > 999) {
    res.status(400).json({ error: 'Score must be a whole number between 0 and 999.' });
    return;
  }
  store.addScore(name, score);
  res.status(201).json({ ok: true, scores: store.topScores(10) });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

/* --------------------- Serve built frontend (production) ------------------ */

const here = dirname(fileURLToPath(import.meta.url));
const distCandidates = [
  join(here, '..', '..', 'frontend', 'dist'), // backend/dist -> ../../frontend/dist
  join(process.cwd(), 'frontend', 'dist'),
  join(process.cwd(), '..', 'frontend', 'dist'),
];
const dist = distCandidates.find((p) => existsSync(join(p, 'index.html')));
if (dist) {
  app.use(express.static(dist, { maxAge: '1h', index: false }));
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    res.sendFile(join(dist, 'index.html'));
  });
  console.log(`[web] serving built frontend from ${dist}`);
} else {
  console.log('[web] no frontend build found — API only (run the Vite dev server for the site)');
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`[api] portfolio-paper-api listening on http://localhost:${PORT} (store: ${store.engine})`);
});
