# KYUFI Algeria — UX Design Specification

**Role**: Senior Product Design spec. No code — this document is the source of truth a designer or engineer implements *from*, not a description of what's already built.
**Grounding**: every layout decision below is constrained by `docs/Brand-Guidelines.pdf` (logo, color, type rules), `docs/Marketing-Brief.pdf` (tone, audience, forbidden claims), and `PROJECT_RULES.md` (mobile-first, everything animated, premium UI, no placeholder design). See `PRD.md` for the product/business rationale behind each screen — this document is the *how it looks and feels*, not the *why it exists*.

---

## 0. Design Philosophy

**Think like Apple, brand like KYUFI.** Apple's discipline isn't minimalism for its own sake — it's the belief that *restraint makes the important thing legible*. KYUFI's brand is not restrained (the charte graphique explicitly calls it "coloré, kitsch, décalé, énergétique"), so the Apple influence here is not "make it white and quiet." It's:

- **One primary action per screen, unmistakably.** Never two CTAs competing for the same thumb.
- **Hierarchy does the work typography and spacing should already be doing** — not borders, not boxes, not exclamation points.
- **Every state is designed, not defaulted.** A screen with no content, a screen mid-load, a screen after success, a screen after failure — all four are considered before any of them ship. A blank white screen is a bug, not a state.
- **Motion explains cause and effect.** A reward doesn't just appear — it *arrives*, because it came from a wheel, from a scan, from an action the user took. Motion is the connective tissue between "I did something" and "something changed."
- **Color is meaning, not decoration.** KYUFI's palette is loud on packaging by design; inside a functional product it must be *deployed*, not sprayed — pine green means "primary/trusted," raspberry means "play/reward," red means "stop/error." Never the reverse.
- **The kitsch lives in imagery, not in chrome.** Product photography, the wheel, the leaf/pattern motifs carry the brand's energy. Buttons, forms, and nav stay disciplined so the energetic parts can actually pop.

---

## 1. Global Design System

### 1.1 Grid & Spacing

- **Base unit**: 4px. All spacing values are multiples of 4 (4, 8, 12, 16, 20, 24, 32, 40, 48, 64).
- **Mobile canvas**: designed at 375px width first (iPhone SE-class, the realistic low end of the Algerian Android/iOS install base), verified up to 428px (large phones), then reflowed — never cropped — at 768px (tablet) and 1024px+ (desktop admin use).
- **Screen margin**: 16px on mobile, 24px on tablet, `max-width: 1280px` centered container beyond that.
- **Content rhythm**: sections separated by 24–32px vertical gaps; related elements (label + input, icon + text) separated by 4–8px; cards use 16–20px internal padding.
- **Touch targets**: minimum 44×44px (Apple HIG standard), enforced even on dense screens like the leaderboard rows — the row itself is tappable at full width/height, not just the avatar.
- **Safe areas**: every screen respects `env(safe-area-inset-*)` — content never sits under the iOS home indicator or a notch. The bottom tab bar's padding accounts for this explicitly.

### 1.2 Typography

Two typefaces only, per the charte graphique — no third face is ever introduced.

| Role | Face | Weight | Size (mobile) | Usage |
|---|---|---|---|---|
| Display / Hero | IvyPresto | Semi Bold | 28–32px | Screen-defining moments only: "100% naturel, prêt en 20 secondes," reward reveal headline, onboarding question |
| Section title | IvyPresto | Semi Bold | 20–22px | Card titles, screen H1s ("Scanner un produit," "Classement") |
| Subtitle | IvyPresto | Regular | 15–16px, italic-capable | Supporting line directly under a title |
| Body | Raleway | Regular (400) | 15px | Descriptions, helper text, table cells |
| Body emphasis | Raleway | Semi Bold (600) | 15px | Names, labels that need to stand out without shouting |
| Button label | Raleway | Semi Bold (600) | 15–16px | All buttons — never IvyPresto in a button, it doesn't hold up at small sizes |
| Caption / meta | Raleway | Regular/Medium | 12–13px | Timestamps, badge text, table headers |
| Numeric / KPI | IvyPresto or tabular Raleway | Bold | 22–28px | Points, scan counts, dashboard KPI values — numbers always get the display face treatment because they're the emotional payload of a gamified screen |

