# KYUFI — 20s Challenge

This repo is the working base for producing on-brand creative for **KYUFI**, a natural instant tea brand (Orient Tea), for the Algeria digital campaign (Jul–Dec 2026).

## Web app brief

Goal:

Create a premium gamified web application for KYUFI Algeria.

Business goals:

- Increase product trials
- Increase repeat purchases
- Increase store demand
- Track influencer ROI
- Measure product scans
- Build customer database

Target:

- Women 25-55
- Tea consumers
- Young people 18-35
- Families

Brand:

- Premium accessible
- Natural
- Modern
- Traditional

Key Message:

100% natural tea ready in 20 seconds.

Main Product:

Green Mint Tea.

Priority Cities:

Algiers
Oran
Setif
Djelfa
Constantine

Features:

- Game
- Leaderboard
- Rewards
- Product Scan
- Dashboard
- Analytics

Everything here is derived from the four source documents in [`docs/`](docs/). **Those PDFs are the single source of truth** — nothing here should contradict them. If in doubt, re-check the source before inventing anything.

## Structure

```
docs/                   Source-of-truth PDFs (do not edit)
  Marketing-Brief.pdf        Algeria campaign brief: objectives, KPIs, targets, budget, creative axes
  Company-Presentation.pdf   Who KYUFI is: history, process, R&D, products, values
  Brand-Guidelines.pdf       Charte graphique: logo, colors, type, icons, brand universe
  Product-Catalogue.pdf      2026 retail catalogue: SKUs, packshots, product spec sheets

assets/
  logo/                 Official KYUFI logo — vector SVG + transparent PNGs (see below)
  products/             Verified real packshots (box-*.jpeg), stick photos (sticks-*.jpeg), and lifestyle photography — every file is a genuine image traced back to a specific PDF page, not a generic placeholder
  icons/                Brand badges (100% Naturel, Zéro Résidu de Pesticides)
  sounds/               (empty — no audio assets in source docs; to be produced)
  videos/               (empty — no video assets in source docs; to be produced)

prompts/
  MASTER_PROMPT.md       Condensed brand+campaign brief to steer any generation/creative work

README.md               This file
```

## Asset inventory (verified against the source PDFs)

Every file below was individually opened and visually confirmed against its source page — nothing is guessed or auto-labeled from filename/position alone. **Use these real assets instead of generating new product visuals.**

### `assets/logo/`
| File | Description |
|---|---|
| `kyufi-logo.svg` | True vector trace (black box + white wordmark + tagline bar, editable paths) — use for print or any case needing infinite scalability |
| `kyufi-logo-transparent.png` | Full lockup (black box, white "KYUFI" + "THÉ SOLUBLE NATUREL" bar), transparent background — use on light/white backgrounds |
| `kyufi-logo-white-only-transparent.png` | White wordmark + tagline only, no black box, transparent background — use on colored/photo backgrounds (e.g. Vert Pin) |

### `assets/products/` — packshots (`box-*.jpeg`)
| File | Product |
|---|---|
| `box-mint-vert-sucre.jpeg` / `box-mint-vert-sans-sucre.jpeg` | Thé Vert à la Menthe (flagship green mint) |
| `box-mint-noir-sucre.jpeg` / `box-mint-noir-sans-sucre.jpeg` | Thé Noir à la Menthe (black mint) |
| `box-lemon-sucre.jpeg` / `box-lemon-sans-sucre.jpeg` | Thé Vert au Citron |
| `box-earl-grey-sucre.jpeg` / `box-earl-grey-sans-sucre.jpeg` | Thé Earl Grey (bergamote) — printed as "Thé Soluble Earl Grey" / "Thé Noir à la Bergamote" depending on the pack |
| `box-traditional-vert-classique-sans-sucre.jpeg` | Thé Vert Soluble, no flavor added ("Classique"/"Intensité") |
| `box-traditional-noir-classique-sans-sucre.jpeg` | Thé Noir Soluble, no flavor added ("Classique"/"Intensité") |
| `box-kangourou-bt60-mint-sucre.jpeg` / `box-kangourou-bt60-mint-sans-sucre.jpeg` | Kangourou BT60 (60-stick bulk format, mint only) |

