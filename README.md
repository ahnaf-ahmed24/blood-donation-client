# LifeLink – Blood Donation Application

> A full-stack blood donation platform that connects donors with people in need — find a request near you, respond in one click, and keep every donation, funding and user account in one auditable place.

| | |
| --- | --- |
| **Live URL (frontend)** | https://lifelink-blood-donation-app.vercel.app |
| **Live URL (API)** | https://lifelink-api.vercel.app/api |
| **Client repo** | https://github.com/ahnaf-ahmed24/blood-donation-client |
| **Server repo** | https://github.com/ahnaf-ahmed24/blood-donation-server |

---

## Purpose

Blood banks and local volunteers routinely lose track of who is eligible, which requests are still open and which donors already responded. LifeLink replaces the phone-call-and-spreadsheet workflow with a single application:

- anyone can browse **pending donation requests** without signing up,
- a registered donor can **claim a request** (status moves `pending → inprogress`),
- volunteers and admins keep the directory clean, and
- admins see the platform's **users, funding and donation activity** at a glance.

The frontend in this repository is the Next.js App Router application. The Express + MongoDB API lives in the [server repository](https://github.com/ahnaf-ahmed24/blood-donation-server).

---

## Key features

### Public
- **Home** — hero banner, featured donation requests, live contact form, footer.
- **Donation requests** — public list filtered to `pending` requests, with search and district/upazila data from [bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode).
- **Request details** — private route with a donate modal that flips `pending → inprogress`.
- **Search page** — challenge page that stays empty until you submit a search, and can export the results as a **PDF** (jsPDF + jspdf-autotable).
- **Funding** — private page with **Stripe** checkout (SSLCommerz-ready), a table of every fund and a running total.
- **AI chatbot** — answers blood-donation questions from an AI provider, or from a built-in knowledge base when no API key is set, and always shows a **healthcare disclaimer**.

### Authentication
- **BetterAuth** with the MongoDB adapter (email + password, no email verification or password reset).
- Registration captures **email, name, avatar (ImageBB), blood group, district, upazila, password and confirm_password**; new accounts default to `role: donor`, `status: active`.
- Private APIs are protected by a **signed JWT** minted by `/api/token` from the BetterAuth session and verified by the Express API (same `JWT_SECRET` on both sides).

### Dashboard (sidebar only — no top navbar, fully responsive)
- **Profile** — edit/save toggle; **email is never editable**.
- **Donor home** — welcome message plus the 3 most recent requests you created (hidden when you have none) with a "view my all requests" link.
- **My donation requests** — status filter + pagination.
- **Create / edit donation request** — requester name and email are read-only, status defaults to `pending`, and blocked accounts cannot create requests.
- **Admin home** — three stat cards (total users/donors, total funding, total donation requests) plus **charts** (daily / weekly / monthly donation activity and funding).
- **All users** — filter, pagination, and a 3-dot menu to block/unblock, make volunteer or make admin.
- **All blood donation requests** — admin **and volunteer** view of every request with status control.
- **Funding totals** on the admin and volunteer dashboards.

### Roles
| Role | Can do |
| --- | --- |
| **Admin** | Everything: manage users, all requests, funding totals, stats. Created by editing the user document in MongoDB (or `npm run make-admin` in the server repo). |
| **Donor** | Register, manage their own requests and profile. |
| **Volunteer** | Create and manage requests; on the shared page they only get **view all** + **update status**. |

---

## Tech stack

**Frontend:** Next.js 16 (App Router, TypeScript, `cacheComponents`) · Tailwind CSS 4 + daisyUI · Framer Motion & AOS (animations) · Recharts · axios · react-hot-toast · react-icons

**Backend:** Express 4 + TypeScript (modular controllers/routes/services pattern) · MongoDB / Mongoose · JWT (`jsonwebtoken`) · helmet · CORS · express-rate-limit · Stripe

---

## npm packages

### Client (`client/package.json`)
`next` · `react` · `react-dom` · `daisyui` · `tailwindcss` · `framer-motion` · `aos` · `axios` · `better-auth` · `mongodb` · `jsonwebtoken` · `stripe` (`@stripe/stripe-js`, `@stripe/react-stripe-js`) · `recharts` · `jspdf` · `jspdf-autotable` · `react-hot-toast` · `react-icons`

### Server (`server/package.json`)
`express` · `mongoose` · `cors` · `dotenv` · `helmet` · `express-rate-limit` · `jsonwebtoken` · `stripe` — dev: `typescript`, `tsx`, `@types/*`, `mongodb-memory-server`

---

## Getting started

### 1. Server

```bash
cd server
cp .env.example .env      # then edit the values
npm install
npm run mongo:local       # local MongoDB at mongodb://127.0.0.1:27017 (dbPath ./server/.data/mongo)
npm run seed              # optional demo data
npm run dev               # http://localhost:5001
```

Useful scripts: `npm run typecheck`, `npm run test:api` (41 API assertions), `npm run make-admin -- --email=you@example.com`.

### 2. Client

```bash
cd client
cp .env.example .env.local
npm install
npm run dev               # http://localhost:3000
```

### 3. Environment variables

**Client — `client/.env.local`** (all public keys are prefixed `NEXT_PUBLIC_`)

| Key | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API, e.g. `http://localhost:5001/api` |
| `NEXT_PUBLIC_IMGBB_API_KEY` | ImageBB key for avatar uploads. **Leave empty** to get a generated initials avatar instead. |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key. **Leave empty** to use the demo checkout. |
| `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_EMAIL` | Branding shown in the footer/meta |
| `MONGODB_URI` | MongoDB connection string used by the BetterAuth adapter (server-only) |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | BetterAuth server configuration |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Must **match** `JWT_SECRET` in `server/.env` so private APIs accept our token |

**Server — `server/.env`**

| Key | Purpose |
| --- | --- |
| `PORT` | API port (default `5001`) |
| `MONGODB_URI` | MongoDB connection string — credentials live only in the env file, never in code |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Shared secret for the JWT that protects private APIs |
| `CLIENT_URL` / `CORS_ORIGINS` | Allowed browser origins (add your live client URL) |
| `STRIPE_SECRET_KEY`, `STRIPE_CURRENCY` | Stripe server-side key |
| `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` | Optional OpenAI-compatible endpoint for the chatbot; empty ⇒ built-in knowledge base |

---

## Deployment

Both apps deploy to **Vercel** — this repo ships `vercel.json` (`framework: nextjs`) plus a `.vercelignore` that keeps secrets and stale build artifacts out of the upload.

1. **API** (`server/`, `vercel.json` sets `framework: express` and `regions: ["iad1"]`)
   - Root directory `server/`, build `npm install && npm run build`, start `npm start`.
   - Set every variable from `server/.env.example`, using a real MongoDB Atlas URI.
   - Add the deployed client URL to `CORS_ORIGINS` / `CLIENT_URL`.
2. **Client** (this repo)
   - Framework: Next.js, root directory `client/`.
   - Set every variable from `client/.env.example`, pointing `NEXT_PUBLIC_API_URL` at the deployed API and `BETTER_AUTH_URL` / `NEXT_PUBLIC_SITE_URL` at the deployed client URL.
   - `JWT_SECRET` must be identical to the server's.
3. Create your admin: `cd server && npm run make-admin -- --email=you@example.com`.

### Production checklist
- ✅ No CORS, 404 or 504 errors — the API allows only the configured client origins, unknown URLs hit the custom `not-found.tsx`, and every request has an error boundary.
- ✅ Reloading any private route keeps the logged-in user on that route (the session resolves before the router redirects).
- ✅ All public pages prerender as static HTML; only session-gated routes render on demand.

---

## Project structure

```
client/                     # Next.js 16 App Router frontend
├── src/app/(public)/       # home, donation-requests, request details, search, funding
├── src/app/(auth)/         # login, register
├── src/app/dashboard/      # sidebar-only dashboard for donor / volunteer / admin
├── src/components/         # UI primitives, chatbot, footer, modals
├── src/context/            # AuthContext (BetterAuth session + JWT bridge)
├── src/hooks/              # useDeferredLoad and friends
└── src/lib/                # api client, token store, bd geo data

server/                     # Express + TypeScript API (separate repo)
└── src/
    ├── routes/             # users, donation-requests, fundings, contact, stats, chatbot
    ├── controllers/
    ├── services/
    ├── models/
    ├── middleware/         # JWT verification, role guards
    └── tests/smoke.ts      # npm run test:api
```

## License

MIT
