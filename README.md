# Bodalink 🛵

**Bodalink** is a Progressive Web App (PWA) that connects clients with **boda boda riders** for
transport and parcel delivery. It works on Android, iPhone, tablets and desktop, and can be installed
to the home screen as a native-like app.

- 🟢 **Green / white / black** mobile-first design
- 🗺️ **Live GPS tracking** with real-time rider location (Leaflet/OpenStreetMap, Google Maps ready)
- 🔔 **Real-time** updates via WebSocket (location + chat + push-ready notifications)
- 🔐 **JWT authentication** (email or phone, Client / Rider / Admin roles)
- 💳 **Secure wallet** with top-ups, trip fares and rider payouts
- ⭐ **Rider & client ratings**, admin moderation
- 📲 **Installable PWA** (manifest + service worker + offline shell)

---

## Tech Stack

| Layer        | Technology |
|--------------|------------|
| Frontend     | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS |
| Backend      | Node.js, Express, TypeScript, JWT, WebSocket (`ws`) |
| Database     | PostgreSQL (via `pg`) — **or embedded PGlite** for zero-config local dev |
| Auth         | JSON Web Tokens (bcrypt hashing) |
| Maps         | Leaflet + OpenStreetMap (Google Maps via `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`) |
| Realtime     | WebSocket server for live location & chat |

---

## Project Structure

```
bodalink/
├── bodalink-server/      # Express + WebSocket API (PostgreSQL / PGlite)
│   ├── src/
│   │   ├── routes/       # auth, users, rides, tracking, wallet, notifications, chat, admin
│   │   ├── ws/           # WebSocket hub + server
│   │   ├── utils/        # jwt, hash, notify, helpers
│   │   ├── schema.ts     # SQL schema (works on PG & PGlite)
│   │   ├── seed.ts       # demo data + test accounts
│   │   └── index.ts      # entrypoint
│   └── package.json
├── bodalink-web/         # Next.js PWA frontend
│   ├── app/              # routes: landing, auth, client/, rider/, admin/
│   ├── components/       # UI kit, AppShell, maps, chat, notifications, install
│   ├── contexts/         # AuthContext
│   ├── lib/              # api client, socket, hooks, constants
│   ├── public/           # manifest.json, sw.js, icons
│   └── package.json
├── docker-compose.yml    # local PostgreSQL
├── render.yaml           # one-click backend deploy (Render)
└── README.md
```

---

## Quick Start (local)

### 1. API server

```bash
cd bodalink-server

# Option A — zero-config (embedded PGlite, no DB install needed)
cp .env.example .env
npm install
npm run seed        # create demo accounts + sample trips
npm run dev         # http://localhost:4000

# Option B — real PostgreSQL
docker compose up -d                       # starts Postgres on :5432
# set DATABASE_URL in .env, then:
npm install && npm run build && npm run seed && npm run start
```

### 2. Web app

```bash
cd bodalink-web
cp .env.example .env          # NEXT_PUBLIC_API_URL defaults to http://localhost:4000
npm install
npm run dev                   # http://localhost:3000
```

Open http://localhost:3000 → **Install Bodalink** (or use the browser's "Add to Home Screen").

---

## Test Accounts

| Role   | Email                | Password       |
|--------|----------------------|----------------|
| Admin  | admin@bodalink.com   | `Bodalink@123` |
| Client | client@bodalink.com  | `Client@123`   |
| Rider  | rider@bodalink.com   | `Rider@123`    |

The seeded rider is **online** with a sample **ongoing trip** and a **pending request**, so you can
immediately test live tracking (use the rider dashboard's **"Demo: simulate movement"** button to see
the client's map update in real time).

---

## Environment Variables

**bodalink-server/.env**
```
DATABASE_URL=            # empty => embedded PGlite; or postgresql://...
JWT_SECRET=              # change in production
PORT=4000
CORS_ORIGIN=http://localhost:3000
```

**bodalink-web/.env**
```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=   # optional; enables Google Maps
```

> ⚠️ `NEXT_PUBLIC_*` values are inlined at **build time** — set them before `npm run build` for production.

---

## PWA / Installation

- `manifest.json` + `sw.js` + icons are in `bodalink-web/public/`.
- The service worker caches the app shell for offline use.
- On Android/Chrome and iPhone/Safari an **"Install Bodalink"** button appears; on iOS use
  Share → *Add to Home Screen*.

---

## Deployment

### Frontend (Vercel) — `bodalink-web`
- Framework: **Next.js** (auto-detected).
- Build command: `npm run build` · Output: `.next` (managed by Vercel).
- Environment: `NEXT_PUBLIC_API_URL` = your deployed API URL.

### Backend (Render / Railway) — `bodalink-server`
- Build: `npm install && npm run build` · Start: `npm run start`.
- Add a **PostgreSQL** instance and set `DATABASE_URL`. Set `JWT_SECRET`, `CORS_ORIGIN`.
- A `render.yaml` is included for one-click deploy.
- WebSocket (`/ws`) is supported on Render/Railway.

### One-click

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

After deploying, run `npm run seed` against the production database to create the admin/client/rider
accounts (or call the signup endpoint).

---

## API (highlights)

```
POST /api/auth/signup|login|forgot-password|reset-password
GET  /api/me
GET  /api/riders[?online=true] , /api/riders/nearby , /api/riders/:id
POST /api/rides                      # book ride or parcel
GET  /api/rides[?scope=available]    # client trips | rider available requests
POST /api/rides/:id/accept|start|complete|cancel|rate
POST /api/tracking/location          # rider live GPS
GET  /api/tracking/:rideId
GET  /api/wallet , POST /api/wallet/topup
GET  /api/notifications , POST /api/notifications/:id/read
GET|POST /api/chat
GET  /api/admin/{clients,riders,trips,payments,analytics}
```

### Realtime (WebSocket `/ws`)
- `auth` → `subscribe`/`unsubscribe` to a ride → receive `location` & `ride_update`
- `location` (rider) and `message` (chat) are broadcast in real time.

---

## Notes
- **Google Maps**: set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to switch the live map from OpenStreetMap to Google.
- **Web Push**: `sw.js` already handles `push`/`notificationclick`; add VAPID + a subscription
  endpoint on the server for production browser push notifications.
- **Payments**: wallet top-up is a mock; integrate M-Pesa / Stripe in `POST /api/wallet/topup`.