### `assets/products/` — stick & lifestyle photography
| File | Description |
|---|---|
| `sticks-lifestyle-held-in-hand.jpeg` | 4 individual stick sachets fanned out in hand (noir menthe, vert menthe/classique, earl grey) — best reference for what a loose stick looks like |
| `sticks-and-kangourou-lifestyle.jpeg` | Kangourou BT60 box + loose sticks laid out + poured tea powder |
| `lifestyle-teapot-pour-cover.jpeg` | Catalogue cover: hand pouring tea from a glass teapot into a KYUFI-branded glass |
| `lifestyle-ingredients-flavors.jpeg` | Hands holding raw ingredients (mint, tea leaves, bergamote, lemon) against a pop-color backdrop |
| `lifestyle-kangourou-bt60.jpeg`, `lifestyle-product-shot-1.jpeg`, `lifestyle-contact-page.jpeg`, `presentation-cover-photo.jpeg` | Additional lifestyle/mood photography from the catalogue and company presentation |
| `brand-moodboard-univers.png`, `brand-story-image-1/2.jpeg` | Brand mood/heritage imagery from the charte graphique |

### `assets/icons/`
100% Naturel and Zéro Résidu de Pesticides badges (French + English variants), transparent PNGs traced from the charte graphique.

## KYUFI in one paragraph

KYUFI is a Tunisian-born natural instant tea brand: tea, mint, lemon and other natural ingredients are turned into a soluble powder stick, giving an authentic-tasting cup of tea in **20 seconds**, hot or cold, with no pesticide residue and no artificial flavoring. It draws on Berber/North African tea heritage and reinterprets it through a bold, colorful, kitsch-meets-modern visual language. In Algeria the product is now manufactured locally; the flagship reference is **Thé Vert Menthe**.

## Brand identity essentials (see `docs/Brand-Guidelines.pdf` for full detail)

**Logo**: "Kyufi" in a custom display serif inside a bordered black box, + Helvetica-set baseline tagline. Two tagline lockups appear in the source PDFs: **"THÉ SOLUBLE NATUREL"** (primary, French, used on the master logo page of the charte graphique) and **"NATURAL INSTANT TEA"** (English variant, used on contact/footer lockups elsewhere). Always used in its original form — no recoloring, distorting, or squeezing. Needs clear space around it. On social it should appear at least on the profile photo/banner, not necessarily on every post. See `assets/logo/` for ready-to-use files.

**Colors**
- Primary (60%): Vert Pin `#076640`, Rouge `#c90010`, Blanc `#ffffff`
- Secondary (30%): Jaune `#ffd735`, Bleu ciel `#6fd6e5`, Noir `#000000`
- Accent (10%): Rose Framboise `#d1266f`, Vert Clair `#b7ca39`, Violet Foncé `#431c76`
- Respect WCAG contrast — some color pairs are marked as forbidden for primary UI elements (buttons, CTAs, headline text) in the charte graphique; only acceptable for minor/secondary elements.

**Typography**
- IvyPresto Semi Bold — main titles
- IvyPresto Regular — subtitles
- Raleway Regular — body copy (increase line-height as line length grows; use dark text on white/green backgrounds for contrast)

**Brand personality (the "curseur" scale from the charte)**: leans Détendu (relaxed) but not sloppy, Chaud (warm), Complexe/kitsch rather than minimal, and Moderne rather than classic — tradition and avant-garde fused. Described as: **coloré, kitsch, décalé, énergétique**.

**Audience**: currently ~90% women, 25–40, seeking quality/authenticity/practicality with wellness sensitivity. Expanding toward 20–30 with the new fruity range (Thé Vert Citron), seeking refreshing/innovative drinks for an active lifestyle. In the Algeria brief specifically: primary segment women 25–55 (household purchasers) and regular traditional-tea drinkers; secondary segment wellness consumers and 18–35 digital-native/active youth.

