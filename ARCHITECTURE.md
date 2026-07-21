# KYUFI Algeria — Technical Architecture

**Scope of this document**: the engineering foundation — folder structure, component composition, state, data, auth, routing, and the contracts (types) that bind them. **No UI/visual design decisions here** — see `UX_DESIGN.md` for that. **No business rationale here** — see `PRD.md` for that. This document answers one question only: *how is the system built, and why this way.*

**Status**: this describes the target production architecture. It is deliberately specified precisely enough (real interface shapes, real function signatures) to be implemented directly — an architecture doc that's vague about types isn't a production-ready architecture, it's a suggestion.

---

## 1. Architectural Principles

Five decisions govern every choice in this document. Everything below traces back to one of these.

1. **One data entry point.** UI code never talks to Firebase or to mock data directly — it talks to a single `repository` facade. This is the difference between "swap the backend" being a one-line env-var change versus a multi-file refactor.
2. **Server-shaped data lives in React Query; everything else lives in Zustand.** No state is ever duplicated across both systems — if a value can be refetched from the backend, it's a query, not a store field.
3. **Heavy dependencies are earned, not assumed.** Firebase (~500KB) and TensorFlow.js (~2MB) are loaded via dynamic `import()` only, never a static import anywhere in the call graph — verified by inspecting the built bundle's `modulepreload` tags, not just by intent. This is a hard constraint given the target market's mobile bandwidth.
4. **Every collection has exactly one writer.** Client-writable collections are owner-scoped and append-only where possible (`scans`, `spins`); anything requiring aggregation or trust (`leaderboard`, `dailyMetrics`, `cityMetrics`, reward-odds resolution) is server-computed, even before that server-side compute is fully implemented — the security rules are written for the target state, not the current gap, and the gap is documented, not hidden.
5. **Feature-first organization.** Code is grouped by product surface (`features/scanner/`, `features/game/`) not by technical layer (`components/`, `reducers/`, `services/` split three ways) — anyone changing "the scanner" touches one folder, not five.

---

## 2. Folder Structure

```
app/
├── public/
│   ├── assets/                        # static copies of brand assets (logo, product packshots, icons)
│   │   ├── logo/
│   │   ├── products/
│   │   └── icons/
│   ├── icons/                         # generated PWA icons (192, 512, maskable)
│   ├── models/                        # reserved: kyufi-packaging/model.json (AI recognition, Phase 3)
│   ├── favicon.svg
│   └── robots.txt
│
├── src/
│   ├── main.tsx                       # ReactDOM root, mounts <App/>
│   ├── App.tsx                        # provider composition root (see §3.1)
│   ├── vite-env.d.ts                  # ImportMetaEnv typing for env vars
│   │
│   ├── routes/
│   │   └── router.tsx                 # createBrowserRouter tree + guard composition
│   │
│   ├── components/                    # cross-feature, reusable, no business logic
│   │   ├── ui/                        # primitive design-system components
│   │   ├── brand/                     # Logo, FlavorBadge, Confetti
│   │   └── layout/                    # AppShell, AdminShell, TopBar, MobileNav, route guards, ErrorBoundary
│   │
│   ├── features/                      # one folder per product surface — page + local components + local hooks
│   │   ├── auth/                      # login-page, onboarding-page
│   │   ├── home/                      # home-page, profile-page
│   │   ├── scanner/                   # scanner-page, camera-view, ai-recognition, result/store-request cards, hooks
│   │   ├── game/                      # game-page, spin-wheel, reward-reveal-dialog, hooks
│   │   ├── leaderboard/               # leaderboard-page, podium, row, hooks
│   │   ├── rewards/                   # rewards-page, hooks
│   │   ├── dashboard/                 # dashboard-page, kpi-card, charts/, influencer-roi-table, scan-feed-list, hooks
│   │   └── misc/                      # not-found-page
│   │
│   ├── lib/                           # infrastructure — no JSX, no business "screens"
│   │   ├── repository.ts              # THE data facade (§11)
│   │   ├── mock/
│   │   │   ├── mock-api.ts            # in-memory backend implementing the repository contract
│   │   │   └── generators.ts          # deterministic realistic data generation
│   │   ├── firebase.ts                # heavy SDK init — dynamic-import only, never statically imported
│   │   ├── firebase-config.ts         # lightweight config + isFirebaseConfigured — safe to import statically
│   │   ├── firebase-api.ts            # Firestore implementation of the repository contract
│   │   ├── data-mode.ts               # resolves mock vs firebase at runtime from env
│   │   ├── analytics.ts               # typed event-tracking wrapper (§11.4)
│   │   ├── query-client.ts            # React Query client instance + query-key registry
│   │   ├── constants/
│   │   │   └── brand.ts               # flavors, cities, business goals, segments — versioned brand config
│   │   └── utils.ts                   # cn(), formatting, seeded-random (§10)
│   │
│   ├── store/                         # Zustand — session/UI state only (§4)
│   │   ├── useUserStore.ts
│   │   └── useGameStore.ts
│   │
│   ├── hooks/                         # cross-feature hooks (not tied to one feature folder)
│   │   └── use-current-user.ts
│   │
│   ├── types/
│   │   └── index.ts                   # shared domain types (§12)
│   │
│   └── styles/
│       ├── globals.css                # design tokens as CSS variables
│       └── fonts.css
│
├── firestore.rules
├── firestore.indexes.json
├── firebase.json
├── .firebaserc
├── vercel.json
├── vite.config.ts
├── tailwind.config.ts
└── package.json
```

