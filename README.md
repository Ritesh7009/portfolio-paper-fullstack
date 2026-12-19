# Ritesh Choubey — Portfolio (Paper Pop-Up Book, Full-Stack)

Upgraded full-stack version of the `ritesh-choubey-portfolio-2` paper pop-up-book
portfolio: same cream paper identity, sections and content, with new animations,
effects and transitions (Lenis smooth scroll, mouse-parallax draggable shapes,
magnetic buttons, marquee ticker, rolling headlines, card tilt + cursor-following
live previews, bottom-sheet case studies, stamp-in achievements, drag-to-unwrap
contact, confetti, cursor sticker trail, Paper arcade Pong with leaderboard).

## Stack

- **Frontend** (`frontend/`): React 19 + TypeScript (strict) + Vite + Tailwind CSS v4
  + Framer Motion + Lenis. Componentised: Nav / Hero / Marquee / Work / CaseSheet /
  About / Stack / Achievements / Contact / Pong / Footer, typed content module.
- **Backend** (`backend/`): Node + Express 5 + TypeScript + SQLite (`node:sqlite`,
  automatic JSON-file fallback). Serves the built frontend in production.

## Run it (development)

Requires Node 22+ (20 works for the frontend; backend uses `node:sqlite`).

```bash
# terminal 1 — backend API on http://localhost:4000
cd backend
npm install
npm run dev

# terminal 2 — frontend on http://localhost:5173 (proxies /api to :4000)
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Run it (production, one server)

```bash
cd frontend && npm install && npm run build
cd ../backend && npm install && npm run build
npm start          # http://localhost:4000 serves site + API
```

## Run it (Docker)

```bash
docker compose up --build
# http://localhost:4000
```

Contact messages and Pong scores persist in the `portfolio-data` volume
(SQLite file under `DATA_DIR`, default `./data`).

## API

| Route | What |
|---|---|
| `GET /api/health` | Liveness + storage engine |
| `GET /api/projects` | The 4 projects (exact site content) |
| `GET /api/skills` | 4 skill drawers, 20 skills |
| `GET /api/achievements` | 4 achievements |
| `GET /api/cv` | Print-ready HTML CV (use the Print / Save as PDF button) |
| `POST /api/contact` | `{name, email, message, website}` — validated, honeypot, rate-limited (5 / 10 min / IP) |
| `GET /api/pong/scores` | Top 10 leaderboard |
| `POST /api/pong/scores` | `{name, score}` — validated |

The frontend loads projects/skills/achievements from the API and falls back to
the bundled copy if the backend is down, so the page never renders empty.

## Configuration

Copy `.env.example` to `.env` (backend reads `PORT`, `DATA_DIR`, `CORS_ORIGINS`
from the environment). No secrets are required.

## Notes

- Content lives in one typed module, mirrored in `frontend/src/data/content.ts`
  and `backend/src/data.ts` — edit both, or edit the backend and let the API serve it.
- Live project previews are real scaled iframes of the live sites (ShopAura gets a
  labelled concept plate). If a site blocks framing, the case sheet still shows the
  full description, stack and links.
- Pong: footer "Paper arcade" button, or press `P` anywhere (not while typing).
- Reduced-motion is respected throughout; headings are visible without animation.