**Communication rules**: visuals stay clean/legible with clear hierarchy; illustration/photography of the target audience is encouraged if it matches the defined styles/colors; text size should scale with information importance.

## Product range (see `docs/Product-Catalogue.pdf` for full spec sheets — weights, EAN codes, nutrition, packaging/pallet data)

| Range | Variants |
|---|---|
| Thé Vert à la Menthe | Sucré / Sans sucre |
| Thé Noir à la Menthe | Sucré / Sans sucre |
| Thés Classiques | Thé Noir / Thé Vert (both sans sucre) |
| Thé Earl Grey | Sucré / Sans sucre (bergamote) |
| Thé Vert au Citron | Sucré / Sans sucre |
| Capsules (Nespresso®/Dolce Gusto® compatible) | Thé vert menthe |

Formats: Étui 10 sticks (75g sucré / 9g sans sucre) and **Kangourou BT60** (60 sticks, green mint tea only, sold per-stick in small retailers/kiosks). Algeria pricing: 360–380 DZD/étui (10 sticks), 40–50 DZD/stick (kangourou).

Mandatory on-pack/communication mentions: "thé soluble 100% naturel", "sans pesticides", and "Sucré"/"Sans sucre". No health/medical claims permitted.

## Algeria campaign brief essentials (see `docs/Marketing-Brief.pdf` for full detail)

- **Client**: Orient Tea / KYUFI — Territory: Algeria — Period: Jul–Dec 2026 (6 months) — Budget: €83,000
- **This is a business-outcomes brief**: digital metrics (views, followers, engagement) only count if tied to distribution/trial/repurchase — not ends in themselves.
- **Business objectives**: points of sale, revenue, trial, repurchase. Ambition: reference brand for natural soluble tea in Algeria by end of 2026, 4,000 active points of sale.
- **KPI targets**: +30M cumulative video views, +50K new followers, engagement above FMCG benchmarks, +15M influence/UGC views.
- **Priority product in comms**: Thé Vert Menthe (sucré & sans sucre) — most-consumed recipe in the country. Novelties (Vert Citron, Earl Grey) sequenced across the calendar.
- **Positioning**: "the first 100% natural, pesticide-free soluble tea" — authenticity + practicality + modernity, premium accessible (proven via controlled price gap, not just tone).
- **3 creative axes to develop**: (1) Authentic taste in seconds, (2) Traditional tea reinvented, (3) Your tea anywhere, anytime.
- **Budget phasing**: concentrate pressure on Q4 (winter hot-tea peak), not evenly spread.
- **Geographic priority**: 70% budget → Alger, Oran, Sétif, Djelfa. 30% → Batna, Tizi Ouzou, Chlef, Blida, M'sila, Tlemcen, Constantine, Tiaret.
- **Language**: strategic decision, not yet settled — brief recommends leaning Darja for proximity/engagement, reserving French/Arabic for premium-skewing targets.
- **To avoid**: soda-like universe, excessive humor, childish tone, exaggerated advertising claims, any health/medical allegation.
- **Barriers to address in creative**: unfamiliarity with soluble tea, perception of "artificial," confusion between sucré/sans sucre, correct water dosage/temperature (60°C, 20 sec).

## Working rules for anyone producing assets here

1. Read the relevant source PDF before creating anything — don't rely on memory or genericize "tea brand" assumptions.
2. Use only the palette, type, and logo rules defined in `docs/Brand-Guidelines.pdf`.
3. Any product depiction must match an actual SKU in `docs/Product-Catalogue.pdf` (correct flavor, sucré/sans sucre, format) — **use the real packshots in `assets/products/` (see inventory above) rather than generating a new box design.**
4. Any campaign-facing copy/strategy must trace back to an objective, KPI, or creative axis in `docs/Marketing-Brief.pdf`.
5. Do not invent claims — stick to the mandatory mentions and avoid anything the brief explicitly rules out (health claims, soda-like tone, etc.).
6. See [`prompts/MASTER_PROMPT.md`](prompts/MASTER_PROMPT.md) for a condensed prompt to seed any generation task (copy, image, video) with the full brand context in one shot.