**Rule for where new code goes**: if it renders a screen or is only meaningful within one product surface, it goes in that `features/*` folder. If it's reusable across surfaces and has no business logic, it goes in `components/`. If it has no JSX at all, it goes in `lib/`. There is no fourth bucket — this three-way split is deliberately exhaustive so "where does this file go" is never ambiguous.

---

## 3. Component Hierarchy

Structural composition only — not visual layout (see `UX_DESIGN.md` for that).

### 3.1 Provider/root composition

```
main.tsx
└─ <StrictMode>
   └─ <App>
      └─ <ErrorBoundary>                     ← catches render-phase crashes, last line of defense
         └─ <QueryClientProvider client={queryClient}>
            ├─ <RouterProvider router={router}/>   ← owns all screen composition, see §3.2
            └─ <Toaster/>                         ← global toast viewport, portal-rendered
```

### 3.2 Route → Shell → Page composition

```
router (createBrowserRouter)
├─ /login                                  → <LoginPage/>                    (no shell)
└─ <RequireAuth>                                                             (guard: isAuthenticated)
   ├─ /onboarding                          → <OnboardingPage/>               (no shell — pre-shell state)
   └─ <RequireOnboarded>                                                     (guard: hasOnboarded)
      ├─ <AppShell>                                                          (TopBar + MobileNav wrapper)
      │  ├─ /              → <HomePage/>
      │  ├─ /scan           → <ScannerPage/>
      │  ├─ /game            → <GamePage/>
      │  ├─ /leaderboard      → <LeaderboardPage/>
      │  ├─ /rewards           → <RewardsPage/>
      │  └─ /profile            → <ProfilePage/>
      └─ <RequireAdmin>                                                       (guard: isAuthenticated && isAdmin)
         └─ <AdminShell>
            └─ /admin        → <DashboardPage/>
└─ *                                        → <NotFoundPage/>                (no shell)
```

