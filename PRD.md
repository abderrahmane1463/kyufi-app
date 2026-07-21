# KYUFI Algeria — Gamified Web App
## Product Requirements Document (PRD)

**Status**: Living document — synthesizes `docs/Marketing-Brief.pdf`, `docs/Brand-Guidelines.pdf`, `docs/Company-Presentation.pdf`, `docs/Product-Catalogue.pdf`, `README.md`, `PROJECT_RULES.md`, `TECH_STACK.md`, and `prompts/MASTER_PROMPT.md`, cross-checked against the working implementation in `app/`.
**Source-of-truth rule**: where this document and a source PDF disagree, the PDF wins. Where this document and the live codebase disagree, flag it — don't silently trust either.

---

## 1. Executive Summary

KYUFI is a Tunisian-born, 100% natural instant tea brand (parent company Orient Tea) entering a critical growth phase in Algeria: local manufacturing has started, but brand awareness is still low ("notoriété assistée actuelle : faible" per the brief) and the category itself — soluble tea — is unfamiliar to most Algerian consumers. Orient Tea has committed a €83,000 digital budget (Jul–Dec 2026) to fix this, with an explicit rule that digital vanity metrics don't count unless they convert into **points of sale, trial, and repurchase**.

This product is the **digital instrument that makes that conversion measurable and repeatable**: a mobile-first, gamified web app (PWA) that turns a one-time sample or purchase into a tracked, incentivized, habit-forming loop — scan a product, play a branded game, earn real rewards, climb a city leaderboard — while feeding a live dashboard that ties every scan and spin back to a business outcome (trial, repeat purchase, store demand) and to the influencer or channel that drove it.

It is **not** an e-commerce app and does not sell tea directly. It is a CRM, activation, and attribution layer sitting on top of the retail campaign described in the brief — its entire reason to exist is to answer the brief's own validation rule: *"aucun indicateur digital ne sera considéré comme un succès s'il n'est pas relié à un objectif consommateur ou business."*

The current codebase (`app/`) is a working, production-architected implementation of this product running against a deterministic mock backend (no Firebase project required to demo it), with a real Firestore/Firebase integration path already wired in and ready to switch on.

---

## 2. Business Goals

Sourced directly from `README.md`'s web app brief and cross-validated against `docs/Marketing-Brief.pdf`.

| # | Goal | Brief evidence | How this product addresses it |
|---|---|---|---|
| 1 | Increase product trials | "taux d'essai" is a Level-2 (consumer) KPI feeding the Level-1 business KPI | Product Scan flow rewards first-time scans at a higher point value; Home CTA drives straight to Scan |
| 2 | Increase repeat purchases | "taux de réachat" explicitly named as the metric this campaign phase must prove, not just distribution | Streaks, daily spin limit (drives return visits), scan history, repeat-scan point structure |
| 3 | Increase store demand | Brief section 11: "le reach ne suffit pas... le digital sera relié au terrain"; ambition of 4,000 active points of sale | Dedicated in-app "Demander KYUFI en magasin" flow lets a consumer request stocking at a named store; requests roll up in the admin dashboard |
| 4 | Track influencer ROI | Brief section 19 requires the agency to present influence ROI with cost-per-trial, not just reach | Dashboard "Influence" tab: per-creator reach, engagement, essais générés, coût/essai, ROI% |
| 5 | Measure product scans | "Vues influence & UGC," scans, and search are Level-3 (digital/lever) metrics that must roll up | Every scan is a typed event (method, flavor, city, confidence) queryable in the dashboard's live feed and trend chart |
| 6 | Build customer database | Not an explicit brief KPI but implied by "Structurer une stratégie influenceurs et UGC pérenne" and CRM needs beyond the campaign window | Phone-based account creation + onboarding profile (city, age range, favorite flavor) — a first-party dataset Orient Tea owns after the campaign ends |

**North-star discipline carried over from the brief**: every dashboard KPI in this product must be traceable to a business or consumer outcome. Vanity counters (raw follower counts, raw view counts) are explicitly out of scope for the in-app dashboard — those live in the media-buying stack, not here.

---

## 3. User Personas

Built from `docs/Marketing-Brief.pdf` §8 (Cibles & insights) and `docs/Brand-Guidelines.pdf` (La clientèle), reconciled with the app brief's four target segments.

### 3.1 Primary — "La Maman Pragmatique" (Household Decision-Maker)
- **Who**: Women 25–55, primary household grocery shopper, regular consumer of traditional tea (green mint especially).
- **Motivations**: authenticity, practicality, trusted ingredients, no time wasted — she already makes tea daily and wants it faster without feeling like she's cheating tradition.
- **Barriers**: skepticism that a "soluble" tea can be natural; unsure of correct water dosage/temperature; confusion between sucré and sans sucre variants.
- **In-app behavior**: scans a box she's already bought or sampled, expects an immediate, simple reward (not a complex game), cares about the store-request feature more than the leaderboard.
- **Success looks like**: she repeat-purchases, and eventually requests it at her regular corner shop.

### 3.2 Secondary — "Le Jeune Actif" (Digital-Native Youth)
- **Who**: 18–35, active lifestyle, digital-native, drawn especially to the newer fruity range (Thé Vert Citron) and cold-brew occasions.
- **Motivations**: novelty, social currency (leaderboard, badges, shareability), convenience for an on-the-go lifestyle.
- **Barriers**: unfamiliar with the category at all; more likely to have discovered KYUFI via an influencer than via family habit.
- **In-app behavior**: the Spin the Wheel game and leaderboard are the draw; more likely to explore multiple flavors, more tolerant of a multi-step onboarding.
- **Success looks like**: he becomes a repeat player and organic word-of-mouth/UGC source (referral code sharing).

### 3.3 Tertiary — "Le Foyer" (Families)
- **Who**: Family units buying in bulk formats (Kangourou BT60) for household consumption.
- **Motivations**: value per stick, consistency, a format the whole family can share.
- **Barriers**: price sensitivity at the bulk-format price point (40–50 DZD/stick).
- **In-app behavior**: more transactional — scans to redeem value (discounts, free sticks) rather than to play for status.

### 3.4 Internal — "Le Chef de Marque" (Brand/Media Manager, Orient Tea or Agency)
- **Who**: Internal marketing/media team responsible for reporting campaign performance against the brief's KPI hierarchy.
- **Motivations**: defend budget allocation, prove digital → business causality, optimize influencer spend mid-flight.
- **In-app behavior**: lives in `/admin` — checks the KPI row daily/weekly, drills into city and influencer tabs before budget reallocation decisions, exports/screenshots for stakeholder reporting.
- **Success looks like**: can answer "is this campaign working" in under 30 seconds of looking at the dashboard, with a number that maps to the brief's own KPI hierarchy (not a vanity metric).