**Rules, not suggestions**:
- Line-height increases with line length (per the charte graphique's own typography guidance) — a one-word label gets tight leading, a two-line description gets 1.5×.
- Body text is never pure black on white or pure white on color — always the brand's near-black (`#0a1f16`-class) or near-white for softened contrast, matching the charte's dark-text-on-light-background rule.
- No text is ever set smaller than 12px. No text is ever ALL CAPS except short badge/eyebrow labels (e.g., "SOURCE DE VITAMINE C" style micro-labels), and even those are tracked out slightly for legibility, never just shrunk caps.

### 1.3 Color System

Applied under the charte graphique's 60/30/10 rule — but reinterpreted for a *functional product* rather than a packaging composition:

| Role | Color | Usage |
|---|---|---|
| **Primary (≈60%)** | Vert Pin `#076640` | Backgrounds of trust/brand moments (hero card, top bar on colored screens), primary buttons, active nav state, links |
| **Surface** | White `#ffffff` / near-white `#fafaf8` | The dominant canvas — screens are white-first so product photography and the primary color read as intentional accents, not noise |
| **Secondary (≈30%)** | Jaune `#ffd735`, Bleu ciel `#6fd6e5` | Streak badges, informational callouts, secondary button fills — never for critical actions |
| **Accent (≈10%)** | Rose Framboise `#d1266f`, Vert Clair `#b7ca39`, Violet Foncé `#431c76` | The "play" layer exclusively: Game tab, spin button, reward tiers, confetti — accent color is the visual signal that says "this is the fun part," which is why it's rationed everywhere else |
| **Destructive** | Rouge `#c90010` | Errors, sign-out, destructive confirmations only — never used for "exciting" moments even though it's a primary brand color on packaging, because in-product red must mean one thing consistently |
| **Neutral text** | `#0a1f16` (near-black, green-tinted) on light; `#f4f7f5` (near-white) on dark | Body copy |
| **Muted** | `#eef3f0`-class greys with a faint green tint | Card backgrounds, disabled states, skeleton loaders — never true grey, always tinted toward the brand's green undertone so the whole product feels like one family even in its quietest moments |

**Hard rule carried from the charte graphique**: color combinations flagged as low-contrast (e.g., yellow-on-white text, sky-blue-on-white body copy) are permitted only on decorative/secondary elements, **never** on a button label, a price, a CTA, or an error message. Every interactive/critical text element passes WCAG AA at minimum.

### 1.4 Buttons

Five button roles, each with one job:

| Variant | Fill | Used for | Example |
|---|---|---|---|
| **Primary** | Solid Vert Pin, white label, full pill radius | The one correct next action on a screen | "Recevoir le code," "Continuer" |
| **Accent** | Solid Rose Framboise, white label | Play/reward actions specifically | "Lancer la roue" |
| **Secondary** | Solid Jaune, near-black label | Lower-stakes affirmative actions | rarely used — reserved for moments needing warmth without urgency |
| **Outline** | Transparent fill, 2px Vert Pin border, Vert Pin label | Secondary action alongside a primary one | "Changer de numéro" |
| **Ghost / Text** | No fill, no border, colored label only | Tertiary, low-commitment actions | "Retour," tab switches |
| **Destructive** | Ghost by default, red label; solid red only inside a confirmation | Sign-out, delete | "Se déconnecter" |

**States, all animated, never instant**:
- **Default** → **Hover** (desktop only): 2% scale-up, subtle brightness lift, 150ms ease-out.
- **Pressed**: 4% scale-down (a "push," not a color flash) — the tactile cue that replaces haptic feedback on the web.
- **Loading**: label replaced by a brand-colored spinner or the label itself changes to a present-tense verb ("Envoi...", "Validation...") — the button never just freezes; it must visibly be *doing something*.
- **Disabled**: 50% opacity, no shadow, pointer-events removed — but never hidden. A disabled primary button stays visible so the user understands what's blocking them (e.g., a name field not yet filled), rather than the button vanishing and confusing them about what to do next.
- **Success flash** (rare, used post-submit before a screen transition): a 200ms color pulse toward the success green before the transition fires, so a fast round-trip doesn't feel like nothing happened.

**Sizing**: default 48px height (comfortable one-thumb target), small 40px (inline/table actions), large 56px (hero CTAs like "Lancer la roue"). Full-width on mobile forms; intrinsic-width + centered for standalone actions.

### 1.5 Iconography

Lucide icon set, per `TECH_STACK.md`, used at a consistent 20–24px in-context (16px only inside dense table rows). Icons are never decorative filler — every icon either replaces a label the user has already learned (home, scan, game, trophy, gift in the tab bar) or adds a specific, non-redundant cue (a flame for streak, a shield for admin). Brand-specific badges (100% Naturel leaf, Zéro Pesticide) use the real traced artwork from `assets/icons/`, never a generic Lucide substitute, because those are brand marks, not UI icons.

### 1.6 Motion System

Motion has three jobs in this product: **orient** (where did I come from, where am I going), **explain** (this button caused that change), and **reward** (this moment deserves a beat of delight). Nothing animates "because animation is a rule" — `PROJECT_RULES.md` #6 ("everything animated") is satisfied by making sure *every state change has a considered transition*, not by adding motion for its own sake.

| Motion type | Duration | Easing | Where |
|---|---|---|---|
| Page entrance | 350ms | `[0.22, 1, 0.36, 1]` (soft ease-out, slight overshoot-free settle) | Every route change — content rises 12px and fades in, never slides in from off-screen (that reads as "navigating," which on a bottom-tab app should feel instant, not like a stack push) |
| Micro-interaction (button press, tap) | 100–150ms | Spring, high stiffness | Every tappable element |
| Card/list stagger | 20–80ms delay per item, capped at ~400ms total | Ease-out | Leaderboard rows, KPI cards, badge strip — items arrive in reading order, never all at once (which reads as a flash, not a reveal) |
| Modal/Sheet entrance | 300–350ms | Spring, medium stiffness/damping | Dialogs pop from center-scale; bottom sheets slide up from the tab bar's edge, never from off-screen bottom past the viewport |
| Reward reveal | 400–600ms build, then a confetti burst | Spring for the icon "pop," ease-in fall for confetti | The single most important animated moment in the product — see §3, Screen L/M |
| Chart draw-in | 800–1100ms | Ease-in-out | Trend line path draws left-to-right once on first view, not on every re-render |
| Loading shimmer | 2s loop | Linear | Skeleton placeholders only — never a spinner-only blank screen for content that has a known shape |
| Wheel spin | ~3.6s | Custom deceleration curve (fast start, long soft stop) | Must feel like a *physical* wheel, not a linear CSS rotation — see Screen L |

**Reduced motion**: every animation above degrades to a simple opacity cross-fade (150ms) when the user's system preference requests reduced motion — this is a requirement, not an edge case, given the product's older/lower-end Android install base in the target market.

### 1.7 Elevation & Surface

Two elevation levels only, to avoid the "everything has a shadow" trap:
- **Level 0** (flat): page background, inline content.
- **Level 1** (card): 1px brand-tinted border + a very soft green-tinted shadow (`shadow-premium`) — used for cards, the bottom sheet, and dialogs. Never a hard black drop-shadow; shadows are tinted toward the brand primary so elevation reads as "lifted within this world," not generically web-app-grey.
- **Level 2** (floating action): the elevated center "Jouer" tab button and the reward-reveal icon circle get a stronger version of the same tinted shadow (`shadow-premium-lg`) — reserved for the one or two elements per screen that should visually float above everything else.

### 1.8 States Doctrine (applies to every screen below)

Every screen in §3 is specified against this same four-state checklist, because a screen that only exists in its "happy path, populated" form is an unfinished screen:

1. **Empty** — no data yet exists (new user, nothing scanned, no games played, no scan feed activity). Never a blank area — always an illustration/icon + one sentence explaining *why* it's empty + (where relevant) the one action that fixes it.
2. **Loading** — data is in flight. Skeleton placeholders matching the eventual content's shape (not spinners) for anything list/card-based; a small inline spinner only for button-level actions (submit, spin).
3. **Success** — the happy path, populated and, where relevant, freshly updated (a just-earned badge, a just-completed scan) gets a brief celebratory treatment distinct from steady-state viewing.
4. **Error** — something failed (network, permission denial, validation). Always human-worded in French, always offers a specific next step (retry, switch input method, contact), never a raw technical message.

---

## 2. Navigation Architecture

### 2.1 Information Architecture

```
Login (unauthenticated)
  └─ OTP verification
       └─ Onboarding (first login only, cannot be skipped or revisited)
            └─ Home  ─────────────────────────────┐
                 ├─ Scanner (Camera / Code)         │
                 │    ├─ Scan Result                │
                 │    └─ Store Request               │
                 ├─ Game (Spin the Wheel)             │
                 │    └─ Reward Reveal                 │
                 ├─ Leaderboard (city filter)           │
                 ├─ Rewards (Catalogue / Historique)     │
                 └─ Profile ──────────────────────────────┘
                      └─ Admin Dashboard (admin sessions only)
                           ├─ Vue d'ensemble
                           ├─ Villes
                           ├─ Influence
                           └─ Activité
```

### 2.2 Mobile Navigation (primary experience)

A **5-item bottom tab bar**, fixed, safe-area-aware, present on every authenticated consumer screen:

```
┌─────────────────────────────────────────┐
│                                           │
│              [ screen content ]          │
│                                           │
├───────┬───────┬───────┬───────┬─────────┤
│ Accueil│Scanner│ ⬤Jouer │Classement│Récomp.│
│  🏠    │  ▭    │  ✦    │   🏆    │   🎁   │
└───────┴───────┴───────┴───────┴─────────┘
```

- **Four flat items** (Accueil, Scanner, Classement, Récompenses): 20px icon + 10px label, active state = filled icon + Vert Pin color + slightly heavier label weight; inactive = outline icon + muted grey-green.
- **One elevated center item** (Jouer): a 56px circular button breaking the top edge of the bar by ~24px, solid Vert Pin (Rose Framboise when active/mid-game), white icon, no label crowding beneath it beyond a small caption — this is deliberately the visual center of gravity of the entire nav, because the spin game is the product's core loop and should never be mistaken for a peer of "Leaderboard."
- Tab bar background: translucent white with backdrop blur, 1px top border in muted brand tint — content can be seen subtly scrolling beneath it, reinforcing it as a floating control layer rather than a hard page break.
- **Profile is not a tab** — it's reached via the avatar in the top bar, deliberately, to keep the 5-slot bottom bar focused on the core loop rather than diluting it with account management.

### 2.3 Top Bar (all authenticated screens)

```
┌─────────────────────────────────────────┐
│ [KYUFI logo]        🔥4j      (avatar)   │
└─────────────────────────────────────────┘
```
- Left: full logo lockup (black-box + wordmark), tapping returns to Home.
- Right: streak pill (flame icon + day count, only shown once streak ≥ 1) and the user's avatar (tap → Profile).
- On desktop (≥768px), the same bar gains an inline horizontal nav mirroring the 5 tab-bar destinations, and the bottom tab bar disappears entirely — one IA, two presentations, never two different navigation *models*.

### 2.4 Admin Navigation

A **separate, visually distinct shell** — no bottom tab bar, no game-first framing. Top bar shows the logo + an explicit "Admin" badge (shield icon) so there's zero ambiguity about which mode of the product is active, plus a single "Retour à l'application" text link back to the consumer experience. Within the dashboard, navigation is a **horizontal pill tab set** (Vue d'ensemble / Villes / Influence / Activité) sitting directly under the KPI row, not a sidebar — this is a single-purpose reporting tool, not a multi-section admin panel, and the IA should look like one.

### 2.5 Modals vs. Sheets — when each is used

- **Center dialog** (scale + fade, dims background): used for a *moment that interrupts*, always tied to a specific triggering action and requiring acknowledgment — the reward reveal is the canonical example. Always dismissible via an explicit button, never swipe-to-dismiss only (a reward moment shouldn't be accidentally lost).
- **Bottom sheet** (slides up from the tab bar edge): reserved for *choices*, not celebrations — not currently used on a primary screen in this spec but is the pattern for any future "pick an option" interaction (e.g., a future city-switcher or filter picker), so it's specified here for consistency rather than invented ad hoc later.

---

## 3. Screen-by-Screen Wireframes

Each screen below follows the same structure: **Purpose → Layout → Navigation → Typography → Color → Buttons → Animation → Empty/Loading/Success/Error → Mobile-first notes.**

---

### Screen A — Login (Phone Entry)

**Purpose**: the single gate into the product. Must feel instant, trustworthy, and un-intimidating — this is a consumer's very first impression of KYUFI as a *digital* product, distinct from the packaging they already trust.

**Layout** (centered, vertically balanced — no scroll on any phone size):
```
┌─────────────────────────────┐
│                               │
│                               │
│        [KYUFI full logo]     │  ← 64px tall, centered
│                               │
│         Bienvenue             │  ← IvyPresto SemiBold 28
│  Scannez, jouez, gagnez —      │  ← Raleway 15, muted, 2 lines max
│  connectez-vous avec votre    │
│  numéro.                      │
│                               │
│  ┌─────────────────────────┐ │
│  │ 📞  0555 12 34 56        │ │  ← Input, 48px, icon-left
│  └─────────────────────────┘ │
│                               │
│  ┌─────────────────────────┐ │
│  │   Recevoir le code   →   │ │  ← Primary button, full width
│  └─────────────────────────┘ │
│                               │
└─────────────────────────────┘
```

**Navigation**: none — this is the app's root/unauthenticated state; no tab bar, no back action.

**Typography**: IvyPresto SemiBold 28 for "Bienvenue" (the only display-face moment on the screen); everything else Raleway.

**Color**: white canvas, Vert Pin logo + primary button; no accent color anywhere on this screen — first impression stays calm and trustworthy before the "play" energy is introduced later.

**Buttons**: one primary CTA only. No secondary/tertiary options visible by default (a "démo admin" link exists for internal QA purposes but is visually de-emphasized to a small muted text link below the fold of the primary flow, never competing with it).

**Animation**: logo does a slow, continuous, barely-perceptible breathing scale (1 → 1.03 → 1, ~2s loop) — the only screen in the product with an idle/ambient animation, because it's the one moment where the user might sit and wait/read before acting. Form entrance: fades and rises 12px on load, 350ms.

**Empty state**: N/A (form always has its default empty inputs — this *is* the empty state, and it's the primary state of this screen, not an edge case).

**Loading state**: on submit, the button label swaps to "Envoi..." with an inline spinner replacing the arrow icon; the input becomes read-only (opacity 70%) so it's clear input is locked during the request.

**Success state**: transitions directly to Screen B (OTP) — no separate confirmation screen, the transition itself (slide the form content out left, new content in from right, 250ms) *is* the success feedback.

**Error state**: invalid phone format → the input gets a 2px red border, a red caption appears directly beneath it ("Entrez un numéro algérien valide (ex : 0555 12 34 56)."), and the input does a single 3px horizontal shake (150ms) — the one screen where a "shake" micro-animation is appropriate, because the failure is instantaneous and local to one field.

**Mobile-first notes**: input uses `inputMode="numeric"` for the correct mobile keyboard; autofocus on load so the keyboard is already up when the screen appears (near-zero perceived friction to start typing).

---

### Screen B — OTP Verification

**Purpose**: confirm phone ownership with minimal cognitive load — this screen exists for as short a time as possible.

**Layout**:
```
┌─────────────────────────────┐
│  ←  (back to phone entry)     │
│                               │
│        [KYUFI full logo]     │
│         Bienvenue             │
│                               │
│   Code envoyé au              │
│   0555 12 34 56               │  ← bold inline, confirms correct number
│                               │
│      ┌───┐┌───┐┌───┐┌───┐    │
│      │ • ││ • ││   ││   │    │  ← 4-digit code, large centered digits
│      └───┘└───┘└───┘└───┘    │
│                               │
│  ┌─────────────────────────┐ │
│  │       Confirmer          │ │
│  └─────────────────────────┘ │
│                               │
│      Changer de numéro        │  ← ghost text link
└─────────────────────────────┘
```

**Navigation**: explicit back control (top-left arrow) returns to Screen A without losing the entered phone number.

**Typography**: the 4-digit code field uses a large (24px), heavily letter-spaced numeric style — the single most visually prominent element on the screen, because it's the only thing the user needs to look at.

**Color**: identical calm palette to Screen A — this is still part of the same trust-building moment, not yet the "fun" app.

**Buttons**: Primary "Confirmer," ghost "Changer de numéro" underneath as the only secondary action (never a prominent "resend code" competing visually — resend is available but styled as a quiet text link, appearing only after a short countdown to avoid encouraging premature retries).

**Animation**: entrance slides in from the right (continuing the "forward" motion from Screen A, reinforcing this is step 2 of a sequence, not a new destination).

**Loading**: button → "Vérification..." with spinner, code inputs lock.

**Success**: immediate route to Home (returning user) or Onboarding (first-time) — again, the transition *is* the confirmation; no redundant "Success!" toast on top of a screen change.

**Error**: wrong/incomplete code → same shake + red caption pattern as Screen A, code field clears automatically after the shake so the user isn't stuck editing a known-wrong value digit by digit.

**Mobile-first**: numeric keyboard, `maxLength=4`, large tap-friendly single input (not four separate boxes technically, to avoid iOS/Android SMS-autofill quirks with segmented OTP inputs) but *visually* rendered with letter-spacing to read as four slots.

---

### Screens C–F — Onboarding (4 steps: Name → City → Age → Flavor)

**Purpose**: collect the minimum viable profile to personalize the rest of the app, framed as a fast, friendly conversation — never a "form." Cannot be skipped (this is the one enforced sequence in the product) but must never feel like a compliance gate.

**Shared layout skeleton**:
```
┌─────────────────────────────┐
│  ←    ▓▓▓▓░░░░░░░░░░░░░░     │  ← back arrow (steps 2+) + progress bar
│                               │
│   [Question, IvyPresto 24]    │
│   [One-line context, muted]   │
│                               │
│   [step-specific input area]  │
│                               │
│                               │
│  ┌─────────────────────────┐ │
│  │   Continuer          →   │ │  ← disabled until valid, primary
│  └─────────────────────────┘ │
└─────────────────────────────┘
```

**Step-specific input areas**:
- **C — Name**: single text input, autofocus, "Votre prénom apparaîtra sur le classement" as the context line (explains *why* we're asking, always).
- **D — City**: a 2-column grid of tappable option cards (all 12 tracked cities), each a rounded rectangle with the city name — selected state = Vert Pin border + tinted fill + a subtle check. Priority-1 cities (Alger, Oran, Sétif, Djelfa, Constantine) are not visually distinguished from others here (that distinction belongs to the admin dashboard, not the consumer), keeping this screen egalitarian and simple.
- **E — Age**: a 3-column grid of 5 range options (18-24 → 55+), same option-card pattern, denser grid since labels are short.
- **F — Flavor**: a 2-column grid of the 6 flavors, each option card topped with a small color swatch matching that flavor's brand color (from `lib/constants/brand.ts`) — this is the one onboarding step that gets a flash of the brand's "kitsch" energy through color, appropriately, since it's literally about product preference.

**Navigation**: progress bar (animated fill, Vert Pin → Vert Clair gradient) shows position in the 4-step sequence; back arrow present from step 2 onward, absent on step 1 (no way back to OTP once verified).

**Typography**: question headline in IvyPresto SemiBold 24, one-line supporting context in Raleway 14 muted — every step, no exceptions, so the rhythm becomes predictable and calming across 4 screens.

**Color**: white canvas throughout; selection state uses Vert Pin at low opacity fill, never a jarring full-color fill on a whole card (which would feel heavy repeated across 12 city options).

**Buttons**: single primary "Continuer," disabled (50% opacity, inert) until the step's minimum input is satisfied — this is the clearest, gentlest form of validation: the user is never shown an error, they simply can't proceed until they've answered, and the button's presence (even disabled) tells them exactly what's expected.

**Animation**: each step's content cross-fades and slides horizontally (24px) on step change — forward navigation slides content in from the right, back navigation from the left, reinforcing spatial continuity across the 4-step sequence. Option-card selection gives a satisfying 4% scale pulse on tap.

**Empty state**: N/A — every step's "empty" state (nothing selected yet) is simply the disabled Continuer button; no separate treatment needed.

**Loading**: N/A on steps 1–3 (instant local state). Step 4's "Continuer" (final step) shows a brief loading pulse while the profile is created server-side before routing to Home.

**Success**: final step's completion triggers the transition directly into Home — deliberately no "Welcome!" interstitial, because Home itself, personalized with the name/city/flavor just collected, *is* the reward for finishing onboarding.

**Error**: only reachable via a failed profile-creation network call on the final step — handled as an inline toast ("Un problème est survenu, réessayez") with the button reverting to its enabled state, never losing the user's already-entered answers.

**Mobile-first**: option-card grids sized so every target is ≥44px tall even at 3 columns (age step); progress bar and back arrow sit within the safe top inset.

---

### Screen G — Home

**Purpose**: the daily return destination. Must answer three questions at a glance: *where do I stand, what should I do right now, what's new.*

**Layout**:
```
┌─────────────────────────────┐
│ [logo]          🔥4j  (Am)   │  ← top bar
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ Bonjour, Amel 👋          │ │  ← hero card, Vert Pin gradient
│ │ 100% naturel, prêt en    │ │
│ │ 20 secondes.              │ │
│ │                           │ │
│ │  640        12      🔥4j │ │  ← points · scans · streak, white text
│ │  Points     Scans          │ │
│ └─────────────────────────┘ │
│                               │
│ ┌───────────┐ ┌────────────┐ │
│ │ ▭ Scanner │ │ ✦ Jouer    │ │  ← 2 quick-action cards, pine/raspberry
│ │  un produit│ │ Tentez     │ │
│ │  Gagnez pts│ │ votre      │ │
│ └───────────┘ └────────────┘ │
│                               │
│ Produit du moment    Voir tout│
│ ┌─────────────────────────┐ │
│ │ [img] Thé Vert à la      │ │
│ │       Menthe              │ │
│ │       Prêt en 20s          │ │
│ └─────────────────────────┘ │
│                               │
│ Vos badges          Classement│
│ ○──○──○  (scroll →)          │
│                               │
│ ┌─────────────────────────┐ │
│ │ 🏆 KYUFI pas en rayon ?   │ │
│ │    [Demander]              │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
        [bottom tab bar]
```

**Navigation**: bottom tab bar (Accueil active); top bar avatar → Profile; "Voir tout" and "Classement" text links are quiet, secondary navigation cues, never competing visually with the two primary quick-action cards.

**Typography**: hero greeting in IvyPresto SemiBold 28 on the gradient card (white text); stat numbers (640 / 12 / streak) get the same display treatment at 22px — these are the numbers the whole product is designed to make go up, so they earn the premium typographic treatment even in a compact space.

**Color**: this is the one screen where the full 60/30/10 system plays out in one glance — the hero card is solid Vert Pin (primary/60%), the flagship product card and badge strip sit on white/muted surfaces, the two quick-action cards use Vert Pin (Scanner) and Rose Framboise (Jouer) side by side — deliberately teaching the user, through color alone, that these are the app's two core actions and that raspberry means "play."

**Buttons**: the two quick-action cards *are* buttons (full-card tap targets, not a button-within-a-card) — large, thumb-friendly, icon-topped. The store-request card's "Demander" is a small outline button, intentionally lower-emphasis than the two hero actions since it's a secondary, occasional need.

**Animation**: hero card content and stats fade/rise on load; the two quick-action cards get a subtle staggered entrance (80ms apart); badge strip items stagger in as the user scrolls them into view; store-request card has a gentle idle presence (no animation) so it doesn't compete for attention with the primary actions above it.

**Empty state** (brand-new user, zero activity): hero stats show "0 · 0 · —" without looking broken (a streak of 0 simply omits the flame pill entirely, per the top-bar rule); badge strip shows a single placeholder card: "Vos premiers badges apparaîtront ici" with a soft outline icon, rather than an empty scrollable void; flagship product card and quick actions are unaffected (they're always populated — the invitation to act is the whole point of an empty Home).

**Loading state**: hero stats render as three pill-shaped skeleton shimmers in place of the numbers while the profile loads; the rest of the layout (quick actions, product card) renders immediately since it's static/reference content, not user data — the user should never wait to see *something* actionable.

**Success state**: any screen action that changes a Home stat (a scan, a spin) causes that specific number to do a brief scale-pulse + color-flash when the user next lands on Home, so returning here after playing feels like *confirmation*, not just a static readout.

**Error state**: if the profile fails to load, the hero card shows a neutral fallback ("Bonjour 👋" without a name) plus a small inline retry affordance in place of the stats row — the rest of the screen (product card, quick actions) remains fully usable, because a profile-fetch failure should never block the user from scanning or playing.

**Mobile-first**: badge strip is a horizontal-scroll row (no wrap, no pagination dots needed at this density) — the single mobile-native pattern for "more items than fit," rather than a grid that would push the store-request card below the fold.

---

### Screen H — Scanner: Camera Tab

**Purpose**: the core business-value screen. Must feel fast, trustworthy, and forgiving of imperfect real-world conditions (bad lighting, shaky hands, no camera permission).

**Layout**:
```
┌─────────────────────────────┐
│ [logo]                (Am)   │
├─────────────────────────────┤
│    Scanner un produit         │
│  Gagnez des points à chaque   │
│  scan KYUFI.                  │
│                               │
│   ⟨ Caméra ⟩   Code           │  ← tab pills, Caméra active
│                               │
│ ┌─────────────────────────┐ │
│ │ ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐   │ │
│ │ │                     │   │ │  ← live camera feed
│ │ │   [viewfinder        │   │ │     corner brackets
│ │ │    corners]           │   │ │     scanning line animates
│ │ │                     │   │ │
│ │ └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘   │ │
│ │                           │ │
│ │          ⬤                │ │  ← capture button
│ └─────────────────────────┘ │
└─────────────────────────────┘
        [bottom tab bar]
```

**Navigation**: reached from Home's "Scanner un produit" card or the tab bar's Scanner icon; the Caméra/Code tabs are peers, switchable at will, state preserved if the user bounces between them mid-attempt.

**Typography**: screen title IvyPresto SemiBold 22; everything overlaying the camera feed (none, by design) — the camera view itself carries zero text clutter, keeping the viewfinder metaphor clean and camera-app-familiar.

**Color**: the camera feed is full-bleed black/live-video within a rounded-corner frame; viewfinder corner brackets and the scanning line use Vert Clair (the one moment a lighter accent green is used for a functional, non-decorative purpose — it needs to read against any real-world background). Capture button: white ring on translucent white fill, camera-app convention, not a brand-color button (a brand-green capture button would be less immediately recognizable as "the shutter").

**Buttons**: exactly one action available — capture. No secondary controls (flash toggle, zoom) in v1, deliberately, to keep the screen as simple as pointing and tapping once.

**Animation**: the scanning-line sweeps top-to-bottom continuously while idle (2.2s loop, easeInOut) — signals "I'm ready and looking," a calmer cue than a static frame. On capture, the line accelerates and the whole viewfinder briefly dims 15% (200ms) as a "shutter" cue before the loading state takes over.

**Empty state**: N/A — the live camera feed is always "populated" the instant permission is granted; there is no empty variant of this screen.

**Loading state**: after capture, the viewfinder is replaced by a centered analysis indicator (a soft pulsing ring, not a generic spinner, echoing the wheel/reward visual language) with the caption "Analyse en cours…" beneath the frame — this typically resolves in under 2 seconds, so the loading state is deliberately calm rather than urgent.

**Success state**: transitions to Screen J (Scan Result) with a forward-motion push transition — the camera view doesn't linger once recognition succeeds.

**Error state (recognition failure)**: an inline toast surfaces above the tab bar — "Reconnaissance impossible. Essayez un meilleur éclairage, ou utilisez le code produit." — the viewfinder resets to idle scanning state immediately, encouraging another attempt or a tap over to the Code tab, never a dead end.

**Error state (no camera permission)**: the entire camera area is replaced by a calm, centered fallback: a camera-off icon, "Caméra indisponible," and explanatory copy directing the user to either fix browser permissions or switch to the Code tab — this is treated as an expected, first-class state (not a crash), because camera permission denial is common and must never look like the app is broken.

**Mobile-first**: `environment`-facing camera requested by default (back camera, matching how you'd naturally hold a phone up to a box); viewfinder aspect ratio (3:4) matches typical packaging proportions so the framing guidance is genuinely useful, not arbitrary.

---

### Screen I — Scanner: Code Tab

**Purpose**: the accessible, always-works fallback — must feel like a first-class option, not a last resort, since low-end devices or denied camera permission make this the *primary* path for a meaningful slice of users.

**Layout**:
```
│   Caméra   ⟨ Code ⟩            │  ← Code tab active
│                                 │
│ ┌───────────────────────────┐ │
│ │ Saisissez le code imprimé  │ │
│ │ sous le stick ou l'étui.   │ │
│ │                             │ │
│ │ ┌─────────────────────────┐│ │
│ │ │ Ex: VERT-MENTHE-10      ││ │  ← centered, uppercase tracking
│ │ └─────────────────────────┘│ │
│ │                             │ │
│ │ ┌─────────────────────────┐│ │
│ │ │    Valider le code       ││ │  ← primary, disabled until non-empty
│ │ └─────────────────────────┘│ │
│ └───────────────────────────┘ │
```

**Typography/Color/Buttons**: same system as every other form on the product — card-contained (Level 1 surface), centered uppercase-tracked input echoing a product code's real-world appearance, single primary button.

**Animation**: tab switch cross-fades content (200ms) rather than sliding, since Caméra/Code are parallel equals, not a sequence.

**Loading**: button → "Validation..." with spinner, matching every other form submission in the product for consistency.

**Success/Error**: identical downstream behavior to the Camera tab — same Screen J result, same error toast pattern for an unrecognized code, reinforcing that both entry methods are equally valid paths to the same reward.

**Mobile-first**: numeric+text keyboard, input auto-uppercases as typed so what the user sees always matches the printed code's casing.

---

### Screen J — Scan Result (Success)

**Purpose**: the payoff moment for the product's core action — must feel disproportionately satisfying relative to how small the action (one tap) actually was.

**Layout**:
```
┌─────────────────────────────┐
│                               │
│           ✓ (pop-in)          │  ← large check, Vert Pin circle
│                               │
│      Produit reconnu !        │  ← IvyPresto SemiBold 20
│      Thé Vert à la Menthe     │
│                               │
│        [product image]        │  ← real packshot, ~160px tall
│                               │
│   ⭐ +15 points   Premier scan │  ← badge pills
│                               │
│  ┌─────────────────────────┐ │
│  │       Continuer           │ │
│  └─────────────────────────┘ │
└─────────────────────────────┘
```

**Typography**: "Produit reconnu !" in IvyPresto SemiBold — a genuine headline moment, not just a status label.

**Color**: the checkmark circle is solid Vert Pin (this is a *trust* success — "we correctly identified your real product" — so it earns the primary brand color, not the accent/play color, which is reserved for game moments).

**Buttons**: single "Continuer," returns to the Scanner's idle state ready for the next scan.

**Animation**: the checkmark springs in (scale 0 → 1, spring stiffness ~260) after a 100ms delay from the card's own fade-in — a deliberate two-beat entrance (card arrives, then the check "confirms") rather than everything appearing simultaneously. Badge pills (points, "Premier scan") fade in last, sequentially, as the "reasons to feel good" trailing the main confirmation.

**Empty/Loading**: covered by Screen H/I's loading state — this screen only exists once data is present, by definition.

**Success state**: this screen *is* the success state (see above) — for a first-ever scan specifically, the points badge uses a slightly larger/bolder treatment and the "Premier scan" pill gets the accent raspberry color instead of the standard success green, visually marking it as a milestone distinct from routine repeat scans.

**Error state**: N/A on this screen — any failure is caught upstream on Screen H/I and never reaches this success-only view.

**Mobile-first**: single-column, generous vertical spacing, product image sized to be recognizable at a glance without requiring zoom — reassures the user their specific product (not a generic placeholder) was actually understood.

---

### Screen K — Store Request

**Purpose**: convert "I can't find this here" frustration into a tracked, positive action in under 10 seconds — directly serves the business's store-demand goal, so friction here has outsized cost.

**Layout**:
```
┌─────────────────────────────┐
│ 🏬  Demander KYUFI en        │
│     magasin                   │
│     Indiquez le nom du        │
│     commerce.                  │
│                                 │
│ ┌───────────────────────────┐ │
│ │ 📍 Nom du magasin ou de    │ │
│ │    l'épicerie              │ │
│ └───────────────────────────┘ │
│                                 │
│ ┌───────────────────────────┐ │
│ │   ✉ Envoyer la demande     │ │
│ └───────────────────────────┘ │
└─────────────────────────────┘
```

**Navigation**: reached via Home's store-demand nudge card or a deep link (`?intent=store-request`) — visually replaces the Scanner tab/camera content entirely rather than opening as a separate modal, since it's a full, deliberate task, not a quick interruption.

**Buttons**: single primary action, disabled until the store name is non-empty.

**Animation**: standard card entrance; on submit, the form content cross-fades into the success state in place (no page navigation) — keeps the interaction feeling contained and quick.

**Success state**:
```
│           🏬                   │
│    Demande envoyée !            │
│  Merci ! KYUFI sera bientôt     │
│  disponible chez [nom saisi].   │
│  ┌───────────────────────────┐ │
│  │         Retour             │ │
│  └───────────────────────────┘ │
```
The user's own submitted store name is echoed back verbatim in the confirmation — small but important: it proves the system actually captured *their specific* input, not a generic "thanks."

**Error state**: network failure on submit → inline toast, form content and entered text preserved exactly as typed, so the user never has to retype the store name.

**Mobile-first**: single input, single button, no scroll required on any device — this task should be completable in one glance.

---

### Screen L — Game: Spin the Wheel

**Purpose**: the product's signature moment. Must feel premium and fair (per the brand's "premium accessible" personality, not a cheap slot-machine feeling) while still being genuinely exciting.

**Layout**:
```
┌─────────────────────────────┐
│ [logo]                (Am)   │
├─────────────────────────────┤
│         Roue KYUFI            │  ← IvyPresto SemiBold 22
│  Tentez votre chance et       │
│  gagnez des points, des        │
│  réductions ou des produits.   │
│                                 │
│            ▼ (pointer)          │
│         ╭─────────╮             │
│       ╱   ╲ ╱   ╲   ╲           │  ← 7-segment wheel, brand-colored
│      │ +10 │ 1 st.│   │          │     wedges, white dividing lines,
│      │      ╳       │  │          │     white center hub "KYUFI"
│       ╲   ╱ ╲   ╱   ╱           │
│         ╰─────────╯             │
│                                 │
│  ┌───────────────────────────┐ │
│  │   ✦ Lancer la roue         │ │  ← accent (raspberry) button
│  └───────────────────────────┘ │
│                                 │
│   1 essai gratuit aujourd'hui   │
│                                 │
│  ┌───────────────────────────┐ │
│  │ ℹ Un essai gratuit par jour.│ │
│  │   Scannez pour en débloquer │ │
│  │   un supplémentaire.         │ │
│  └───────────────────────────┘ │
└─────────────────────────────┘
```

**Navigation**: reached via Home's "Jouer" card or the elevated center tab bar button — always returns to this same screen state (no sub-navigation within Game).

**Typography**: screen title IvyPresto; wheel segment labels are the one place small (11px) bold Raleway text appears *on top of* saturated color fills — deliberately kept short ("+10 points," "1 stick") so they stay legible against any wedge color without needing a text-shadow crutch.

**Color**: this is the screen where the accent palette (Rose Framboise, Vert Clair, Violet Foncé) gets to be the star, alongside primary Vert Pin and secondary Jaune/Bleu ciel across the 7 wedges — the one place in the product where nearly the full brand palette appears simultaneously, intentionally, because it's the "fun" screen and should look like it.

**Buttons**: "Lancer la roue" is the *only* accent-colored (raspberry) primary-sized button in the consumer app outside this screen and the reveal dialog — reserving that color exclusively for this action makes it instantly recognizable as "the exciting one" everywhere it appears (Home's quick-action card included).

**Animation** (the most choreographed sequence in the product):
1. Tap → button label changes to "Ça tourne..." (loading, spinner replaces sparkle icon), wheel begins spinning immediately at a light, uncommitted pace (doesn't wait for the server response to start feeling alive).
2. Server/mock resolves the outcome (near-instant to ~1s).
3. Wheel accelerates into its real spin: 6 full rotations minimum, landing precisely centered on the resolved segment, ~3.6s total, custom easing — fast, blurred start, long, satisfying, decelerating finish (never a linear or bouncy stop, which would look cheap).
4. On stop: the wheel does a tiny 1–2° settle "bounce" (a real wheel would), then a 150ms pause (anticipation beat) before the Reward Reveal dialog (Screen M) opens.

**Empty/Loading (wheel data)**: while the reward catalog itself is loading (rare, first paint only), the wheel renders as a full-circle skeleton shimmer at the same dimensions — never a blank space where the wheel will be, since its size is the visual anchor of the whole screen.

**Success state**: covered by Screen M (the reveal dialog is this screen's success state).

**Error state**: if the spin request fails outright (network), the wheel snaps back to idle, the button re-enables with its original label, and a toast explains the failure with a retry prompt — critically, the daily spin is **not consumed** on a failed request, communicated implicitly by the button simply being available again.

**Depleted state** (no spins remaining): button becomes disabled/outline styled, label changes to "Revenez demain," and the helper caption below updates to "Nouvel essai disponible demain" — framed positively (an invitation to return) rather than as a restriction, consistent with the retention-not-punishment intent behind the daily cap.

**Mobile-first**: wheel sized to ~85% of viewport width (never taller than it is wide, to avoid vertical scroll pushing the CTA off-screen on smaller phones) — the button and helper text must always be visible without scrolling on a 375px-tall-constrained viewport.

---

### Screen M — Reward Reveal (Dialog)

**Purpose**: the emotional peak of the entire product. Every pixel here exists to make a genuinely modest prize (often "+10 points") feel worth celebrating.

**Layout**:
```
        ╱ (dims background,           ╲
       │   confetti falls behind card)  │
┌─────────────────────────────┐
│                          ✕    │  ← close, top-right, quiet
│           ●                   │  ← 80px icon circle, tier color
│          gift/star/trophy      │
│                                 │
│      Félicitations !            │  ← IvyPresto SemiBold 24
│  Un stick KYUFI Vert Menthe     │
│  gratuit chez votre revendeur.  │
│                                 │
│  ┌───────────────────────────┐ │
│  │      1 stick offert         │ │  ← reward name, large bold
│  │                              │ │
│  │  Code : KYUFI-H6N9N5         │ │  ← outline badge, monospace-ish
│  └───────────────────────────┘ │
│                                 │
│  Présentez ce code chez un      │  ← fine print, only for
│  revendeur partenaire.           │     redeemable (non-points) rewards
│                                 │
│  ┌───────────────────────────┐ │
│  │         Super !             │ │
│  └───────────────────────────┘ │
└─────────────────────────────┘
```

**Typography**: "Félicitations !" is the single largest, boldest headline in the consumer product — this moment is allowed to be louder than anything else, precisely because it's rare (once daily) and earned.

**Color**: the icon circle's fill color is tier-driven (small = Bleu ciel/Vert Clair, medium = Vert Pin/Jaune, large = Rose Framboise, jackpot = Violet Foncé) — the user learns to read tier at a glance over repeated plays, purely through color, before even reading the label.

**Buttons**: single "Super !" (or "Compris" for a non-win outcome) — deliberately no secondary action (no "spin again," no "share") in v1, keeping the moment simple and not diluting the celebration with a next-step decision.

**Animation**: this is where §1.6's "reward reveal" motion spec lives in full — icon circle springs in (scale, ~260 stiffness) 100ms after the dialog itself scales up from center; confetti bursts immediately on dialog-open, particle count and spread scaled by tier (a "+10 points" win gets a light scatter of ~45 pieces, a jackpot gets ~90 with a fuller spread and slightly longer fall duration) — the celebration is proportional to the prize, which is what keeps small wins from feeling anticlimactic without inflating them dishonestly.

**Non-win state** ("Retentez votre chance demain"): same dialog structure, but the icon uses a neutral refresh-icon in a muted tone (never red — a "no win" is not an error), no confetti fires, and the headline reads "Pas de chance cette fois" — softer, still warm, no guilt-tripping copy, consistent with the brand's non-childish, non-exaggerated tone constraint.

**Error state**: N/A — this dialog only opens after a resolved (success or non-win) outcome; a failed spin never reaches this screen (see Screen L's error handling).

**Mobile-first**: dialog is a fixed-width card (92vw, max 400px) centered — never full-screen, so the sense of "a special moment surfacing over your game" is preserved rather than feeling like a full page navigation.

---

### Screen N — Leaderboard

**Purpose**: light social proof and competitive pull — must feel aspirational, never anxiety-inducing (no harsh "you're losing" framing).

**Layout**:
```
┌─────────────────────────────┐
│ [logo]                (Am)   │
├─────────────────────────────┤
│         Classement             │
│  Les plus grands fans de       │
│  KYUFI, cette semaine.          │
│                                 │
│  ⟨Toutes⟩ Alger Oran Sétif...  │  ← horizontal-scroll city pills
│                                 │
│      🥈           🥇            │  ← podium, #1 elevated & larger,
│    (avatar)      (avatar) 🥉    │     crown on #1, gold ring
│    Nassim T.    Ines D. Nour B. │
│    #2 9220pts   #1  #3 8359pts  │
│                                 │
│  ┌───────────────────────────┐ │
│  │ 4  (Sa) Sarah D.  Djelfa    │ │  ← ranked list rows
│  │         🏅 Légende   ▲1  8158│ │
│  ├───────────────────────────┤ │
│  │ 5  (Sa) Sarah M.  M'sila    │ │
│  │         🏅 Ambassadeur  7430│ │
│  └───────────────────────────┘ │
│         ⋮ (continues)          │
└─────────────────────────────┘
        [bottom tab bar]
```

**Navigation**: city filter pills default to "Toutes les villes" but pre-select the user's own onboarding city on repeat visits (personalization without an explicit setting) — horizontal scroll, no dropdown, keeping city-switching a one-tap action.

**Typography**: podium names in Raleway Semi Bold 13 (compact, avatar does the visual work); rank numbers in IvyPresto Bold, the only place ranking itself gets display-face treatment, reinforcing that *position* is the emotionally significant number here, more than the points total sitting beside it.

**Color**: #1's podium block and avatar ring use Jaune (gold-adjacent within the brand palette, avoiding an off-brand literal gold); rank-delta arrows use Vert Pin (up) and Rouge (down) — the one place red appears for something other than an error, but it's a muted, small-scale usage (a tiny arrow + number), not a headline, keeping it from feeling punitive.

**Buttons**: no buttons on this screen — it's a pure browsing/status experience; rows are tappable in a future phase (profile preview) but not in v1, kept honest here as "not yet interactive."

**Animation**: podium avatars spring in with a slight stagger (2nd, 1st, 3rd order — the eye naturally lands on 1st last, as the payoff); list rows stagger in top-to-bottom on load (capped delay so row 50 doesn't wait a full second); switching city filters cross-fades the entire list (200ms out, 200ms in) rather than an abrupt swap.

**Empty state** (a city filter with zero ranked players yet — realistic during early campaign weeks in lower-priority cities): podium area is replaced by a single centered message — a trophy outline icon, "Personne n'est encore classé à [Ville]," and a warm nudge ("Soyez le premier ! Scannez un produit pour commencer.") with a text link back to the Scanner — turns a sparse-data moment into an invitation rather than a dead end.

**Loading state**: podium renders as three skeleton circles at podium proportions; list rows render as 6–8 skeleton bars matching the real row height exactly, so there's no layout shift when real data arrives.

**Success state**: N/A as a distinct state (browsing content, not an action) — the "success" feedback for *earning* a better rank lives on Home (§Screen G) and in the reward flow, not re-announced here.

**Error state**: failed fetch → the city-pill row and screen chrome remain, but the podium/list area shows a compact inline error card ("Impossible de charger le classement") with a "Réessayer" ghost button — never a full-screen error replacing the whole navigable UI.

**Mobile-first**: podium sized to fit above the fold on a 375×812 viewport alongside the city pills, so the most exciting content (top 3) is visible without any scrolling at all.

---

### Screen O — Rewards: Catalogue Tab

**Purpose**: sets expectations before a spin ("what could I win") and functions as a small aspirational showcase.

**Layout**:
```
┌─────────────────────────────┐
│        Récompenses            │
│  Ce que vous pouvez gagner,   │
│  et ce que vous avez déjà     │
│  gagné.                        │
│                                 │
│   ⟨Catalogue⟩  Historique       │
│                                 │
│ ┌───────────────────────────┐ │
│ │ ● +10 points        32%    │ │  ← tier-colored icon circle,
│ │   Un petit bonus...          │ │     label, description, odds badge
│ ├───────────────────────────┤ │
│ │ ● 1 stick offert    18%    │ │
│ │   Un stick KYUFI...          │ │
│ ├───────────────────────────┤ │
│ │ ● Pack découverte     2%   │ │
│ │   complet                    │ │
│ └───────────────────────────┘ │
└─────────────────────────────┘
```

**Typography/Color**: identical tier-color language to the wheel and reveal dialog (§Screens L/M) — this consistency is what makes the catalogue feel like a legible "menu" of the wheel rather than a disconnected list.

**Buttons**: none — pure reference content; the implicit CTA is "go spin," reachable via the tab bar, not duplicated here with a redundant button.

**Animation**: cards stagger in on load, same pattern as every list in the product; odds badges are static (no animation) — they're informational, not something to draw extra attention to.

**Empty/Loading/Error**: loading = skeleton cards matching real card height; empty is not applicable (the catalogue always has content by definition, maintained by the brand/ops team); error = inline retry card, same pattern as Leaderboard.

**Mobile-first**: single-column list (not a grid) — reward descriptions vary enough in length that a grid would create uneven, unpolished card heights.

---

### Screen P — Rewards: Historique Tab

**Purpose**: proof-of-value over time — "here's everything KYUFI has actually given you," reinforcing that the game has real, accumulating stakes.

**Layout**:
```
│   Catalogue   ⟨Historique⟩      │
│                                 │
│ ┌───────────────────────────┐ │
│ │ ● 1 stick offert            │ │
│ │   12 juil · +0 pts   [Récup.]│ │  ← status badge, right-aligned
│ ├───────────────────────────┤ │
│ │ ● +30 points                │ │
│ │   11 juil · +30 pts [Attente]│ │
│ └───────────────────────────┘ │
```

**Color**: status badge — "Récupéré" in muted success green, "En attente" in neutral secondary (Jaune-tinted), never red (an un-redeemed reward is not a failure state, just pending).

**Empty state** (no plays yet): centered clock/history icon, "Aucun gain pour l'instant. Tentez la roue !" with a direct link to Game — the single most important empty state in the product to get right, since it's a new user's likely first view of this tab before they've played at all, and it must funnel them toward the core loop rather than reading as "nothing here."

**Loading**: skeleton rows matching the catalogue tab's pattern for visual consistency between the two tabs.

**Success/Error**: same patterns as Catalogue tab — list rendering, no bespoke states beyond the empty case above.

**Mobile-first**: reverse-chronological, most recent first, so a user who just won something and immediately checks their history sees it at the very top without scrolling — that immediacy matters for trust ("did it actually save?").

---

### Screen Q — Profile

**Purpose**: quiet, functional account hub — deliberately the least "designed for excitement" screen in the product, because its job is calm utility, not engagement.

**Layout**:
```
┌─────────────────────────────┐
│  (Am)  Amel B.                 │
│        📍 Alger                │
│                                 │
│ ┌──────┬──────┬──────────────┐│
│ │ 640  │  12  │      9        ││  ← 3-column stat strip
│ │Points│Scans │    Spins       ││
│ └──────┴──────┴──────────────┘│
│                                 │
│ ┌───────────────────────────┐ │
│ │ ● Saveur préférée            │ │
│ │   Thé Vert à la Menthe       │ │
│ └───────────────────────────┘ │
│                                 │
│ ┌───────────────────────────┐ │
│ │ Votre code de parrainage    │ │
│ │ AMEL-2C9F              [⧉]  │ │  ← copy action, icon button
│ └───────────────────────────┘ │
│                                 │
│ [admin only:]                   │
│ ┌───────────────────────────┐ │
│ │ 🛡 Tableau de bord admin    │ │
│ └───────────────────────────┘ │
│                                 │
│      ⎋ Se déconnecter          │  ← destructive ghost, bottom
└─────────────────────────────┘
```

**Buttons**: copy-code is a small icon-only button with an immediate inline confirmation toast ("Code copié"); sign-out is styled deliberately quiet (ghost, red label only) — present but not inviting accidental taps, positioned at the natural bottom of the screen where a "way out" action belongs by convention.

**Animation**: standard page entrance only; the copy action gives a 150ms icon swap (copy → checkmark) as instant, low-key feedback rather than a full toast being the *only* signal.

**Empty/Loading**: full-card skeleton (avatar circle + stat strip shape) while the profile loads — this is the screen most likely to be visited immediately after login, so its loading state needs to look intentional, not broken.

**Error**: profile fetch failure shows the stat strip and flavor card as neutral dashes ("—") rather than blocking the whole screen — sign-out remains available regardless, since a user must always be able to leave even if their data won't load.

**Mobile-first**: single column, generous stacking — this screen has no reason to ever be dense, since it's visited infrequently and briefly.

---

### Screens R–U — Admin Dashboard (4 tabs)

**Purpose**: answer "is this campaign working" in under 30 seconds, for an internal stakeholder — the tone shifts deliberately from "consumer delight" to "confident, legible reporting tool." Still premium, still on-brand, but the accent/play palette and celebratory motion are retired here entirely — this is the one part of the product where restraint fully wins over energy, because the audience and task demand it.

**Shared layout skeleton**:
```
┌─────────────────────────────┐
│ [logo] 🛡Admin   Retour →app  │  ← distinct admin top bar
├─────────────────────────────┤
│    Tableau de bord             │
│  Essai, réachat, demande en    │
│  magasin, ROI influence —      │
│  les 30 derniers jours.         │
│                                 │
│ ┌────┬────┬────┬────┬────┬───┐│
│ │Scans│Essai│Réach│Nvx │Dem.│Spin││  ← 6 KPI cards, 2-col on
│ │ 4k  │2.5k │698  │1.9k│270 │3.5k││     mobile, 6-col on desktop
│ │+22% │+19% │+18% │+23%│+26%│+24%││     each with delta vs prior 30d
│ └────┴────┴────┴────┴────┴───┘│
│                                 │
│ ⟨Vue d'ens.⟩ Villes Influence Activité │
│                                 │
│ [tab-specific content below]    │
└─────────────────────────────┘
```

**Typography**: KPI values in IvyPresto Bold (large, 24–28px) — numbers are the entire point of this screen, so they get the same display-face weight as a consumer reward, just in a denser, more restrained composition. Deltas in small Raleway Semi Bold, color-coded (green up / red down), always framed as "vs période précédente" so the comparison basis is never ambiguous.

**Color**: white/muted-grey canvas throughout, Vert Pin used only for KPI icon accents and chart lines — no raspberry, no confetti, no gradient hero cards. This is intentional: an internal reporting tool that borrowed the consumer app's celebratory language would undermine its own credibility as a serious measurement instrument.

**Screen R — Vue d'ensemble tab**:
```
│ Tendance          60 derniers jours │
│ [Scans][Essais][Réachats][Nvx][Dem.]│  ← metric-switch pills
│ ┌───────────────────────────────┐  │
│ │     ╱╲    ╱╲╱╲___              │  │  ← animated line/area chart,
│ │  ╲╱    ╲╱                       │  │     gradient fill under line,
│ │ ────────────────────────────   │  │     dashed gridlines, hover
│ │ 184                        11816│  │     tooltip with exact value+date
│ └───────────────────────────────┘  │
```
Animation: line path draws left-to-right once (900ms ease-in-out) on first render of a given metric, not on every re-render; switching the metric pill cross-fades the chart data (300ms) with the axis re-scaling smoothly rather than jump-cutting.

**Screen S — Villes tab**:
```
│ Scans par ville                     │
│ Vert = priorité 1 (70% budget) ·     │
│ Jaune-vert = priorité 2              │
│ Oran      ████████████████  2.5k    │  ← horizontal bars, color-coded
│ Alger     ████████████████  2.5k    │     by budget priority tier
│ Djelfa    ██████████████    2.3k    │
│ Sétif     █████████████     2.2k    │
│ M'sila    ████                700   │
```
Bars animate their width from 0 on load/tab-switch (staggered ~50ms per row), directly visualizing the brief's own 70/30 budget-priority logic through color, so a stakeholder can eyeball "is spend concentration matching activity concentration" without reading a legend twice.

**Screen T — Influence tab**:
```
│ ROI par créateur                     │
│ Coût par essai vs revenu estimé      │
│ Créateur      Ville  Reach  Eng. Essais Coût  ROI │
│ @rania.well.  Alger  95.6k  4.9% 1048  78DA +387% │  ← ROI badge,
│ @sofiane_l.   Oran  208.1k  3.0% 2046  97DA +290% │     green/red
│ @dz_foodies   Oran   98.8k  7.2%  445 539DA  -29% │     coded
```
Table sorted by ROI descending by default (best performers surface first, matching the actual decision this table exists to support — where to reallocate budget); negative-ROI rows get a red ROI badge, immediately flagging underperformers without needing a separate "at risk" section.

**Screen U — Activité tab**:
```
│ Scans en direct                      │
│ Derniers événements de scan produit   │
│ ▭ Vert Citron scanné à Batna    +15  │  ← live feed, auto-refreshing
│    il y a 1 j                         │
│ ✦ Earl Grey scanné à Sétif      +15  │  ← sparkle icon = AI-vision scan
│    il y a 3 h                         │     scan icon = QR/manual
```
Auto-refreshes on an interval (no manual pull-to-refresh needed on desktop admin use); new items entering at the top get a brief highlight-fade (background flashes a very light green, fades over 1.5s) so a stakeholder watching this tab live can *see* new activity land, not just notice the list silently reordered.

**Navigation (all 4 tabs)**: horizontal pill tabs, identical interaction pattern to the consumer Leaderboard's city filter and Rewards' catalogue/history split — deliberate consistency of the "pill tab switch" pattern across the whole product so it never has to be relearned.

**Empty state (all tabs)**: pre-launch or a brand-new city/creator with zero data shows the same disciplined pattern as the consumer empty states — an icon, one sentence ("Aucune donnée pour cette période"), never a raw "0" table or blank chart axis with nothing plotted.

**Loading state (all tabs)**: KPI cards skeleton as 6 pill shimmers; chart area skeletons as a flat shimmering bar at the chart's exact height (no fake data ever rendered as a loading placeholder — that risks being mistaken for real numbers even briefly); table skeletons as 5–6 shimmering rows matching real row height.

**Error state (all tabs)**: a failed data fetch shows a centered inline error with a specific "Réessayer" action *within that tab's content area only* — the KPI row and tab navigation remain fully functional even if one tab's detail data fails, since these are independent queries, not one monolithic page load.

**Mobile-first note**: the admin dashboard is the one part of the product explicitly designed desktop-first-and-mobile-capable rather than mobile-first-and-desktop-enhanced (its primary user, per the PRD's persona §3.4, checks it from a work laptop) — but every layout still reflows cleanly to a single column on mobile (KPI cards 2-per-row instead of 6-across, table becomes horizontally scrollable within its card rather than truncating data) so an on-the-go stakeholder check is never actually broken, just not the primary design target.

---

### Screen V — Not Found (404)

**Purpose**: a rare, low-stakes recovery screen — should never feel like a dead end or reflect badly on the brand.

**Layout**:
```
┌─────────────────────────────┐
│                               │
│      [logo, 60% opacity]      │
│                               │
│            404                │  ← IvyPresto Bold, large
│   Cette page n'existe pas.    │
│                               │
│  ┌─────────────────────────┐ │
│  │  Retour à l'accueil       │ │
│  └─────────────────────────┘ │
└─────────────────────────────┘
```

**Color/Tone**: deliberately muted (logo at reduced opacity, no color drama) — communicates "quiet mistake," not "something is broken," keeping it distinct from the Error Boundary screen (W) which handles genuine failures.

**Animation**: simple fade/rise entrance, nothing celebratory or alarming.

**Mobile-first**: single centered column, one action, no ambiguity about what to do next.

---

### Screen W — Global Loading Screen

**Purpose**: the very first thing a user sees on cold app load, before any route has resolved — must reinforce brand identity in the smallest possible time window rather than showing a generic spinner.

**Layout**: full-bleed Vert Pin background, centered white wordmark logo with the ambient breathing animation from Screen A, three small white dots beneath it doing a gentle sequential bounce (staggered 150ms) — a bespoke, on-brand loading indicator rather than a system spinner, because this is the screen most likely to be seen by *every single user, every session*, and is worth the small investment to make it feel intentional.

**Duration/behavior**: designed to be on-screen for well under a second in normal conditions; if it persists beyond ~3 seconds (slow network), no additional messaging is added — the calm, branded holding pattern is sufficient and avoids introducing anxious "still loading..." copy for what should be a brief, expected wait.

---

### Screen X — Global Error Boundary

**Purpose**: the last line of defense against a genuinely broken state — must never show a raw stack trace or a cold, generic "Something went wrong," and must always leave the user a way out.

**Layout**:
```
┌─────────────────────────────┐
│                               │
│           ⚠ (red)             │
│                               │
│  Un imprévu s'est produit     │  ← IvyPresto SemiBold
│  Réessayez, ou revenez à       │
│  l'accueil. Rien n'a été       │
│  perdu de votre progression.   │  ← explicit reassurance line
│                                 │
│  ┌───────────────────────────┐ │
│  │    Retour à l'accueil       │ │
│  └───────────────────────────┘ │
└─────────────────────────────┘
```

**Tone**: the reassurance sentence ("rien n'a été perdu de votre progression") is deliberate and non-negotiable copy — a user hitting this screen is already having a bad moment; the single most important thing the copy can do is reduce anxiety about lost points/streak/progress, which is exactly the kind of loss-aversion concern a gamified product's users are primed to have.

**Color**: the only screen in the entire product where red is the dominant accent (the warning icon) rather than a small inline element — appropriate, because this genuinely is the one true "something is wrong" moment, and it should be visually unambiguous as such, distinct from every other softer error treatment described above.

**Mobile-first**: single action, single column, no secondary "report a bug" link cluttering the recovery path in v1 (logged automatically server-side instead, per the PRD's analytics wrapper — the user doesn't need to do anything but leave safely).

---

## 4. Cross-Screen Consistency Checklist

A final discipline pass — the "think like Apple" test applied across the whole spec, not just within each screen:

- **One accent-colored (raspberry) primary button exists per screen, maximum**, and only on Game/Reveal — if a future screen wants to add urgency, it should reach for emphasis (size, position) before reaching for the one color reserved for "play."
- **Every list has a stagger-in, every form has a disabled-until-valid primary button, every async action has a present-tense loading label** — these three patterns repeat verbatim across all 24 screens rather than being reinvented per-screen, which is what makes the product feel like one coherent system rather than a collection of independently designed pages.
- **No screen ever shows a raw blank white area** where content is missing, loading, or errored — every one of those three conditions has a considered, on-brand treatment, per §1.8.
- **French is the baseline language throughout this spec**, consistent with the working app, with the explicit understanding (per `PRD.md` §19) that the brief's language decision (Darja vs. French vs. Arabic standard) remains open — every copy string in this document should be treated as placeholder-for-final-language, not as a locked linguistic decision.
- **Nothing in this spec introduces a UI pattern not already grounded in `docs/Brand-Guidelines.pdf` or `TECH_STACK.md`** — no new fonts, no colors outside the charte graphique palette, no component library beyond what's already locked in.
