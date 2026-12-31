# Ritesh Choubey — Backend Developer Portfolio

Full-stack paper pop-up-book portfolio for **Ritesh Choubey**, focused on backend
engineering, currently learning Python and FastAPI, with existing experience in Java 21, Spring Boot, Node.js, PostgreSQL, Redis, REST APIs and WebSockets.

Canonical URL: `https://ritesh.dev`

## Highlights

- **6 case studies** in editorial order:
  1. **MandiSaathi** — Multilingual voice-first agricultural market intelligence platform (live deployment)
  2. **NetaWatch** — Civic intelligence observatory for 543 Lok Sabha MPs (live deployment)
  3. **KisanSarthi** — Smart APMC procurement & real-time queue platform for SIH 2026 (live demo)
  4. **RepoSentry AI** — Static analysis & AI-assisted remediation in GitLab CI (private repository)
  5. **NICSYS Tea** — Direct-to-consumer e-commerce storefront with Razorpay checkout (live client site)
  6. **ShopAura** — Social shopping mobile app concept in Figma (UI/UX concept complete)
- **Dedicated SEO case study pages** pre-rendered at `/projects/<slug>/` with interactive architecture diagrams.
- **5 technical skill drawers** (Languages, Backend, Frontend, Databases, Tools & Infrastructure) with a sticky inspector linking skills back to projects.
- **Paper Arcade modal** with 4 playable canvas games (**Pong**, **Snake**, **Breakout**, **Dodge**), keyboard/mouse/touch controls, sound toggle, and browser-local `localStorage` leaderboards.
- **Recruiter utilities**: `⌘K` / `Ctrl+K` command palette, inline PDF resume viewer + print-ready HTML CV (`/api/cv`), retro info terminal (`` ` ``), direct contact form, and full reduced-motion support.

## Stack

- **Frontend** (`frontend/`): React 19, TypeScript (strict), Vite 6, Tailwind CSS v4, Framer Motion, Lenis smooth scroll.
- **Backend** (`backend/`): Node 22+, Express 5, TypeScript (strict), SQLite (`node:sqlite` with automatic JSON-file fallback). Serves the built frontend and dynamic `robots.txt` / `sitemap.xml` in production.

## Run locally (single server)

Requires **Node 22+** (for built-in `node:sqlite`).

```bash
# Install dependencies (workspaces)
npm install

# Development (Express + API on port 3000)
npm run dev

# Build frontend + pre-rendered SEO pages + backend
npm run build

# Start production server on http://localhost:3000
npm start
```

### Split development (optional)

```bash
# Terminal 1 — backend API on :3000
npm run --workspace=portfolio-paper-backend dev

# Terminal 2 — Vite dev server on :5173 (proxies /api to :3000)
npm run --workspace=portfolio-paper-frontend dev
```

### Docker

```bash
docker compose up --build
```

## API routes

| Route | Description |
| --- | --- |
| `GET /api/health` | Liveness check and active storage engine (`sqlite` / `json`) |
| `GET /api/projects` | All 6 projects and architecture topologies |
| `GET /api/projects/:id` | Single project record by slug |
| `GET /api/skills` | All 5 skill drawers and technology metadata |
| `GET /api/experience` | Internship / experience entries |
| `GET /api/achievements` | Verified milestones and honest status categories |
| `GET /api/cv` | Print-ready HTML CV generated from backend data |
| `POST /api/contact` | `{ name, email, message, website }` — validated, honeypot, rate-limited (5 / 10 min / IP); saves locally and optionally forwards via webhook or Resend |
| `GET /api/scores?game=<id>` | Top 10 server-side scores (optional backend endpoint) |
| `POST /api/scores` | `{ game, name, score }` — validated & rate-limited |
| `GET /api/pong/scores` / `POST /api/pong/scores` | Backward-compatible Pong endpoints |
| `GET /robots.txt` / `GET /sitemap.xml` | Dynamically generated using `SITE_URL` (default `https://ritesh.dev`) |

## Configuration

Copy `.env.example` to `.env` when configuring persistence or forwarding (no secrets are stored in the repo):

- `PORT` — server port (default `3000`)
- `NODE_ENV` — `development` or `production`
- `SITE_URL` — canonical public domain (default `https://ritesh.dev`)
- `DATA_DIR` / `DB_PATH` — persistent directory or explicit SQLite file path (e.g. `/var/data/portfolio.db`)
- `CORS_ORIGINS` — comma-separated allowed origins when serving frontend separately
- `CONTACT_WEBHOOK_URL` — optional HTTPS webhook URL to forward each contact submission immediately (recommended on ephemeral free-tier hosts)
- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` — optional email forwarding via Resend HTTP API (no extra dependencies)
- `VITE_API_TARGET` / `VITE_API_URL` — optional dev proxy target or split-origin API URL

## Notes

- Content is mirrored in `frontend/src/data/content.ts` and `backend/src/data.ts`; keep both in sync when updating projects, skills, experience, or achievements.
- Paper Arcade stores player high scores and top-10 lists strictly in the visitor's browser (`localStorage`).
- No live external metrics, fabricated screenshots, or unverified claims are published for private/concept projects (`RepoSentry AI`, `ShopAura`).