---

## 4. User Journey

### 4.1 Consumer journey (first-time)

1. **Discovery** — sees a QR code on packaging, a point-of-sale sampling activation, or an influencer post with a referral prompt.
2. **Entry** — opens the app (PWA, installable), lands on phone-number login.
3. **Authentication** — enters phone number, receives OTP (simulated in mock mode, real via Firebase Phone Auth in production), confirms.
4. **Onboarding** (only once, gated so it can't be skipped or re-triggered) — first name → city → age range → favorite flavor. Each answer personalizes later screens (city leaderboard default filter, flavor-based content).
5. **Home** — greeted by name, sees points/scans/streak, flagship product card (Thé Vert Menthe), two large CTAs: **Scanner un produit** and **Jouer**, a store-request nudge card.
6. **First scan** — either camera-based (AI packaging recognition attempt, falling back gracefully) or manual code entry. First scan earns a bonus point value and unlocks a badge.
7. **First spin** — after scanning (or independently, subject to daily limit), plays the wheel, receives an animated reveal with a redemption code for anything beyond raw points.
8. **Loop reinforcement** — sees their position climb on the leaderboard, checks the rewards wallet, comes back the next day for a fresh spin and streak continuation.
9. **Store advocacy moment** (optional, high-value) — if KYUFI isn't at their usual shop, taps "Demander KYUFI en magasin," names the store, submits — this directly feeds the store-demand business goal.

### 4.2 Consumer journey (returning)

Home → streak indicator reinforces daily habit → Scan (if new purchase) or Game (daily spin) → Leaderboard check → occasional Rewards redemption → Profile for referral code sharing.

### 4.3 Admin/internal journey

Login (admin-flagged session) → `/admin` dashboard → KPI row scan (30-day deltas) → tab drill-down (Villes for geographic budget validation against the brief's 70/30 priority split, Influence for creator-level ROI, Activité for a live pulse of scan volume) → decision (reallocate budget, brief creative team, escalate underperforming creator).

---

## 5. Gameplay Loop

### 5.1 Core loop: "Roue KYUFI" (Spin the Wheel)

A single-mechanic, low-friction gamification layer — deliberately **not** a complex multi-level game, per the brief's explicit ban on childish/exaggerated tone and the "premium accessible" brand personality. The wheel must read as a refined loyalty mechanic, not a mobile-game slot machine.

**Loop**:
1. User has 1 free spin per day (`dailySpinLimit`), replenished daily.
2. Tapping "Lancer la roue" triggers the spin request; reward odds are resolved **server-side** (or server-authoritative-equivalent in the mock layer) before the wheel visually starts moving, so the outcome can't be inferred or manipulated client-side.
3. The wheel animates through several full rotations and decelerates to land precisely on the pre-resolved reward segment (equal-sized visual segments — segment size does **not** reveal true probability, keeping perceived fairness intact without exposing the real odds table).
4. On landing, a reveal dialog fires with a confetti burst (scaled by reward tier — small rewards get a light burst, jackpot/large rewards get a fuller one), the reward name, and (for anything beyond raw points) a redemption code.
5. Result is logged to spin history (visible in Rewards → Historique) and immediately updates the user's points balance.

**Loop reinforcement mechanics**:
- **Streaks** (`streakDays`) — consecutive days of activity, surfaced prominently on Home and the top bar.
- **Extra spin unlock** — scanning a product unlocks an additional spin beyond the daily free one (ties the game loop back to the actual business action, scanning, rather than letting play become disconnected from purchase behavior).
- **Leaderboard** — points accumulated from both scanning and spinning roll into a city-segmented ranking with visible rank deltas (↑/↓ vs. previous period) to create light competitive pressure.

### 5.2 Reward tiers driving the loop

| Tier | Example | Approx. probability | Purpose in the loop |
|---|---|---|---|
| Small | +10 / +30 points | ~56% combined | High-frequency dopamine, keeps daily spin habit alive even on "losing" days |
| Medium | 1 stick offert / -20% étui | ~32% combined | Real trial/redemption driver — converts play into an in-store visit |
| Large | 1 Kangourou BT60 | ~7% | Aspirational, drives excitement/sharing without being unreachable |
| Jackpot | Pack découverte complet (6 flavors + goodies) | ~2% | Rare "big win" moment, screenshot/share-worthy, seeds UGC |
| None | "Retentez demain" | ~3% | Necessary for probability integrity; framed positively to protect retention |

### 5.3 What this loop is deliberately **not**

- Not pay-to-play or pay-to-spin — no monetary transaction gates a spin (see §6, this is not a monetization surface).
- Not multi-currency or multi-game — one mechanic, kept legible, in line with "premium accessible" rather than "gamey."
- Not infinite — the daily cap is a retention lever (gives a reason to return) and a cost-control lever (bounds reward liability), not an engagement-maximization dark pattern.

---

## 6. Monetization Strategy

This is **not a revenue-generating app in the direct/transactional sense** — there is no in-app purchase, no checkout, no payment flow anywhere in the product, and none should be added without a deliberate, separate business decision (it would also conflict with the brief's "no exaggerated/gamey" tone guardrail).

The product's monetary value is **indirect and attribution-based**:

1. **Retail sell-through lift** — the entire loop (scan → play → reward → repeat/store-request) is engineered to increase `trials`, `repeatPurchases`, and `storeRequests` — the actual revenue-driving metrics live in the retail channel this app instruments, not inside the app itself.
2. **Marketing efficiency / cost avoidance** — the influencer ROI table exists specifically so Orient Tea can reallocate the €83,000 budget away from underperforming creators (negative-ROI rows visible directly in `/admin`) toward high-performers, functioning as a continuous spend-optimization tool rather than a post-campaign report.
3. **First-party data asset** — the customer database (phone, city, age range, flavor preference, purchase-adjacent behavior via scans) is an owned CRM asset that outlives the campaign window and has standalone value for future retargeting, without depending on third-party ad platforms.
4. **Reward cost as a controlled marketing expense, not revenue** — reward stock (`Reward.stock`) is capped and tracked so the loyalty mechanic has a bounded, forecastable cost rather than an open-ended liability.

**Roadmap-only, not committed**: a future phase could introduce sponsored/co-branded rewards from retail partners (e.g., a partner supermarket funds a reward tier in exchange for foot-traffic attribution) or a paid "boosted placement" for influencers wanting guaranteed dashboard visibility — both are speculative extensions, not part of the current scope, and would need their own legal/compliance review given Algeria's advertising regulations referenced in the brief.

---

## 7. Product Scan Flow

The scan is the product's most important single action — it is the one event that directly represents a real-world trial or repeat purchase, and it's the pivot point that unlocks bonus gameplay.

### 7.1 Entry points
- Home page primary CTA ("Scanner un produit").
- Bottom nav center action (elevated, primary-colored — the visual hierarchy signals this is the app's core action, not a peer of Leaderboard/Rewards).
- Deep link with `?intent=store-request` routes to the store-request variant instead (see §7.4).

### 7.2 Two capture methods (Tabs: Caméra / Code)

**Caméra (primary path)**
1. Requests camera permission via the browser (`react-webcam`, environment-facing camera preferred).
2. If permission is denied or no camera is available, the UI degrades gracefully to an explicit, friendly message directing the user to the manual code tab — never a silent failure or blank state.
3. On capture, the frame is handed to the AI packaging-recognition module (§7.5).
4. A scanning-line animation communicates "analyzing" state while recognition runs.

**Code (fallback / accessibility path)**
1. User types the code printed under the stick or on the étui.
2. Locally matched against known flavor identifiers as a lightweight validation before submission (full validation is server-side in the Firestore path).

### 7.3 Submission & reward resolution
1. Scan event is submitted with `method` (`qr` | `ai-vision` | `manual`), resolved `flavorId`, and confidence score (1.0 for manual/code entry, a realistic sub-1.0 value for AI-vision).
2. Server (or mock-equivalent) determines: is this the user's **first-ever scan** (higher point bonus, unlocks a badge) vs. a repeat scan (standard point value).
3. Result card animates in: recognized product image, flavor name, points earned, badges earned, confidence badge for AI-vision scans (transparency — the user can see the system wasn't 100% certain).
4. User taps "Continuer" to return to the scan-again state.

### 7.4 Store-request variant (same surface, different intent)
Reached via `?intent=store-request` (e.g., from the Home page's "KYUFI n'est pas en rayon près de chez vous ?" nudge). Skips scanning entirely — the user names a store, submits, and the request is logged for the retail/distribution team, directly serving the store-demand business goal.

### 7.5 AI packaging recognition — current state and roadmap
- **Today**: no trained model ships with the product. There is no labeled photo dataset of the real packaging shot under retail conditions (varied lighting, angles, shelf context) to train one yet.
- **Architecture**: the recognition module is a genuine integration point — it lazy-loads TensorFlow.js only when needed (never on initial page load, protecting performance on low-bandwidth Algerian mobile connections) and probes for a deployed model file before falling back.
- **Fallback behavior**: a clearly-labeled simulated classification runs instead, so the entire scan UX (camera, loading state, result reveal, points, badges) is fully buildable, testable, and demoable end-to-end today without blocking on the ML workstream.
- **Roadmap to real inference**: (1) collect a labeled photo dataset per SKU (one class per flavor × sucré/sans-sucre variant, matching `assets/products/box-*.jpeg` shot under real retail lighting), (2) train a MobileNet-class transfer-learning model sized for in-browser inference, (3) export via tfjs-converter, (4) deploy the model artifact, at which point the existing integration point activates automatically with no changes to the surrounding scan flow.

---

## 8. Reward System

### 8.1 Reward catalog structure
Each reward has: `id`, display `label` and `description`, a `tier` (small/medium/large/jackpot/none), a `points` value (for point-only rewards), a `probability` (must sum to 1.0 across the active catalog), a brand-palette `color` for visual coding on the wheel and reward cards, an `icon`, and an optional `stock` cap for physical/redeemable rewards.

### 8.2 Two reward classes
1. **Point rewards** — credited instantly and automatically to the user's balance; no redemption action needed.
2. **Redeemable rewards** (free stick, discount code, Kangourou BT60, discovery pack) — generate a unique redemption code, presented at a partner retailer; tracked as `redeemed: boolean` so the admin/retail team can reconcile physical fulfillment against digital wins and prevent double-redemption.

### 8.3 Earning surfaces
- **Spin the Wheel** — the primary reward-earning mechanic (§5).
- **Scanning** — direct point awards per scan (higher for first-ever scan), independent of the wheel.
- **Streaks** — implicit multiplier effect on engagement, not currently a direct point bonus, but the natural next lever (see §18, roadmap).

### 8.4 Redemption & fulfillment loop
1. User wins a redeemable reward → sees a unique code (`KYUFI-XXXXXX` format) in the reveal dialog.
2. Code persists in Rewards → Historique with a status badge (`En attente` / `Récupéré`).
3. Physical fulfillment happens at a partner retailer (out of app scope) — a staff/admin tool marks the spin `redeemed: true` server-side once honored, preventing reuse.
4. **Integrity note carried into the technical architecture**: reward-odds resolution and the redeemed-flag toggle must ultimately be server-authoritative (Cloud Function), not client-computed — see §11.4 for the current known gap and its mitigation path.

### 8.5 Reward economics guardrail
`stock` caps exist specifically so a viral moment or scripted abuse can't create unbounded reward liability — once a capped reward's stock is exhausted, catalog probabilities must be redistributed (server-side responsibility, not yet automated — flagged in §19 Risks).

---

## 9. Analytics

Analytics in this product serves two audiences with two different needs: **product analytics** (is the app itself healthy — are people scanning, playing, returning) and **business analytics** (is the campaign hitting the brief's actual KPI hierarchy). The dashboard (§10) is the business-analytics surface; this section covers the event-tracking layer underneath both.

### 9.1 Event taxonomy
A single typed event vocabulary, deliberately small and mapped to real decisions rather than "track everything":

| Event | Fires when | Feeds |
|---|---|---|
| `onboarding_complete` | User finishes the 4-step onboarding | New-user funnel, city/age/flavor segmentation |
| `scan_started` / `scan_success` / `scan_failed` | Scan attempt lifecycle | Scan funnel conversion, AI-recognition failure rate (signal for when a real model is worth training) |
| `spin_started` / `spin_result` | Wheel spin lifecycle | Game engagement, reward distribution sanity-checking |
| `reward_redeemed` | A redeemable reward is marked fulfilled | Reward economics, fulfillment lag |
| `leaderboard_viewed` | Leaderboard screen opened | Social/competitive feature engagement |
| `dashboard_viewed` | Admin dashboard opened | Internal tool adoption (are stakeholders actually checking it) |
| `store_request_clicked` | Store-request submitted | Direct input to the store-demand business goal |

### 9.2 Instrumentation principle
Every event call is routed through one wrapper so feature code never touches the analytics SDK directly, and so analytics failures can **never** break the product experience (errors are caught and logged, never surfaced to the user). In mock/demo mode, events log to console for visibility during development instead of firing to a real analytics backend — this keeps local development honest about what's being tracked without requiring a live project.

### 9.3 Realism requirement (per `PROJECT_RULES.md` #13 — "create realistic analytics")
The mock analytics engine is not random noise. It encodes the actual shape of the business described in the brief:
- **Category-adoption ramp**: soluble tea is a new category in Algeria — activity starts low and accelerates over time, not flat/random.
- **Seasonality**: hot tea consumption peaks in Q4 (per the brief's own phasing logic: "le pic de consommation du thé chaud est hivernal") — the mock data's monthly seasonality multiplier reflects this directly.
- **Weekday/weekend patterns**: modest weekend uplift, reflecting realistic FMCG browsing/purchase rhythm.
- **Funnel realism**: trials are a bounded fraction of scans, repeat purchases a bounded fraction of trials, store requests a bounded fraction of trials — never exceeding what's structurally plausible.
- **Geographic realism**: city-level activity respects the brief's own 70/30 Priority-1/Priority-2 budget split, so a stakeholder reviewing city data in demo mode sees numbers consistent with where the actual media spend is concentrated.

This matters because the dashboard is often the *first thing* a stakeholder evaluates the product against — implausible demo data (flat lines, uniform randomness, city numbers disconnected from the media plan) would undermine trust in the tool before it ever touches real data.

---

## 10. Dashboard

The `/admin` surface — internal-only, gated behind an authenticated + admin-flagged session (never linked from consumer navigation).

### 10.1 Design intent
Answers one question fast: **"is this campaign converting digital activity into the business outcomes the brief actually cares about?"** — not a generic analytics kitchen sink. Every number on this screen maps back to §2's business goals or the brief's KPI hierarchy (Niveau 1 Business → Niveau 2 Consommateur → Niveau 3 Digital).

### 10.2 Structure

**KPI row** (always visible, 6 cards): Scans, Essais, Réachats, Nouveaux comptes, Demandes magasin, Spins joués — each with a 30-day value and a delta vs. the prior 30-day period, directly modeling the brief's own "vs baseline" reporting requirement.

**Tabs**:
1. **Vue d'ensemble** — a 60-day trend chart, metric-switchable (scans/trials/repeat/new users/store requests) via pill buttons, so a stakeholder can visually correlate campaign phasing (e.g., a media push) with downstream business metrics.
2. **Villes** — horizontal bar breakdown of scans by city, color-coded by the brief's own Priority-1 (70% budget, green) vs. Priority-2 (30% budget, olive) tiers — makes budget-allocation validation immediate ("is Alger/Oran/Sétif/Djelfa actually outperforming, matching the spend concentration").
3. **Influence** — sortable-by-ROI table: creator handle, platform, city, reach, engagement rate, essais générés, coût/essai, ROI% — this is the direct digital tool for the brief's mandatory influencer reporting requirement (§19 of the brief: "présentation... cas similaires," ongoing ROI accountability).
4. **Activité** — a live-updating scan feed (flavor, city, method, points, recency) giving a qualitative pulse beneath the aggregate numbers — useful for spot-checking that AI-vision scans are landing sensibly, or noticing an unusual spike from one city.

### 10.3 Non-goals for this dashboard
- Not a replacement for the media-buying platforms' own reporting (CPM/CPC/CPV live there, not here, per the brief's own reporting split).
- Not a raw data export/BI tool — if deeper analysis is needed, the underlying Firestore collections are the source for a proper BI pipeline later, not this UI.
- Not exposed to consumer users under any circumstance — no partial/preview access.

---

## 11. Technical Architecture

### 11.1 High-level shape
A single-page, mobile-first Progressive Web App (installable, offline-capable app shell) built on React 19 + TypeScript + Vite, with a **repository-pattern data layer** that cleanly separates "what the UI needs" from "where the data actually lives." This is the single most important architectural decision in the codebase and is what makes every other requirement (mock-first development, Firebase optionality, testability) possible.

```
UI (features/*) → hooks (React Query) → repository (single facade) → { mock backend | Firestore }
```

Feature code never imports `mock-api.ts` or `firebase-api.ts` directly — it imports `repository` from `lib/repository.ts`, which is a lazy Proxy that routes every call to whichever backend `VITE_DATA_MODE` selects. Both backends implement the identical method signatures by construction (the mock was written first; the Firestore implementation mirrors it exactly), so switching backends requires zero UI changes.

### 11.2 Why this matters for the brief's constraints
- **`PROJECT_RULES.md` #2 "production-quality code" + #15 "clean architecture"**: the repository pattern is the concrete expression of this — no feature component has any knowledge of Firebase, transactions, or mock latency simulation.
- **Demoability**: the entire product runs and is fully interactive with zero backend provisioning (`VITE_DATA_MODE=mock`, the default) — critical given this is being evaluated/iterated on before a Firebase project may even exist.
- **Performance** (`PROJECT_RULES.md` #11): because the Firebase SDK (~500KB) and TensorFlow.js (~2MB) are only ever reached via dynamic `import()` — never a static import — neither is fetched on initial page load in mock mode, which matters directly for the brief's low-bandwidth Algerian mobile audience. This was verified empirically: removing the wrong manual chunk grouping and a stray static import were both required to actually achieve this in the production bundle, not just in intent.

### 11.3 Rendering & animation
- **Mobile-first, responsive** (`PROJECT_RULES.md` #1, #10): layout built from a bottom tab bar up, `dvh`-aware, safe-area-inset-respecting for notched devices; desktop gets a top nav bar instead of the bottom tab bar at the `md` breakpoint, not a separate codebase.
- **Everything animated** (`PROJECT_RULES.md` #6, #9): Framer Motion drives page transitions, the spin-wheel's physics-plausible deceleration, reveal-dialog confetti, KPI card entrances, chart draw-in animations, and skeleton-to-content transitions — no static/instant state changes.
- **PWA**: installable manifest, service worker with `NetworkFirst` caching for Firestore calls and precached static assets, generated icons derived from the real KYUFI logo (not a placeholder icon).

### 11.4 Known architectural trust boundary (documented, not hidden)
Reward-odds resolution and point/scan crediting currently execute as **client-side Firestore transactions** (no Cloud Functions deployed yet). This is acceptable for demo/early-stage use but is an explicit, flagged gap before any campaign phase involves reward stock with real monetary value: a compromised or modified client could theoretically bias outcomes. The fix (documented inline in `firestore.rules` and `firebase-api.ts`) is to move `spin()` and `submitScan()` resolution into callable Cloud Functions using the Admin SDK, which bypasses client-writable security rules entirely. This is called out explicitly rather than left as a silent assumption.

### 11.5 Security model (Firestore rules, summarized)
- `users/{uid}`: owner-read/write only (with the trust-boundary caveat above), no client deletes.
- `scans/{id}` / `spins/{id}`: owner-create only, immutable after creation (no client-side edit/delete — prevents after-the-fact tampering).
- `leaderboard/{uid}`: read-only to clients, written exclusively by a server-side aggregation process.
- `rewards`, `influencerCampaigns`, `dailyMetrics`, `cityMetrics`: admin-only read and write — never exposed to consumer clients, protecting campaign-sensitive business data.
- `storeRequests`: owner-create, admin-only read — consumers can submit but not see each other's requests.

---

## 12. Folder Structure

```
kyufi/                                # project root
├── docs/                             # source-of-truth PDFs (brief, guidelines, presentation, catalogue)
├── assets/                           # verified real brand/product imagery, logo (SVG + PNG), icons
├── prompts/
│   └── MASTER_PROMPT.md              # condensed brand+campaign context for any generation task
├── README.md                         # brand/campaign reference + web app brief
├── PROJECT_RULES.md                  # 15 non-negotiable build rules
├── TECH_STACK.md                     # locked technology choices
├── PRD.md                            # this document
└── app/                              # the actual product
    ├── public/
    │   ├── assets/                   # copies of root assets/, served statically (logo, products, icons)
    │   ├── icons/                    # generated PWA icons (192/512/maskable), derived from the real logo
    │   ├── favicon.svg
    │   └── robots.txt                # disallows /admin from indexing
    ├── src/
    │   ├── main.tsx                  # React root
    │   ├── App.tsx                   # provider composition: ErrorBoundary → QueryClientProvider → RouterProvider → Toaster
    │   ├── routes/
    │   │   └── router.tsx            # full route tree incl. auth/onboarding/admin guards
    │   ├── components/
    │   │   ├── ui/                   # shadcn-style primitives (Button, Card, Dialog, Sheet, Tabs, Toast, ...)
    │   │   ├── brand/                # Logo, FlavorBadge, Confetti — brand-specific, reusable across features
    │   │   └── layout/                # AppShell, AdminShell, TopBar, MobileNav, ProtectedRoute guards, ErrorBoundary
    │   ├── features/                 # one folder per product surface — page + feature-local components + hooks
    │   │   ├── auth/                 # login-page, onboarding-page
    │   │   ├── home/                 # home-page, profile-page
    │   │   ├── scanner/               # scanner-page, camera-view, ai-recognition, scan-result-card, store-request-card
    │   │   ├── game/                  # game-page, spin-wheel, reward-reveal-dialog, hooks
    │   │   ├── leaderboard/           # leaderboard-page, podium, row
    │   │   ├── rewards/                # rewards-page (catalog + history)
    │   │   ├── dashboard/              # dashboard-page, kpi-card, charts/ (trend, bar), influencer-roi-table, scan-feed-list
    │   │   └── misc/                   # not-found-page
    │   ├── lib/
    │   │   ├── repository.ts          # the single data-layer facade (§11.1)
    │   │   ├── mock/                  # mock-api.ts + generators.ts (realistic deterministic data engine)
    │   │   ├── firebase.ts            # heavy Firebase SDK init — only ever dynamically imported
    │   │   ├── firebase-config.ts     # lightweight config/flag check — statically importable without pulling the SDK
    │   │   ├── firebase-api.ts        # real Firestore implementation, mirrors mock-api.ts
    │   │   ├── data-mode.ts           # mock vs. firebase mode resolution
    │   │   ├── analytics.ts           # typed event tracking wrapper
    │   │   ├── query-client.ts        # React Query client + query key registry
    │   │   ├── constants/brand.ts     # single source of brand colors, flavors, cities, copy — traced to the PDFs
    │   │   └── utils.ts               # cn(), formatting, seeded-random helper
    │   ├── store/                     # Zustand: useUserStore (session/auth), useGameStore (spin UI state)
    │   ├── hooks/                      # cross-feature hooks (e.g. useCurrentUser)
    │   ├── types/                      # shared TypeScript domain types
    │   └── styles/                     # globals.css (design tokens), fonts.css
    ├── firestore.rules
    ├── firestore.indexes.json
    ├── firebase.json / .firebaserc
    ├── vercel.json
    ├── vite.config.ts                  # incl. PWA plugin config, chunking strategy
    ├── tailwind.config.ts               # brand color tokens, animation keyframes
    └── package.json
```

**Organizing principle**: `features/` is organized by **product surface**, not by technical layer — everything needed to understand or change "the scanner" lives in one folder. `components/` holds only what's genuinely cross-feature-reusable. `lib/` holds infrastructure with no UI. This keeps `PROJECT_RULES.md` #4 ("reusable components") and #15 ("clean architecture") aligned rather than in tension.

---

## 13. Database Schema

Modeled as Firestore collections (the production data store); the mock backend holds the identical shape in memory.

### 13.1 `users/{uid}`
| Field | Type | Notes |
|---|---|---|
| `uid` | string | Firebase Auth UID |
| `displayName` | string | First name, collected at onboarding |
| `phone` | string? | Primary auth identifier |
| `city` | string | One of the 12 tracked cities (§13.7) |
| `ageRange` | enum | `18-24` \| `25-34` \| `35-44` \| `45-55` \| `55+` |
| `points` | number | Cumulative balance across scans + spins |
| `scans` | number | Lifetime scan count |
| `spins` | number | Lifetime spin count |
| `streakDays` | number | Consecutive active days |
| `favoriteFlavor` | FlavorId? | Set at onboarding or inferred from first scan |
| `createdAt` / `lastActiveAt` | ISO string | |
| `referralCode` | string | Unique, shareable |
| `referredBy` | string? | Referral attribution |

### 13.2 `scans/{scanId}`
| Field | Type | Notes |
|---|---|---|
| `uid` | string | Owner, immutable |
| `flavorId` | FlavorId \| "unknown" | Resolved product |
| `method` | enum | `qr` \| `barcode` \| `ai-vision` \| `manual` |
| `confidence` | number | 1.0 for manual/code; realistic sub-1.0 for AI-vision |
| `city` | string | Denormalized from user profile at scan time |
| `storeId` | string? | Reserved for future retail-location attribution |
| `createdAt` | ISO string | |
| `pointsAwarded` | number | |
| `isFirstScan` | boolean | Drives bonus point logic and badge unlock |

### 13.3 `spins/{spinId}`
| Field | Type | Notes |
|---|---|---|
| `uid` | string | |
| `rewardId` | string | FK into `rewards` |
| `city` | string | Denormalized |
| `createdAt` | ISO string | |
| `redeemed` | boolean | Fulfillment status, toggled by admin/staff |
| `redemptionCode` | string | Unique, shown to the user |

### 13.4 `rewards/{rewardId}`
| Field | Type | Notes |
|---|---|---|
| `label` / `description` | string | |
| `tier` | enum | `small` \| `medium` \| `large` \| `jackpot` \| `none` |
| `points` | number | For point-only rewards |
| `probability` | number | Must sum to 1.0 across the active catalog |
| `color` / `icon` | string | Brand-palette-constrained visual coding |
| `stock` | number? | Cap for physical/redeemable rewards |

### 13.5 `leaderboard/{uid}`
Server-aggregated (not client-writable): `displayName`, `city`, `points`, `rank`, `previousRank`, `avatarSeed`, `badges[]`. Rebuilt by a scheduled process, never computed ad hoc from `users` on the client (keeps leaderboard reads cheap and consistent).

### 13.6 `influencerCampaigns/{id}`
| Field | Type | Notes |
|---|---|---|
| `handle` / `platform` | string / enum | `instagram` \| `tiktok` \| `youtube` |
| `city` | string | |
| `reach` / `views` / `engagementRate` / `clicks` | number | |
| `scansAttributed` / `trialsAttributed` | number | Links influence spend to §7's scan events |
| `costDzd` / `costPerTrialDzd` | number | |
| `roi` | number | `(trialsAttributed * unitPrice - costDzd) / costDzd` |
| `startedAt` | ISO string | |

### 13.7 `dailyMetrics/{YYYY-MM-DD}` and `cityMetrics/{cityId}`
Pre-aggregated rollups (`scans`, `trials`, `repeatPurchases`, `newUsers`, `storeRequests`, `spins` for daily; `scans`, `trials`, `repeatRate`, `activeUsers`, `storeRequests` for city) — written by a scheduled server-side job, **read-only to clients including admins**, so the dashboard never runs expensive aggregation queries live against raw event collections.

### 13.8 `storeRequests/{id}`
`uid`, store name (free text, as named by the consumer), timestamp — owner-create, admin-only read, directly feeding business goal #3.

### 13.9 Reference data (not a database collection — a versioned code constant)
`FLAVORS`, `CITIES` (with `priority` 1/2 and `budgetShare`, matching the brief's 70/30 split exactly), `BUSINESS_GOALS`, `TARGET_SEGMENTS` — kept in `lib/constants/brand.ts` rather than the database because this is campaign/brand configuration that changes on a marketing-brief timescale, not a user-data timescale, and every value is traceable to a specific PDF citation.

---

## 14. API Architecture

There is no traditional REST/GraphQL API server in this architecture — Firestore is accessed directly from the client SDK, with **Firestore Security Rules as the authorization layer** (§11.5) instead of a custom backend API. This is a deliberate, standard choice for this class of product (fast to build, scales automatically, no server to operate) with one explicit trade-off flagged in §11.4.

### 14.1 The `repository` contract
Every data operation the UI needs is expressed as one method on the shared `repository` object, implemented identically by both backends:

| Method | Purpose | Backing collection(s) |
|---|---|---|
| `getCurrentUser()` / `updateUser(patch)` | Profile read/update | `users/{uid}` |
| `createUserProfile(uid, initial)` | Onboarding completion | `users/{uid}` |
| `getDailyMetrics()` / `getCityMetrics()` | Dashboard trend/city data | `dailyMetrics`, `cityMetrics` |
| `getLeaderboard(cityFilter?)` | Ranked player list, optionally city-scoped | `leaderboard` |
| `getRewards()` | Reward catalog | `rewards` |
| `spin()` | Resolve a wheel spin, credit points, log spin | `spins`, `users` (transactional) |
| `getSpinHistory()` | User's past spins joined with reward detail | `spins` + `rewards` |
| `submitScan(input)` | Resolve a scan, credit points, log scan | `scans`, `users` (transactional) |
| `getScanFeed()` | Recent scan activity for the dashboard | `scans` |
| `getInfluencerCampaigns()` | ROI table data | `influencerCampaigns` |

### 14.2 Points of future server-side compute (Cloud Functions candidates)
Flagged explicitly rather than deferred silently:
1. **`resolveSpin`** (callable) — move reward-odds resolution off the client entirely (§11.4).
2. **`resolveScan`** (callable) — same integrity argument for point-crediting logic.
3. **Scheduled aggregation** — nightly/hourly jobs writing `dailyMetrics`, `cityMetrics`, and `leaderboard` from raw `scans`/`spins`/`users` data, keeping all client reads cheap and pre-computed.
4. **Stock-aware probability rebalancing** — when a capped reward (`stock`) is exhausted, redistribute its probability across the remaining catalog server-side (currently a gap — see §19).

### 14.3 Third-party integration surface
- **Firebase Auth** (Phone Auth in production) — the only external identity provider; no social login in current scope.
- **Firebase Analytics** — event sink for the taxonomy in §9.1.
- **TensorFlow.js model artifact** — a static file served from `/models/kyufi-packaging/model.json` once trained (§7.5); not a live API call, a client-side inference asset.

---

## 15. State Management

Two deliberately distinct state systems, chosen so each tool is used only for what it's actually good at (`PROJECT_RULES.md` #15, clean architecture):

### 15.1 Zustand — session & ephemeral UI state
- **`useUserStore`**: `uid`, `isAuthenticated`, `hasOnboarded`, `isAdmin` — persisted to `localStorage` so a reload doesn't bounce an already-onboarded user back through the flow. Deliberately holds **no server data** (no points, no profile fields) — just enough to answer "who is logged in and what should the router show them."
- **`useGameStore`**: transient spin-in-progress state — `isSpinning`, `pendingResult` (server-resolved outcome, known before the wheel visually finishes), `lastResult` / `isRevealOpen` (only populated once the wheel animation completes), daily spin counters. This exists specifically to decouple "the server has answered" from "the UI has finished animating," which is what makes the wheel's suspense-then-reveal pacing work correctly.

### 15.2 React Query — all server-shaped data
Every read (`getCurrentUser`, `getDailyMetrics`, `getLeaderboard`, `getRewards`, `getScanFeed`, `getInfluencerCampaigns`, `getSpinHistory`) and write (`spin`, `submitScan`) goes through React Query hooks layered directly on `repository`. This gives, for free and consistently across every feature: caching with sensible `staleTime` per data type (leaderboard refreshes faster than the reward catalog, which barely changes), automatic invalidation (a successful scan invalidates the user profile and scan feed so points update everywhere instantly), loading/error states with no bespoke per-feature boilerplate, and a live-feed pattern (`refetchInterval` on the dashboard's scan feed) without hand-rolled polling.

### 15.3 Why not one state system for everything
Putting server data in Zustand would mean hand-rolling caching, invalidation, and loading states that React Query already solves correctly; putting session/UI state in React Query would mean treating "is the user logged in" as a server round-trip when it's actually local, instant, and persisted. The split is a direct answer to `PROJECT_RULES.md` #2 (production-quality) and #11 (performance) — not a stylistic preference.

---

## 16. UI System

### 16.1 Design tokens (traced to `docs/Brand-Guidelines.pdf`)
- **Color**, expressed as both raw brand hex utilities (`kyufi-pine`, `kyufi-red`, `kyufi-yellow`, `kyufi-sky`, `kyufi-raspberry`, `kyufi-lime`, `kyufi-violet`, `kyufi-black`, `kyufi-white`) and semantic CSS-variable aliases (`background`, `primary`, `accent`, `destructive`, `muted`, ...) so components can be theme-aware (light/dark) without hardcoding brand colors everywhere. The 60/30/10 primary/secondary/accent usage ratio from the charte graphique is a **usage discipline**, not an enforced code constraint — component authors are responsible for respecting it, per the "Working rules" in `README.md`.
- **Typography**: `font-display` (IvyPresto — titles/subtitles) and `font-body` (Raleway — body copy), matching the charte graphique exactly. Raleway loads from Google Fonts (open-source); IvyPresto is a licensed font not bundled in the repo — a documented, explicit gap (`src/styles/fonts.css`) rather than a silent substitution.
- **Motion**: shared easing/duration conventions (spring-based for interactive elements, smooth ease-out for page transitions), plus brand-specific keyframes (`confetti-fall`, `shimmer` for skeleton loading) — satisfying `PROJECT_RULES.md` #6 systematically rather than ad hoc per component.
- **Shape**: generous border-radius (`--radius`, pill-shaped buttons/badges) and soft brand-tinted shadows (`shadow-premium`, `shadow-premium-lg`) reflecting the "premium accessible" brand personality rather than a sharp-edged, corporate-FMCG look.

### 16.2 Primitive layer (shadcn-style, per `TECH_STACK.md`)
Built on Radix UI primitives for accessibility/behavior (focus management, keyboard nav, portal/overlay handling) with Tailwind + `class-variance-authority` for styling and variants, and Framer Motion layered on top for entrance/interaction animation — not a packaged shadcn install, but the same architectural pattern, kept local so every primitive can be brand-tuned exactly (e.g., `Button`'s `accent` variant maps directly to `kyufi-raspberry`, not a generic Tailwind color).

### 16.3 Responsive strategy
Mobile-first by default (`PROJECT_RULES.md` #1): every layout is authored for a ~375px viewport first, then progressively enhanced at `md`/`lg` breakpoints (e.g., bottom tab bar → top nav bar swap, single-column → grid layouts on the dashboard). No separate "desktop app" — one codebase, responsive throughout.

### 16.4 Theming
Light and dark mode supported via CSS custom properties swapped at the `.dark` class boundary — brand primary colors shift saturation/lightness appropriately for dark backgrounds rather than being reused unchanged (which would fail contrast).

---

## 17. Component List

Grouped by layer, reflecting the actual `src/` organization (§12).

### 17.1 UI primitives (`components/ui/`)
Button (variants: default/destructive/outline/secondary/ghost/link/accent), Card (+ Header/Title/Description/Content/Footer), Badge (variants incl. success/warning/accent), Input (with inline error state), Progress (animated fill), Tabs (+ List/Trigger/Content), Dialog (+ Header/Title/Description, motion-wrapped), Sheet (mobile-first bottom drawer variant of Dialog), Avatar (+ Image/Fallback), Skeleton (shimmer loading placeholder), Toast system (Toast/Viewport/Provider + `useToast` hook + `Toaster`).

### 17.2 Brand components (`components/brand/`)
`Logo` (renders the real verified logo assets, full or wordmark-only variant — never a redrawn approximation), `FlavorBadge` (color-coded per-flavor pill), `Confetti` (pure CSS/Framer Motion particle burst, no external animation dependency).

### 17.3 Layout (`components/layout/`)
`AppShell` (consumer shell: TopBar + content + MobileNav), `AdminShell` (admin shell: minimal header + back-to-app link), `TopBar`, `MobileNav` (5-destination bottom tab bar with an elevated primary "Jouer" action), `ProtectedRoute` guards (`RequireAuth`, `RequireOnboarded`, `RequireAdmin` — three separate guards specifically to avoid a self-redirect loop between auth and onboarding), `MotionPage` (standard page-entrance animation wrapper used by every route), `LoadingScreen`, `ErrorBoundary`.

### 17.4 Auth (`features/auth/`)
`LoginPage` (phone + OTP, two-step form), `OnboardingPage` (4-step: name/city/age/flavor, progress-bar driven).

### 17.5 Home (`features/home/`)
`HomePage` (points/scans/streak summary, quick actions, flagship product card, badges strip, store-request nudge), `ProfilePage` (stats, favorite flavor, referral code with copy action, admin-dashboard shortcut for admin sessions, sign-out).

### 17.6 Scanner (`features/scanner/`)
`ScannerPage` (tabbed Caméra/Code entry, store-request variant), `CameraView` (webcam wrapper with viewfinder overlay, scanning-line animation, graceful permission-denied state), `ai-recognition.ts` (recognition module, not a component — the TF.js integration point), `ScanResultCard` (recognized product reveal with points/badges), `StoreRequestCard` (store-name submission flow).

### 17.7 Game (`features/game/`)
`GamePage` (composes wheel + spin button + daily-limit messaging), `SpinWheel` (SVG wheel with physics-plausible landing animation), `RewardRevealDialog` (result modal with tiered confetti).

### 17.8 Leaderboard (`features/leaderboard/`)
`LeaderboardPage` (city-filter tabs), `LeaderboardPodium` (top-3 visual staging), `LeaderboardRow` (rank, avatar, city, badges, rank-delta indicator, points).

### 17.9 Rewards (`features/rewards/`)
`RewardsPage` (Catalogue / Historique tabs, tier-coded reward cards, redemption status badges).

### 17.10 Dashboard (`features/dashboard/`)
`DashboardPage` (KPI row + 4-tab structure), `KpiCard` (value + delta), `TrendChart` (custom animated SVG line/area chart with hover tooltip — no charting library dependency), `BarChart` (custom animated horizontal bar chart), `InfluencerRoiTable`, `ScanFeedList` (live-updating recent activity).

### 17.11 Misc
`NotFoundPage`.

---

## 18. Development Roadmap

### Phase 0 — Foundation (complete)
Design tokens, UI primitive library, app shell/routing, mock-first data layer, Firebase integration path (unexercised but wired), PWA/deployment scaffolding. **Status: built and verified against a running dev server and a production build.**

### Phase 1 — Core loop hardening (near-term, pre-launch)
- Wire real Firebase Phone Auth (currently simulated in the login flow).
- Move `spin()` / `submitScan()` resolution to callable Cloud Functions (close the client-trust gap in §11.4).
- Implement scheduled aggregation jobs for `dailyMetrics`, `cityMetrics`, `leaderboard` (currently mock-only; the real-data path needs this compute to exist before `VITE_DATA_MODE=firebase` is production-viable).
- Seed and QA the real `rewards` catalog with Orient Tea's actual approved reward inventory and stock counts.
- License and integrate the real IvyPresto font files (currently a documented gap, Raleway-only fallback).

### Phase 2 — Retail/attribution depth (aligned to brief §7, §11)
- `storeId` attribution on scans (currently reserved but unused) — tie scans to specific retail locations, not just cities, sharpening the store-demand and drive-to-store measurement the brief calls for.
- Store-request → distributor handoff workflow (currently logs the request; no notification/CRM integration yet).
- Referral-code attribution reporting (the field exists on `users`; no dashboard view of referral performance yet).

### Phase 3 — AI packaging recognition (per `PROJECT_RULES.md` #12)
- Commission/shoot a labeled training photo dataset across all SKUs under realistic retail conditions.
- Train and deploy the MobileNet-class model; the existing integration point in `ai-recognition.ts` activates without further scan-flow changes.
- A/B measure AI-vision scan success rate vs. manual-code fallback usage to validate the investment.

### Phase 4 — Engagement depth
- Reward-tier probability rebalancing when stock is exhausted (currently a flagged gap, §19).
- Streak-based bonus point multipliers (currently tracked but not yet monetized in the point formula).
- Referral rewards (code exists; no reward is currently granted for successful referrals).
- Push notifications (daily spin reminder, streak-at-risk nudge) — natural PWA extension, not yet built.

### Phase 5 — Scale & governance
- Formal admin roles/permissions beyond a single `isAdmin` boolean (multi-stakeholder access: agency vs. Orient Tea internal vs. read-only reporting viewers).
- Data export/BI pipeline off the pre-aggregated Firestore collections for deeper cross-campaign analysis beyond this dashboard's scope.
- Post-campaign data-retention and privacy review for the customer database (business goal #6) — no formal policy defined yet.

---

## 19. Risks & Improvements

### 19.1 Product/business risks
| Risk | Why it matters | Mitigation direction |
|---|---|---|
| Language decision undecided (brief explicitly flags this) | Copy tone/engagement hinges on Darja vs. French vs. Arabic standard — the current app copy is French throughout as a working baseline, not a final decision | Needs an explicit stakeholder decision before launch copy is finalized; app's copy layer should be structured for localization from the start rather than retrofitted |
| Reward economics not yet tied to a real budget line | Reward `stock` caps are illustrative, not sourced from an approved reward budget | Needs Orient Tea sign-off on real reward inventory/cost before going live |
| Store-request feature has no fulfillment loop back to the requester | A user who requests KYUFI at their store gets no follow-up/confirmation once distribution happens | Roadmap Phase 2 — needs a notification or status-check mechanism, or the feature risks feeling like it goes nowhere |
| Health/naturalness claims are regulation-sensitive | The brief is explicit that Algerian advertising law forbids health/medical claims | All in-app copy referencing "100% naturel," "sans pesticides" etc. must stay within the brief's exact mandatory-mention wording (§ Product range) — any new copy surface needs the same discipline applied when written, not assumed |

### 19.2 Technical risks
| Risk | Why it matters | Mitigation direction |
|---|---|---|
| Client-side reward/point resolution (§11.4) | Theoretically manipulable before Cloud Functions migration | Documented explicitly in code and rules; must be closed before any reward has real redeemable monetary value at scale |
| No automated probability rebalancing on stock exhaustion | A popular reward selling out mid-campaign leaves its probability "dead" unless manually redistributed | Needs a scheduled or event-triggered rebalancing job (Phase 4) |
| AI packaging recognition has no real model | Current AI-vision scans are simulated — a user could perceive this as a broken/fake feature if the gap isn't managed with honest UI framing | Confidence score and clear "reconnaissance IA" labeling already partially address this; full resolution requires Phase 3 |
| No formal load/scale testing yet | Leaderboard and dashboard aggregation patterns are designed for pre-computed reads, but this hasn't been tested against real campaign-scale volume (target: 4,000 points of sale, tens of thousands of consumers) | Load-test the aggregation job design before a full launch, not just the read paths |
| Single `isAdmin` boolean, no granular roles | Fine for a small internal team today; doesn't scale to agency + client + multiple stakeholders needing different access levels | Phase 5 roadmap item |

### 19.3 Open questions requiring a business decision (not an engineering one)
1. Final language/tone decision (French/Darja/Arabic standard, or a mix by audience segment).
2. Approved real reward catalog, costs, and stock levels.
3. Who owns store-request fulfillment operationally (distributor? Orient Tea internal team? this app's admin?).
4. Data retention/privacy policy for the customer database post-campaign — the brief's business goal #6 ("build customer database") implies a CRM asset that outlives the campaign, but no retention policy has been defined.
