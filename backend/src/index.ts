import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderCvHtml } from './cv.js';
import {
  ACHIEVEMENTS,
  ARCADE_GAMES,
  EXPERIENCE,
  GAME_MAX_SCORE,
  PROJECTS,
  SITE_ORIGIN,
  SKILL_DRAWERS,
  isArcadeGame,
} from './data.js';
import { store, type ContactRow } from './db.js';

const PORT = Number(process.env.PORT ?? 3000);
const NODE_ENV = process.env.NODE_ENV ?? 'development';
const CONTACT_WEBHOOK_URL = process.env.CONTACT_WEBHOOK_URL?.trim() ?? '';
const RESEND_API_KEY = process.env.RESEND_API_KEY?.trim() ?? '';
const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL?.trim() ?? '';
const CONTACT_FROM_EMAIL = process.env.CONTACT_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const defaultLocalOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];

const configuredOrigins = (process.env.CORS_ORIGINS ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter((s) => s && s !== '*');

const allowedOrigins = configuredOrigins.length > 0 ? configuredOrigins : [SITE_ORIGIN, 'https://www.ritesh.dev', 'https://ritesh.ai.studio', ...defaultLocalOrigins];

app.use(
  cors({
    origin(origin, cb) {
      // Allow same-origin / server-to-server requests with no Origin header.
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      // In non-production previews, do not crash same-origin requests; omit CORS header.
      return cb(null, false);
    },
  }),
);
app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.path.startsWith('/api/')) {
    res.setHeader('X-Frame-Options', 'DENY');
  }
  next();
});

/* ------------------------------ Helpers ---------------------------------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/;

function readString(body: unknown, field: string): string {
  if (body === null || typeof body !== 'object' || !(field in body)) return '';
  const value = (body as Record<string, unknown>)[field];
  if (typeof value !== 'string') return '';
  if (field === 'message') {
    return value
      .replace(/\r\n?/g, '\n')
      .replace(/\p{Cc}/gu, (c) => (c === '\n' || c === '\t' ? c : ''))
      .trim();
  }
  if (field === 'website') return value.trim();
  return CONTROL_CHARS_RE.test(value) ? '' : value.trim();
}

function digest(...fields: unknown[]): string {
  return createHash('sha256').update(JSON.stringify(fields)).digest('hex');
}

function createDedupeCache(ttlMs: number) {
  const expires = new Map<string, number>();
  return {
    has(key: string): boolean {
      const now = Date.now();
      for (const [k, deadline] of expires) {
        if (deadline > now) break;
        expires.delete(k);
      }
      return expires.has(key);
    },
    record(key: string): void {
      if (expires.size >= 2000) {
        const firstKey = expires.keys().next().value;
        if (firstKey !== undefined) expires.delete(firstKey);
      }
      expires.set(key, Date.now() + ttlMs);
    },
  };
}

function createRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = req.ip ?? 'unknown';
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      res.status(429).json({ error: 'Too many requests — please wait a few minutes and try again.' });
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [ip, times] of hits) {
        if (times.every((t) => now - t >= windowMs)) hits.delete(ip);
      }
    }
    next();
  };
}

function isBlockedWebhookHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (h === 'localhost' || h === '::1' || h === '0.0.0.0' || h.endsWith('.local')) return true;
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  if (h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80:')) return true;
  return false;
}

function notifyWebhook(urlStr: string, row: ContactRow): void {
  try {
    const parsed = new URL(urlStr);
    if (!/^https?:$/.test(parsed.protocol) || parsed.username || parsed.password) return;
    if (NODE_ENV === 'production' && parsed.protocol !== 'https:') return;
    if (isBlockedWebhookHost(parsed.hostname)) return;
  } catch {
    return;
  }
  const summary = `New portfolio contact submission (#${row.id})`;
  void fetch(urlStr, {
    method: 'POST',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: summary,
      text: summary,
      contact: {
        id: row.id,
        name: row.name,
        email: row.email,
        message: row.message,
        created_at: row.created_at,
      },
    }),
    signal: AbortSignal.timeout(5000),
  })
    .then((res) => {
      void res.body?.cancel().catch(() => {});
      if (!res.ok) console.error(`[webhook] returned HTTP ${res.status} for contact #${row.id}`);
    })
    .catch(() => {
      console.error(`[webhook] delivery failed for contact #${row.id}`);
    });
}

function notifyEmail(row: ContactRow): void {
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) return;
  const bodyText = [
    `New portfolio contact message (#${row.id})`,
    `From: ${row.name} <${row.email}>`,
    `Received: ${row.created_at}`,
    '',
    row.message,
  ].join('\n');

  void fetch('https://api.resend.com/emails', {
    method: 'POST',
    redirect: 'error',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: CONTACT_FROM_EMAIL,
      to: [CONTACT_TO_EMAIL],
      reply_to: row.email,
      subject: `Portfolio contact from ${row.name}`,
      text: bodyText,
    }),
    signal: AbortSignal.timeout(5000),
  })
    .then((res) => {
      void res.body?.cancel().catch(() => {});
      if (!res.ok) console.error(`[email] Resend returned HTTP ${res.status} for contact #${row.id}`);
    })
    .catch(() => {
      console.error(`[email] delivery failed for contact #${row.id}`);
    });
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const contactLimiter = createRateLimiter(5, RATE_WINDOW_MS);
const scoreLimiter = createRateLimiter(12, RATE_WINDOW_MS);
const recentContacts = createDedupeCache(10 * 60 * 1000);
const recentScores = createDedupeCache(60 * 1000);

/* ---------------------------------- API ---------------------------------- */

