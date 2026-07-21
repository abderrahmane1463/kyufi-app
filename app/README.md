# KYUFI Algeria — App

Premium gamified web app for the KYUFI Algeria campaign. See [`../README.md`](../README.md) for brand/campaign source-of-truth, [`../PROJECT_RULES.md`](../PROJECT_RULES.md) and [`../TECH_STACK.md`](../TECH_STACK.md) for the constraints this app is built against.

## What's here

- **Consumer app** (mobile-first): phone login → onboarding → home, product scanner (camera + AI-recognition stub + manual code), a spin-the-wheel game, city leaderboard, rewards wallet.
- **Admin dashboard** (`/admin`): KPIs against the brief's actual business goals (trial, repeat purchase, store demand, influencer ROI, scans, database growth), city breakdown, influencer ROI table, live scan feed — all custom SVG charts, no charting library dependency.
- **Data layer**: every screen reads through `src/lib/repository.ts`, which transparently swaps between a deterministic in-memory mock backend (`src/lib/mock/`) and real Firestore (`src/lib/firebase-api.ts`) based on `VITE_DATA_MODE`. The app is fully explorable with zero Firebase setup.

## Getting started

```bash
npm install
npm run dev
```

Runs against mock data by default (`VITE_DATA_MODE=mock` — see `.env.example`). No Firebase project required for local development or design review.

To connect a real Firebase project:

1. `cp .env.example .env.local` and fill in the `VITE_FIREBASE_*` values from the Firebase console.
2. Set `VITE_DATA_MODE=firebase`.
3. Deploy `firestore.rules` / `firestore.indexes.json`: `firebase deploy --only firestore`.
4. Seed the `rewards` collection (see `src/lib/mock/generators.ts` `generateRewards()` for the shape/values to seed).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local dev server (Vite) |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript project check only |

## Architecture notes

- **Why a mock/Firestore split**: `src/lib/mock/mock-api.ts` and `src/lib/firebase-api.ts` implement the exact same method signatures. Feature code (`src/features/*`) only ever imports `repository` from `src/lib/repository.ts` — it has no idea which backend it's talking to. This is what makes `VITE_DATA_MODE=mock` possible without `#ifdef`-style branching scattered through the app.
- **Spin/scan integrity**: reward odds resolution currently runs as a client-side Firestore transaction (see the comment at the top of `firebase-api.ts` and in `firestore.rules`). Before a real money-value reward campaign goes live, move `spin()`/`submitScan()` into callable Cloud Functions so probabilities and point grants aren't client-computed.
- **AI packaging recognition** (`src/features/scanner/ai-recognition.ts`): no trained model ships with this repo — there's no labeled training photo set yet. The module is a real integration point (lazy-loads TensorFlow.js, probes for `/models/kyufi-packaging/model.json`) that currently falls back to a clearly-labeled simulated classification so the scan flow is fully buildable and demoable today.
- **Fonts**: Raleway (body) loads from Google Fonts. IvyPresto (display/titles, per the charte graphique) is a licensed font not bundled here — see `src/styles/fonts.css` for where to drop the licensed files in.
- **State**: Zustand (`src/store/`) holds only session/UI state (auth, onboarding flag, in-progress spin animation). Everything server-shaped goes through React Query (`src/hooks`, `src/features/*/hooks.ts`) — no duplication between the two.
