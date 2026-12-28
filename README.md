# GameSwipe — Tinder-Inspired Game Discovery Platform

GameSwipe is a full-stack web application that lets gamers answer a quick 6-step preference questionnaire and discover personalized video game recommendations through smooth swipe gestures (`Swipe Right = LIKE`, `Swipe Up = SKIP`).

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Axios, Framer Motion, Lucide Icons
- **Backend:** Node.js, Express.js, JWT Auth, bcryptjs, Zod, Helmet, CORS, Rate Limiting
- **Database:** TiDB Cloud (MySQL-compatible) via Prisma ORM
- **External API:** RAWG Video Games Database API (called server-side only and cached in TiDB)
- **Deployment:** Render (Static Site + Web Service Blueprint in `render.yaml`)

## Project Structure

```text
gameswipe/
├── backend/       # Express REST API, Prisma schema, RAWG service, recommendation engine
├── frontend/      # React + Vite + Tailwind + Framer Motion SPA
├── render.yaml    # Render deployment Blueprint
└── .gitignore
```

## Prerequisites

- **Node.js** >= 18.18 LTS (`npm` included)
- **TiDB Cloud Serverless** cluster ([tidbcloud.com](https://tidbcloud.com))
- **RAWG API key** ([rawg.io/apidocs](https://rawg.io/apidocs))

## Local Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your TiDB Cloud DATABASE_URL, JWT_SECRET, and RAWG_API_KEY
npm install
npx prisma generate
npx prisma db push
npm run dev
```

The API runs on `http://localhost:5000` (`GET /api/health`).

### 2. Frontend

```bash
cd frontend
cp .env.example .env
# Keep VITE_API_URL=http://localhost:5000/api (or /api to use the Vite dev proxy)
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

### 3. Backend Unit Tests

```bash
cd backend
npm test
```

## Recommendation Engine Scoring

Each candidate game (excluding liked games, previously played games, and games skipped in the current discovery cycle) is scored with:

- Matching genre: **+30** (small bonus up to +36 for multiple matching genres)
- Matching platform: **+20**
- Matching game mode: **+15**
- Matching difficulty: **+10** (`No preference` receives neutral credit)
- Matching estimated price range: **+10** (`No preference` receives neutral credit)
- Similarity to previously enjoyed games (shared genres/tags/developer): **+15**
- Rating tie-breaker: **+0 to +5**

Swiping up (`SKIP`) hides a title only for the current discovery cycle—triggering **Refresh** advances the cycle, fetches new titles from RAWG, and allows previously skipped games to resurface while preserving all `liked_games`.

> **Note:** RAWG does not expose live retail prices or explicit difficulty tiers. `backend/src/utils/gameHeuristics.js` infers mode, difficulty, and approximate price-tier hints from RAWG tags, genres, and release metadata.

## Deployment (GitHub → TiDB Cloud → Render)

1. Push this repository to GitHub (verify `.env` files are never committed).
2. In **TiDB Cloud**, create a Serverless cluster and database named `gameswipe`. Copy the Prisma-compatible MySQL connection string ending with `?sslaccept=strict`.
3. In **Render**, create a Blueprint from your repo (reads `render.yaml`) or create two services manually:
   - **Web Service (`gameswipe-api`):** Root dir `backend`, Build `npm install && npx prisma generate && npx prisma db push`, Start `npm start`, Health check `/api/health`.
     - Set env vars: `DATABASE_URL`, `JWT_SECRET`, `RAWG_API_KEY`, `CLIENT_URL` (your deployed frontend URL).
   - **Static Site (`gameswipe-web`):** Root dir `frontend`, Build `npm install && npm run build`, Publish dir `dist`, SPA rewrite `/* → /index.html`.
     - Set env var: `VITE_API_URL` (e.g., `https://gameswipe-api.onrender.com/api`).
4. Update `CLIENT_URL` on `gameswipe-api` to match your final `https://<site>.onrender.com` origin and redeploy.

## Key API Endpoints

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Users:** `GET /api/users/profile`, `PUT /api/users/profile`, `DELETE /api/users/account`
- **Preferences:** `GET /api/preferences`, `POST /api/preferences`, `PUT /api/preferences`
- **Games:** `GET /api/games`, `GET /api/games/recommendations`, `POST /api/games/refresh`, `GET /api/games/:id`
- **Interactions:** `POST /api/interactions/like`, `POST /api/interactions/skip`, `GET /api/interactions/history`
- **Liked Games:** `GET /api/liked-games`, `DELETE /api/liked-games/:gameId`
- **Dashboard:** `GET /api/dashboard/stats`, `GET /api/dashboard/recently-liked`