app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    store.checkHealth();
  } catch {
    res.status(503).json({ ok: false, status: 'unavailable' });
    return;
  }
  res.json({
    ok: true,
    status: 'ok',
    service: 'portfolio-paper-api',
    store: store.engine,
    time: new Date().toISOString(),
  });
});

app.get('/api/projects', (_req, res) => res.json(PROJECTS));
app.get('/api/projects/:id', (req, res) => {
  const project = PROJECTS.find((p) => p.id === req.params.id);
  if (!project) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }
  res.json(project);
});
app.get('/api/skills', (_req, res) => res.json(SKILL_DRAWERS));
app.get('/api/experience', (_req, res) => res.json(EXPERIENCE));
app.get('/api/achievements', (_req, res) => res.json(ACHIEVEMENTS));

app.get('/api/cv', (_req, res) => {
  res.type('html').send(renderCvHtml());
});

app.post('/api/contact', contactLimiter, (req: Request, res: Response) => {
  // Hidden honeypot field: silently accept bot fills without persisting.
  if (readString(req.body, 'website').length > 0) {
    res.status(201).json({ ok: true });
    return;
  }

  const name = readString(req.body, 'name');
  const email = readString(req.body, 'email');
  const message = readString(req.body, 'message');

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

  const dedupeKey = digest(req.ip ?? 'unknown', email.toLowerCase(), message);
  if (recentContacts.has(dedupeKey)) {
    res.status(409).json({ error: 'This exact message was already received recently.' });
    return;
  }

  let row: ContactRow;
  try {
    row = store.addContact(name, email, message);
  } catch (err) {
    console.error('[contact] failed to persist message:', err);
    res.status(503).json({ error: 'Could not save message right now — please email directly instead.' });
    return;
  }

  recentContacts.record(dedupeKey);
  res.status(201).json({ ok: true, id: row.id });
  if (CONTACT_WEBHOOK_URL) notifyWebhook(CONTACT_WEBHOOK_URL, row);
  if (RESEND_API_KEY && CONTACT_TO_EMAIL) notifyEmail(row);
});

function handleGetScores(req: Request, res: Response, forcedGame?: string): void {
  const rawGame = forcedGame ?? req.query['game'];
  if (rawGame !== undefined) {
    if (!isArcadeGame(rawGame)) {
      res.status(400).json({ error: `game must be one of: ${ARCADE_GAMES.join(', ')}` });
      return;
    }
    try {
      res.json(store.topScores(10, rawGame));
    } catch {
      res.status(503).json({ error: 'Leaderboard temporarily unavailable' });
    }
    return;
  }
  try {
    res.json(store.topScores(10));
  } catch {
    res.status(503).json({ error: 'Leaderboard temporarily unavailable' });
  }
}