**Why three separate guards** (`RequireAuth`, `RequireOnboarded`, `RequireAdmin`) rather than one combined check: `/onboarding` must sit *inside* the auth guard (you must be logged in to onboard) but *outside* the onboarding guard (onboarding cannot require itself to be complete — that's a self-redirect loop). Splitting the checks is what makes that composition possible without special-casing one route.

### 3.3 Page → Feature-component composition (pattern, not exhaustive)

Every page follows the same shape: a page component owns data-fetching (via its feature's `hooks.ts`) and layout composition; it delegates rendering to smaller, prop-driven feature components that hold no data-fetching logic of their own.

```
<GamePage>                              (owns: useRewards(), useSpin(), useGameStore())
├─ <SpinWheel rewards isSpinning targetRewardId onSpinComplete/>   (pure, prop-driven)
├─ <Button onClick={spin.mutate}/>
└─ <RewardRevealDialog/>                 (reads useGameStore() directly — the one exception,
                                            since the reveal is UI-triggered by animation completion,
                                            not by a prop the page can cleanly own)

<DashboardPage>                          (owns: useDailyMetrics(), useCityMetrics(),
                                            useInfluencerCampaigns(), useScanFeed())
├─ <KpiCard .../> × 6                    (pure)
├─ <Tabs>
│  ├─ <TrendChart data color/>           (pure, generic — takes {date,value}[], not domain-typed)
│  ├─ <BarChart data/>                   (pure, generic)
│  ├─ <InfluencerRoiTable campaigns/>    (pure)
│  └─ <ScanFeedList scans/>              (pure)
```

**Rule**: a component either fetches data (a page, or occasionally a store-reading leaf like `RewardRevealDialog`) or renders data (everything else, via props). No component does both except the page root itself — this keeps every non-page component trivially testable and reusable outside its current context.

---

## 4. Zustand Stores

Two stores, deliberately minimal. Each documented with its full state shape and every action's contract.

### 4.1 `useUserStore` — session/auth state

```ts
interface UserSessionState {
  uid: string | null;
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  isAdmin: boolean;

  setSession: (uid: string, isAdmin?: boolean) => void;
  completeOnboarding: () => void;
  signOut: () => void;
}
```

- **Persistence**: `zustand/middleware`'s `persist`, key `"kyufi-session"`, backed by `localStorage`. This is the *only* store that persists — session identity must survive a reload; game UI state (below) explicitly must not.
- **What it deliberately excludes**: `displayName`, `points`, `city`, or any other profile field — those are server data, fetched via `useCurrentUser()` (React Query), never duplicated here. The only reason this store exists is to answer routing questions ("can this user see this screen") synchronously, before any network round-trip.
- **Mutation contract**: `setSession` is the only way `isAuthenticated` becomes true — called exactly once, at the end of OTP confirmation. `completeOnboarding` is the only way `hasOnboarded` becomes true — called exactly once, at the end of the 4-step onboarding flow. Both are one-way ratchets within a session (no action sets either back to `false` short of `signOut`), which is what makes the guard logic in §3.2/§8 predictable.

### 4.2 `useGameStore` — ephemeral spin/reveal UI state

```ts
interface SpinResultPayload {
  result: SpinResult;
  reward: Reward;
}

interface GameUIState {
  isSpinning: boolean;
  pendingResult: SpinResultPayload | null;   // server-resolved outcome, known before the wheel visually lands
  lastResult: SpinResultPayload | null;      // what the reveal dialog reads — populated only once the wheel visually stops
  isRevealOpen: boolean;
  dailySpinsUsed: number;
  dailySpinLimit: number;

  startSpin: () => void;
  setPendingResult: (payload: SpinResultPayload) => void;
  revealResult: () => void;                  // called by SpinWheel's onAnimationComplete, not by the network response
  closeReveal: () => void;
}
```

- **Persistence**: none — this is intentionally session-only, resets on reload. A half-finished spin animation should never survive a refresh in a stale state.
- **Why `pendingResult` and `lastResult` are separate fields, not one**: the server/mock resolves the spin outcome *before* the wheel has visually finished spinning (network round-trip is ~1s, the wheel animation is ~3.6s). If the reveal dialog read the same field the wheel uses to pick its landing segment, the dialog would pop open the instant the network responds — while the wheel is still visibly spinning. Splitting the field is what lets "the server has answered" and "the UI has finished animating" be two independently-observable facts, and it's what `revealResult()` bridges: it's called from the wheel's `onAnimationComplete`, not from the mutation's `onSuccess`.
- **Daily limit accounting**: `dailySpinsUsed`/`dailySpinLimit` live here as UI-facing counters for immediate button-disable feedback; the authoritative daily-limit enforcement must happen server-side (Cloud Function / security rule check against a server-tracked last-spin timestamp) — this client-side counter is a UX convenience, never the source of truth, and is explicitly documented as such to avoid a future assumption that it's tamper-proof.

### 4.3 Store consumption pattern

Components select the narrowest slice they need (`useUserStore((s) => s.isAdmin)`), never the whole store object, to avoid unnecessary re-renders — this is a Zustand-level performance discipline applied consistently, not left to each call site's judgment.

---

## 5. Firebase Structure

### 5.1 Services enabled
| Service | Purpose | Client SDK modules touched |
|---|---|---|
| **Authentication** | Phone-number OTP sign-in (the product's only auth method — no email/password, no social login in scope) | `firebase/auth` |
| **Firestore** | Primary datastore — see §6 | `firebase/firestore` |
| **Analytics** | Event tracking (§11.4) | `firebase/analytics` |
| **Cloud Functions** *(roadmap — not yet deployed)* | Server-authoritative spin/scan resolution, scheduled aggregation | n/a client-side |
| **Hosting** *(alternative to Vercel)* | Static asset + SPA hosting, config present in `firebase.json` for teams preferring Firebase over Vercel | n/a |

### 5.2 Environment configuration
All Firebase credentials are injected via Vite env vars (`VITE_FIREBASE_*`), never hardcoded. `lib/firebase-config.ts` exposes `isFirebaseConfigured: boolean` — computed from presence of `apiKey` + `projectId` alone, with **zero** import of the actual `firebase` package, so this check can be made from anywhere (including `data-mode.ts`, which nearly every module touches transitively) without pulling the SDK into the bundle. `lib/firebase.ts` is the only file that imports the real SDK modules, and it is only ever reached via `import("@/lib/firebase")` — never a top-level `import ... from`.

### 5.3 Initialization pattern
Lazy singleton — `getFirebaseApp()`, `getFirebaseAuth()`, `getFirebaseDb()`, `getFirebaseAnalytics()` each initialize on first call and cache the instance thereafter (guards against `initializeApp` being called twice, and against paying initialization cost before it's needed). `getFirebaseApp()` throws a descriptive error if called while unconfigured, rather than failing silently or with a cryptic SDK error — this is the one place a misconfiguration should be loud, since it's a deploy-time mistake, not a runtime user-facing condition.

### 5.4 Cloud Functions (target architecture, not yet implemented)
Documented here as the specified target so the gap is explicit, not silent:

| Function | Trigger | Responsibility |
|---|---|---|
| `resolveSpin` | Callable | Resolve reward odds server-side against the live `rewards` catalog, credit points, write `spins/{id}`, update `users/{uid}` — atomically, with the client only ever seeing the outcome, never able to influence it |
| `resolveScan` | Callable | Same integrity argument, for scan point-crediting and first-scan bonus logic |
| `rebalanceRewardOdds` | Firestore trigger on `rewards/{id}` stock reaching 0 | Redistribute the exhausted reward's probability across remaining catalog entries |
| `aggregateDailyMetrics` | Scheduled (daily) | Roll up `scans`/`spins`/`users` deltas into `dailyMetrics/{date}` |
| `aggregateCityMetrics` | Scheduled (daily) | Same, city-scoped, into `cityMetrics/{cityId}` |
| `rebuildLeaderboard` | Scheduled (hourly or on significant point change) | Recompute `leaderboard/{uid}` ranks from `users` |

---

## 6. Firestore Collections

Full schema, field-by-field, with the security posture from `firestore.rules` noted per collection (owner/admin/server-only).

### 6.1 `users/{uid}`
| Field | Type | Write access |
|---|---|---|
| `uid` | `string` | immutable, set at creation |
| `displayName` | `string` | owner |
| `phone` | `string?` | owner |
| `email` | `string?` | owner (reserved, not currently collected) |
| `city` | `string` | owner |
| `ageRange` | `"18-24" \| "25-34" \| "35-44" \| "45-55" \| "55+"` | owner |
| `points` | `number` | owner *(today)* → server-only *(post Cloud Functions migration)* |
| `scans` | `number` | same trust-boundary note as `points` |
| `spins` | `number` | same trust-boundary note as `points` |
| `streakDays` | `number` | owner (roadmap: server-computed from `lastActiveAt` deltas) |
| `favoriteFlavor` | `FlavorId?` | owner |
| `createdAt` | `string` (ISO) | immutable |
| `lastActiveAt` | `string` (ISO) | owner, updated on any profile touch |
| `referralCode` | `string` | immutable, generated at creation |
| `referredBy` | `string?` | immutable, set at creation only |

**Indexes**: none required beyond the default single-field indexes — no compound queries against `users` in current scope.

### 6.2 `scans/{scanId}`
| Field | Type |
|---|---|
| `uid` | `string` |
| `flavorId` | `FlavorId \| "unknown"` |
| `method` | `"qr" \| "barcode" \| "ai-vision" \| "manual"` |
| `confidence` | `number` (0–1) |
| `city` | `string` |
| `storeId` | `string?` (reserved, Phase 2) |
| `createdAt` | `string` (ISO) |
| `pointsAwarded` | `number` |
| `isFirstScan` | `boolean` |

**Write access**: owner-create only; **no update, no delete** — a scan is a permanent, tamper-evident record of a real-world action, and the security rules enforce that at the collection level, not just by convention.
**Index**: composite `(uid ASC, createdAt DESC)` — powers `getSpinHistory`-equivalent per-user scan history queries and admin per-user lookups.

### 6.3 `spins/{spinId}`
| Field | Type |
|---|---|
| `uid` | `string` |
| `rewardId` | `string` (FK → `rewards/{id}`) |
| `city` | `string` |
| `createdAt` | `string` (ISO) |
| `redeemed` | `boolean` |
| `redemptionCode` | `string` |

**Write access**: owner-create; `redeemed` toggled admin-only (staff fulfillment confirmation) — this is the one field on an otherwise-immutable record that legitimately changes after creation, and the rules scope that narrowly (admin claim required, not owner).
**Index**: composite `(uid ASC, createdAt DESC)`.

### 6.4 `rewards/{rewardId}`
| Field | Type |
|---|---|
| `label` | `string` |
| `description` | `string` |
| `tier` | `"small" \| "medium" \| "large" \| "jackpot" \| "none"` |
| `points` | `number` |
| `probability` | `number` (catalog must sum to 1.0) |
| `color` | `string` (hex, brand-palette-constrained) |
| `icon` | `string` (Lucide icon key) |
| `stock` | `number?` |

**Write access**: admin-only. **Read**: any authenticated user (needed client-side to render the wheel/catalogue).

### 6.5 `leaderboard/{uid}`
| Field | Type |
|---|---|
| `displayName` | `string` |
| `city` | `string` |
| `points` | `number` |
| `rank` | `number` |
| `previousRank` | `number?` |
| `avatarSeed` | `string` |
| `badges` | `string[]` |

**Write access**: none client-side, ever — `false` at the rules level. Populated exclusively by `rebuildLeaderboard` (Admin SDK, bypasses rules).
**Index**: composite `(city ASC, points DESC)` for city-filtered queries; single-field `points DESC` for the "toutes les villes" view.

### 6.6 `influencerCampaigns/{id}`
| Field | Type |
|---|---|
| `handle` | `string` |
| `platform` | `"instagram" \| "tiktok" \| "youtube"` |
| `city` | `string` |
| `reach` / `views` / `clicks` | `number` |
| `engagementRate` | `number` (0–1) |
| `scansAttributed` / `trialsAttributed` | `number` |
| `costDzd` / `costPerTrialDzd` | `number` |
| `roi` | `number` |
| `startedAt` | `string` (ISO) |

**Write/Read access**: admin-only, both directions — this collection contains campaign-sensitive commercial data (creator costs, ROI) that must never be client-readable by a consumer session under any circumstance.

### 6.7 `dailyMetrics/{YYYY-MM-DD}` and `cityMetrics/{cityId}`
| `dailyMetrics` field | Type |
|---|---|
| `date` | `string` (YYYY-MM-DD, doc ID) |
| `scans` / `trials` / `repeatPurchases` / `newUsers` / `storeRequests` / `spins` | `number` |

| `cityMetrics` field | Type |
|---|---|
| `cityId` | `string` (doc ID) |
| `scans` / `trials` / `activeUsers` / `storeRequests` | `number` |
| `repeatRate` | `number` (0–1) |

**Write access**: server-only (`false` for clients). **Read**: admin-only. These are pre-aggregated specifically so the dashboard never runs a live aggregation query against raw `scans`/`spins` — reads here are O(1) document fetches, not collection scans, regardless of campaign scale.

### 6.8 `storeRequests/{id}`
| Field | Type |
|---|---|
| `uid` | `string` |
| `storeName` | `string` (free text, as entered by the consumer) |
| `city` | `string` |
| `createdAt` | `string` (ISO) |
| `status` | `"pending" \| "acknowledged" \| "fulfilled"?` (reserved, Phase 2 fulfillment loop) |

**Write access**: owner-create only. **Read**: admin-only — a consumer can submit a request but never see other consumers' requests.

### 6.9 Collection summary — access matrix

| Collection | Client create | Client update | Client delete | Client read |
|---|---|---|---|---|
| `users` | owner | owner* | never | owner + admin |
| `scans` | owner | never | never | owner + admin |
| `spins` | owner | admin (`redeemed` only) | never | owner + admin |
| `rewards` | admin | admin | admin | any authenticated |
| `leaderboard` | never | never | never | any authenticated |
| `influencerCampaigns` | admin | admin | admin | admin only |
| `dailyMetrics` / `cityMetrics` | never | never | never | admin only |
| `storeRequests` | owner | never | never | admin only |

*`users` owner-update is the documented trust-boundary exception (§5.4 / `firestore.rules` inline comment) pending the Cloud Functions migration.

---

## 7. Authentication Flow

### 7.1 Method
Phone-number OTP via Firebase Phone Auth — chosen because it matches real Algerian retail-activation conditions (a sampling-event hostess collects a phone number, not an email) and removes password-management entirely from scope.

### 7.2 Step-by-step flow

```
1. User enters phone number (Screen A)
   → client-side format validation (Algerian mobile pattern: 0[5-7]XXXXXXXX)
   → on submit: signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier)
   → Firebase sends SMS OTP, returns a ConfirmationResult

2. User enters 4-digit code (Screen B)
   → confirmationResult.confirm(code)
   → on success: Firebase Auth issues a session (ID token + refresh token,
     persisted by the SDK's own IndexedDB-backed persistence — not by our Zustand store)
   → onAuthStateChanged fires with a Firebase User object

3. App-level session bootstrap (not a screen — a side effect)
   → check Firestore for users/{uid}:
      a. EXISTS → this is a returning user
         → useUserStore.setSession(uid, claims.admin === true)
         → useUserStore state already has hasOnboarded=true from a prior session
           (or re-derived from the existence of a complete profile document)
         → route to Home
      b. DOES NOT EXIST → this is a first-time user
         → useUserStore.setSession(uid)
         → hasOnboarded remains false
         → route to Onboarding

4. Onboarding completion (Screens C–F)
   → repository.createUserProfile(uid, { displayName, city, ageRange, favoriteFlavor })
     writes users/{uid} for the first time
   → useUserStore.completeOnboarding()
   → route to Home

5. Admin elevation (out-of-band, not self-service)
   → a Firebase custom claim `admin: true` is set via the Admin SDK
     (Cloud Function or manual console action) — never settable by the client
   → on next token refresh, `claims.admin` becomes available to
     step 3a's isAdmin check
```

### 7.3 Session persistence & rehydration
Two independent persistence layers, intentionally:
- **Firebase Auth SDK** persists the actual credential (ID/refresh token) — survives reload, tab close, browser restart, per Firebase's own default persistence.
- **`useUserStore`** (Zustand + `persist`) persists the *app-level* derived flags (`isAuthenticated`, `hasOnboarded`, `isAdmin`) so the router can make an instant guard decision on cold load **before** Firebase's async `onAuthStateChanged` has necessarily resolved — avoiding a flash-of-login-screen on every reload for an already-authenticated user. On `onAuthStateChanged` resolution, the store is reconciled against the real Firebase Auth state (never trusted blindly if they disagree — Firebase Auth is the source of truth, the store is a fast-path cache of its implications).

### 7.4 Sign-out
`getFirebaseAuth().signOut()` clears the Firebase session; `useUserStore.signOut()` clears the local flags; both happen together, always, from one call site (`ProfilePage`) — never independently, to avoid a state where the store thinks the user is logged out but Firebase still holds a valid token, or vice versa.

### 7.5 Mock-mode equivalent
In `VITE_DATA_MODE=mock`, steps 1–2 are simulated with a fixed delay and no real SMS; `uid` is a static `"demo-user"` (or `"demo-admin"` via the QA-only shortcut). This exists specifically so the entire auth flow — including onboarding gating and route guards — is exercisable and demoable without any Firebase project provisioned.

---

## 8. Routing

### 8.1 Route table

| Path | Guard chain | Shell | Page |
|---|---|---|---|
| `/login` | none | none | `LoginPage` |
| `/onboarding` | `RequireAuth` | none | `OnboardingPage` |
| `/` | `RequireAuth` → `RequireOnboarded` | `AppShell` | `HomePage` |
| `/scan` | same | `AppShell` | `ScannerPage` |
| `/scan?intent=store-request` | same | `AppShell` | `ScannerPage` (store-request variant, same route, query-param-driven) |
| `/game` | same | `AppShell` | `GamePage` |
| `/leaderboard` | same | `AppShell` | `LeaderboardPage` |
| `/rewards` | same | `AppShell` | `RewardsPage` |
| `/profile` | same | `AppShell` | `ProfilePage` |
| `/admin` | `RequireAuth` → `RequireOnboarded` → `RequireAdmin` | `AdminShell` | `DashboardPage` |
| `*` | none | none | `NotFoundPage` |

### 8.2 Guard implementations (contracts, not full code)

```ts
// RequireAuth: only checks sign-in. Wraps /onboarding too — must NOT also
// require hasOnboarded, or /onboarding would redirect to itself forever.
function RequireAuth(): Outlet | Navigate("/login")

// RequireOnboarded: wraps everything EXCEPT /onboarding itself.
function RequireOnboarded(): Outlet | Navigate("/onboarding")

// RequireAdmin: sign-in + admin claim.
function RequireAdmin(): Outlet | Navigate("/login") | Navigate("/")
```

**This three-guard split is a hard architectural requirement, not a style preference** — a single combined "must be authenticated AND onboarded" guard wrapping `/onboarding` produces an infinite-redirect dead screen (the guard redirects to `/onboarding`, which is itself behind the same guard, which redirects again). This was a real, previously-encountered failure mode; the split exists specifically to make that class of bug structurally impossible rather than something to remember not to reintroduce.

### 8.3 Query-parameter-driven variants
Rather than a separate route, `/scan?intent=store-request` reuses the Scanner route and switches rendered content based on `useSearchParams()`. This is deliberate: the store-request flow is a *variant of intent* on the same page (same shell, same navigational context, same "I'm here to interact with a product/store" mental model), not a distinct destination — a separate route would fragment back-button behavior and the tab bar's active-state logic for no benefit.

### 8.4 Code-splitting strategy
Route-level code-splitting is **not** aggressively applied to every page (all consumer pages are small enough that splitting them individually would add request-waterfall latency for no bundle-size win). The splitting that *does* matter is dependency-level, not route-level: Firebase and TensorFlow.js are dynamically imported at the point of use (inside `repository.ts` and `ai-recognition.ts` respectively — see §11), which is a far bigger win than splitting ~15 small page components that together don't approach either dependency's size.

### 8.5 Redirect & deep-link behavior
- Unauthenticated deep link to any protected route → redirected to `/login`, **no return-to URL preserved in v1** (flagged as a roadmap nicety, not required for launch — the target user journey starts from a QR/campaign link landing on `/login` or `/scan`, not from bookmarked deep links to authenticated sub-pages).
- `/admin` accessed by a non-admin authenticated user → silently redirected to `/` (Home), not shown a "forbidden" error — the existence of an admin area is simply not surfaced to consumer users at all, by design, not just by access control.

---

## 9. Reusable Hooks

### 9.1 Cross-feature (`src/hooks/`)

```ts
useCurrentUser(): UseQueryResult<UserProfile>
// Wraps repository.getCurrentUser(). Gated on isAuthenticated (from useUserStore) —
// never fires a request for an unauthenticated session. staleTime: 15s (short,
// since points/scans change frequently as the user plays).

useInvalidateUser(): () => void
// Returns a stable callback that invalidates the current-user query.
// Exists so any mutation elsewhere in the app (a scan, a spin) can force
// a fresh profile read without importing the query key constant directly.
```

### 9.2 Feature-local hooks (one `hooks.ts` per feature folder)

| Hook | Feature | Returns | Notes |
|---|---|---|---|
| `useRewards()` | `game` (re-exported by `rewards`) | `UseQueryResult<Reward[]>` | `staleTime: 5min` — catalog rarely changes |
| `useSpin()` | `game` | `UseMutationResult<{result, reward}>` | Drives `useGameStore.startSpin`/`setPendingResult`; invalidates the user query on success |
| `useSpinHistory()` | `rewards` | `UseQueryResult<{result, reward}[]>` | `staleTime: 15s` |
| `useSubmitScan()` | `scanner` | `UseMutationResult<{scan, pointsAwarded}>` | Invalidates user + scan-feed queries on success; fires `scan_started`/`scan_success`/`scan_failed` analytics |
| `useLeaderboard(city?)` | `leaderboard` | `UseQueryResult<LeaderboardEntry[]>` | Query key includes `city` so each filter is independently cached |
| `useDailyMetrics()` | `dashboard` | `UseQueryResult<DailyMetric[]>` | `staleTime: 60s` |
| `useCityMetrics()` | `dashboard` | `UseQueryResult<CityMetric[]>` | `staleTime: 60s` |
| `useInfluencerCampaigns()` | `dashboard` | `UseQueryResult<InfluencerCampaign[]>` | `staleTime: 60s` |
| `useScanFeed()` | `dashboard` | `UseQueryResult<ScanEvent[]>` | `staleTime: 20s`, `refetchInterval: 20s` — the one polling query in the app, intentionally, for the "live" activity tab |

**Pattern all of these follow**: a hook is a thin, typed wrapper around one or two `repository` calls plus the React Query key for that data. No hook contains business logic beyond cache-key construction and (for mutations) the analytics/invalidation side effects — the actual logic lives in `repository`/`lib`, keeping hooks trivially auditable.

---

## 10. Utilities (`src/lib/utils.ts`)

```ts
cn(...inputs: ClassValue[]): string
// clsx + tailwind-merge composition — the standard conditional-classname
// helper used by every styled component; resolves Tailwind class conflicts
// (e.g. two different `px-*` values) deterministically rather than last-wins-by-accident.

seededRandom(seed: string): number  // → [0, 1)
// Deterministic pseudo-random from a string seed (mulberry32-class hash).
// Purpose: the mock data generators (§11.2) must produce numbers that are
// "random-looking" but STABLE across re-renders and reloads — using
// Math.random() there would make every chart jitter on every refetch,
// which would look like a bug, not realistic data.

formatNumber(n: number): string           // Intl.NumberFormat("fr-FR")     → "11 816"
formatCompactNumber(n: number): string    // notation: "compact"            → "11,8 k"
formatPercent(n: number, digits?: number): string                          → "22%"
sleep(ms: number): Promise<void>
// Used exclusively by the mock backend to simulate realistic network latency
// (never used in production/Firestore code paths).
```

**Why these live in one flat `utils.ts` rather than split per-concern**: none of them has enough surface area or internal state to warrant its own module, and splitting `formatNumber`/`formatCompactNumber`/`formatPercent` into three files would add import overhead for zero organizational benefit at this size. This is revisited only if the file grows past what fits on one screen of review.

---

## 11. Services

"Services" in this architecture means: **the layer between hooks and the outside world.** Two services, cleanly separated by responsibility.

### 11.1 The `repository` service — data access

```ts
// lib/repository.ts
type Api = typeof mockApi;  // mockApi and firebaseApi structurally match by construction

export const repository: Api = /* lazy Proxy — see below */
```

**Implementation shape**: `repository` is a `Proxy` whose `get` trap returns, for any property access, an async function that (a) checks `IS_MOCK`, (b) if mock, calls the corresponding method on the already-imported `mockApi`, (c) if not mock, `await`s a **dynamic** `import("@/lib/firebase-api")`, caches that module promise so subsequent calls don't re-import, and calls the corresponding method on the resolved `firebaseApi`.

**Why a Proxy and not a plain object with two branches per method**: a plain object would need every method's body duplicated with an `if (IS_MOCK) ... else await import(...)` branch — 15+ near-identical branches. The Proxy expresses "route every call the same way" once, correctly, and makes it structurally impossible for a new method to be added to one backend and forgotten in the routing logic (the routing is generic over *any* property name).

**Full method contract**: `getCurrentUser`, `updateUser`, `createUserProfile`, `getDailyMetrics`, `getCityMetrics`, `getLeaderboard`, `getRewards`, `spin`, `getSpinHistory`, `submitScan`, `getScanFeed`, `getInfluencerCampaigns` — see §6 for the collection each maps to, §9 for the hooks that call each.

### 11.2 The mock backend — `lib/mock/`

- **`generators.ts`**: pure functions producing realistic, seeded (§10) datasets — `generateDailyMetrics`, `generateCityMetrics`, `generateLeaderboard`, `generateRewards`, `generateInfluencerCampaigns`, `generateScanFeed`, `generateMockUser`. Encodes real business shape (category-adoption ramp, Q4 seasonality, the brief's 70/30 city budget split) — not random noise. Generated once per page load, module-scope constants, not regenerated per call (so the mock "database" is internally consistent across a session — the same 50 leaderboard entries persist and can be re-ranked, not regenerated fresh on every query).
- **`mock-api.ts`**: the stateful layer on top of the generators — holds mutable in-memory state (`currentUser`, `scanFeed`, `spinHistory`) that mutation methods (`spin`, `submitScan`) actually update, and simulates realistic network latency (`sleep(...)`, 300–900ms depending on the call) so loading states are genuinely exercised in development, not skipped because mock data resolves instantly.

### 11.3 The Firestore service — `lib/firebase-api.ts`
Real Firestore reads/writes/transactions implementing the identical contract. Transactional methods (`spin`, `submitScan`) use `runTransaction` to keep the "read current state → compute new state → write" sequence atomic, closing the obvious race condition (two rapid taps double-crediting points) even before the Cloud Functions migration — this is the client doing its best to be correct within its current trust level, not an excuse to skip transactional integrity just because full server-authority is a future step.

### 11.4 The analytics service — `lib/analytics.ts`

```ts
type AnalyticsEvent =
  | "onboarding_complete" | "scan_started" | "scan_success" | "scan_failed"
  | "spin_started" | "spin_result" | "reward_redeemed"
  | "leaderboard_viewed" | "dashboard_viewed" | "store_request_clicked";

track(event: AnalyticsEvent, params?: Record<string, unknown>): Promise<void>
```

**Failure-isolation contract**: every internal path is wrapped so a `track()` call **can never throw into calling code** — analytics is instrumentation, not a dependency the product should be able to break on. In mock mode, events log to console (visibility during development, zero real analytics traffic). `firebase/analytics` and `@/lib/firebase` are both dynamically imported inside `track()` itself — the analytics service is called from nearly every feature's hooks, so if this file statically imported Firebase, that alone would pull the SDK into the main bundle regardless of every other precaution taken elsewhere (this was a real bug caught during implementation, not a hypothetical).

---

## 12. Types

Full domain type catalog, `src/types/index.ts` plus the brand-config types in `lib/constants/brand.ts`.

```ts
// ── Brand/reference types (lib/constants/brand.ts) ─────────────────────
type FlavorId =
  | "vert-menthe" | "noir-menthe" | "vert-citron"
  | "earl-grey" | "vert-classique" | "noir-classique";

interface Flavor {
  id: FlavorId;
  name: string;              // French display name
  nameAr: string;            // Arabic display name
  short: string;              // compact label for badges/wheel segments
  color: string;              // brand-palette hex
  flagship?: boolean;         // true only for vert-menthe
  hasSucreVariant: boolean;
  image: { sucre?: string; sansSucre: string };  // real packshot paths
}

interface City {
  id: string;
  name: string;
  nameAr: string;
  priority: 1 | 2;            // matches the brief's budget-priority tiers
  budgetShare: number;        // derived from the brief's 70/30 split
}

// ── Domain types (types/index.ts) ───────────────────────────────────────
interface UserProfile {
  uid: string;
  displayName: string;
  phone?: string;
  email?: string;
  city: string;
  ageRange: "18-24" | "25-34" | "35-44" | "45-55" | "55+";
  points: number;
  scans: number;
  spins: number;
  streakDays: number;
  favoriteFlavor?: FlavorId;
  createdAt: string;          // ISO
  lastActiveAt: string;       // ISO
  referralCode: string;
  referredBy?: string;
}

type RewardTier = "small" | "medium" | "large" | "jackpot" | "none";

interface Reward {
  id: string;
  label: string;
  description: string;
  tier: RewardTier;
  points: number;
  probability: number;        // catalog must sum to 1.0
  color: string;
  icon: string;
  stock?: number;
}

interface SpinResult {
  id: string;
  uid: string;
  rewardId: string;
  createdAt: string;
  city: string;
  redeemed: boolean;
  redemptionCode: string;
}

interface ScanEvent {
  id: string;
  uid: string;
  flavorId: FlavorId | "unknown";
  method: "qr" | "barcode" | "ai-vision" | "manual";
  confidence: number;         // 0–1
  city: string;
  storeId?: string;
  createdAt: string;
  pointsAwarded: number;
  isFirstScan: boolean;
}

interface LeaderboardEntry {
  uid: string;
  displayName: string;
  city: string;
  points: number;
  rank: number;
  previousRank?: number;
  avatarSeed: string;
  badges: string[];
}

interface InfluencerCampaign {
  id: string;
  handle: string;
  platform: "instagram" | "tiktok" | "youtube";
  city: string;
  reach: number;
  views: number;
  engagementRate: number;     // 0–1
  clicks: number;
  scansAttributed: number;
  trialsAttributed: number;
  costDzd: number;
  costPerTrialDzd: number;
  roi: number;
  startedAt: string;
}

interface DailyMetric {
  date: string;                // YYYY-MM-DD
  scans: number;
  trials: number;
  repeatPurchases: number;
  newUsers: number;
  storeRequests: number;
  spins: number;
}

interface CityMetric {
  cityId: string;
  scans: number;
  trials: number;
  repeatRate: number;          // 0–1
  activeUsers: number;
  storeRequests: number;
}

type DataMode = "mock" | "firebase";
```

**Typing discipline**: every ID field that has a known, closed set of values (`FlavorId`, `method`, `platform`, `tier`, `ageRange`) is a string literal union, never a bare `string` — this is what lets a switch statement over `method` be exhaustively checked by the compiler, and what makes an invalid value (a typo'd flavor ID) a build-time error instead of a silent runtime bug surfacing as a blank product image.

---

## 13. End-to-End Data Flow (illustrative traces)

Two traces showing how the pieces in §3–§12 actually compose at runtime — the architecture is only as good as its worst seam, so these are worth tracing explicitly.

### 13.1 A scan, start to finish
```
ScannerPage (feature)
  → user taps capture → CameraView hands off a video frame
  → ai-recognition.recognizePackaging(frame) → { flavorId, confidence }
  → useSubmitScan() mutation fires
     → analytics.track("scan_started")           [fire-and-forget, dynamic import]
     → repository.submitScan({ method, flavorId }) [Proxy routes to mock or firebase-api]
        mock path: mock-api mutates in-memory currentUser + scanFeed, returns after simulated latency
        firebase path: firebase-api runs a Firestore transaction against scans/ + users/{uid}
     → onSuccess: analytics.track("scan_success"), queryClient.invalidateQueries([user, scan-feed])
  → useCurrentUser() (Home, Profile, TopBar — anywhere mounted) automatically refetches
    and every points/scans display updates, with no manual prop-drilling or event bus
```

### 13.2 A spin, start to finish
```
GamePage
  → user taps "Lancer la roue" → useSpin().mutate()
     → useGameStore.startSpin()  [isSpinning: true]
     → repository.spin()  [same Proxy routing as above]
     → onSuccess: useGameStore.setPendingResult({result, reward})  [NOT yet revealed]
  → SpinWheel reads pendingResult.reward.id as its animation target,
    runs its ~3.6s deceleration animation
  → SpinWheel's onAnimationComplete → useGameStore.revealResult()
     [moves pendingResult → lastResult, isRevealOpen: true, isSpinning: false]
  → RewardRevealDialog (subscribed to useGameStore directly) renders,
    confetti fires, tiered by reward.tier
  → queryClient had already invalidated the user query in useSpin's onSuccess,
    so points are correct by the time the dialog closes and Home is next viewed
```

**What both traces demonstrate**: no component ever reaches past its own feature boundary to update another screen's state directly. The user's points balance changes in one place (`repository` → Firestore/mock), and every screen that displays it is simply *subscribed* to that one source via React Query — this is the concrete payoff of Principle #1 and #2 from §1.

---

## 14. Non-Functional Architecture Concerns

- **Performance**: dynamic-import discipline for Firebase/TF.js (§1, §11.4) is the single highest-leverage performance decision in this architecture, given the target market's mobile bandwidth — verified against the actual built bundle's `modulepreload` hints, not assumed from source-code intent alone.
- **Security**: Firestore rules are the authorization layer (§6.9) — no custom backend API exists to secure separately. The one documented trust-boundary gap (§6.1, `users` owner-writable `points`/`scans`/`spins`) is tracked as a pre-launch blocker for any reward tier with real redeemable value, not as an accepted permanent state.
- **Offline/PWA**: service worker precaches the app shell and static assets; `NetworkFirst` caching strategy on Firestore-bound requests (short timeout, falls back to cache) — the product degrades to "last known state, read-only feel" rather than a blank screen when connectivity drops, appropriate for a mobile-first product in a market where connectivity can't be assumed constant.
- **Testability**: the repository pattern (§11.1) means every feature's data dependency can be tested against `mockApi` directly with no network, no emulator, and deterministic (`seededRandom`) output — this was a design goal, not an afterthought.
- **Extensibility**: adding a new data-backed feature means adding one method to both `mock-api.ts` and `firebase-api.ts` (identical signature) and one hook wrapping it — the architecture does not need to change shape as the product grows within its current domain.