function handlePostScore(req: Request, res: Response, forcedGame?: string): void {
  const bodyObj =
    req.body !== null && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  const rawGame = forcedGame ?? bodyObj['game'];
  if (rawGame !== undefined && !isArcadeGame(rawGame)) {
    res.status(400).json({ error: `game must be one of: ${ARCADE_GAMES.join(', ')}` });
    return;
  }
  const game = isArcadeGame(rawGame) ? rawGame : 'pong';
  const name = readString(req.body, 'name').replace(/\s+/g, ' ');
  const score = typeof bodyObj['score'] === 'number' ? bodyObj['score'] : Number.NaN;
  const maxScore = GAME_MAX_SCORE[game];

  if (name.length < 1 || name.length > 24) {
    res.status(400).json({ error: 'Name must be 1–24 characters.' });
    return;
  }
  if (!Number.isInteger(score) || score < 1 || score > maxScore) {
    res.status(400).json({ error: `Score must be a whole number between 1 and ${maxScore}.` });
    return;
  }
  if (game === 'pong' && score !== maxScore) {
    res.status(400).json({ error: 'Pong leaderboard entries require an 11-point win.' });
    return;
  }
  if ((game === 'snake' || game === 'breakout') && score % 10 !== 0) {
    res.status(400).json({ error: 'Snake and Breakout scores must be multiples of 10.' });
    return;
  }

  const dedupeKey = digest(req.ip ?? 'unknown', game, name.toUpperCase(), score);
  if (recentScores.has(dedupeKey)) {
    res.status(409).json({ error: 'Duplicate score ignored — wait a moment before submitting again.' });
    return;
  }

  try {
    store.addScore(name, score, game);
    recentScores.record(dedupeKey);
    res.status(201).json({ ok: true, scores: store.topScores(10, game) });
  } catch {
    res.status(503).json({ error: 'Could not save score right now.' });
  }
}

app.get('/api/scores', (req, res) => handleGetScores(req, res));
app.post('/api/scores', scoreLimiter, (req, res) => handlePostScore(req, res));
// Backward-compatible Pong endpoints
app.get('/api/pong/scores', (req, res) => handleGetScores(req, res, 'pong'));
app.post('/api/pong/scores', scoreLimiter, (req, res) => handlePostScore(req, res, 'pong'));

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

/* --------------------- Serve built frontend (production) ------------------ */

app.get('/robots.txt', (_req, res) => {
  res
    .type('text/plain')
    .send(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (_req, res) => {
  const escXml = (s: string) =>
    s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const urls = [`${SITE_ORIGIN}/`, ...PROJECTS.map((p) => `${SITE_ORIGIN}/projects/${p.id}/`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${escXml(u)}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  res.type('application/xml').send(xml);
});

const here = dirname(fileURLToPath(import.meta.url));
const distCandidates = [
  join(here, '..', '..', 'frontend', 'dist'),
  join(process.cwd(), 'frontend', 'dist'),
  join(process.cwd(), '..', 'frontend', 'dist'),
];
const dist = distCandidates.find((p) => existsSync(join(p, 'index.html')));
if (dist) {
  app.use(
    express.static(dist, {
      index: ['index.html'],
      setHeaders(res, filePath) {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        } else if (filePath.includes(`${join('dist', 'assets')}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
      },
    }),
  );
  // Return a real 404 for missing static assets so browsers never receive HTML for JS/CSS modules.
  app.use('/assets', (_req, res) => {
    res.status(404).type('text/plain').send('Asset not found');
  });
  // Pre-rendered SEO case study routes (/projects/<slug>/) resolve automatically via static middleware above.
  app.get(/^(?!\/api\/).*/, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    const projectMatch = /^\/projects\/([a-z0-9-]+)\/?$/.exec(req.path);
    if (projectMatch?.[1]) {
      const staticPage = join(dist, 'projects', projectMatch[1], 'index.html');
      if (existsSync(staticPage)) {
        res.sendFile(staticPage);
        return;
      }
    }
    res.sendFile(join(dist, 'index.html'));
  });
  console.log(`[web] serving built frontend from ${dist}`);
} else {
  console.log('[web] no frontend build found — API only');
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[api] portfolio-paper-api listening on http://0.0.0.0:${PORT} (store: ${store.engine})`);
});
