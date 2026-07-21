/**
 * KYUFI brand + campaign constants.
 *
 * Every value here traces back to a source PDF in /docs — see README.md
 * "Asset inventory" and "Algeria campaign brief essentials" for citations.
 * Do not invent products, cities, or claims outside this file; extend it
 * instead so the whole app stays in sync with the brief.
 */

export const BRAND = {
  name: "KYUFI",
  tagline: "Thé Soluble Naturel",
  taglineEn: "Natural Instant Tea",
  keyMessage: "100% naturel, prêt en 20 secondes.",
  positioning:
    "Le premier thé soluble 100% naturel sans pesticide, alliant authenticité, praticité et modernité.",
  prepTimeSeconds: 20,
  prepTempC: 60,
} as const;

export const BRAND_COLORS = {
  // Primary — 60%
  pine: "#076640",
  red: "#c90010",
  white: "#ffffff",
  // Secondary — 30%
  yellow: "#ffd735",
  sky: "#6fd6e5",
  black: "#000000",
  // Accent — 10%
  raspberry: "#d1266f",
  lime: "#b7ca39",
  violet: "#431c76",
} as const;

export type FlavorId =
  | "vert-menthe"
  | "noir-menthe"
  | "vert-citron"
  | "earl-grey"
  | "vert-classique"
  | "noir-classique";

export interface Flavor {
  id: FlavorId;
  name: string;
  nameAr: string;
  short: string;
  color: string;
  flagship?: boolean;
  hasSucreVariant: boolean;
  image: {
    sucre?: string;
    sansSucre: string;
  };
}

/** Every flavor + variant maps 1:1 to a real packshot in /assets/products. */
export const FLAVORS: Flavor[] = [
  {
    id: "vert-menthe",
    name: "Thé Vert à la Menthe",
    nameAr: "شاي أخضر بالنعناع",
    short: "Vert Menthe",
    color: BRAND_COLORS.pine,
    flagship: true,
    hasSucreVariant: true,
    image: {
      sucre: "/assets/products/box-mint-vert-sucre.jpeg",
      sansSucre: "/assets/products/box-mint-vert-sans-sucre.jpeg",
    },
  },
  {
    id: "noir-menthe",
    name: "Thé Noir à la Menthe",
    nameAr: "شاي أسود بالنعناع",
    short: "Noir Menthe",
    color: "#7a1f2b",
    hasSucreVariant: true,
    image: {
      sucre: "/assets/products/box-mint-noir-sucre.jpeg",
      sansSucre: "/assets/products/box-mint-noir-sans-sucre.jpeg",
    },
  },
  {
    id: "vert-citron",
    name: "Thé Vert au Citron",
    nameAr: "شاي أخضر بالليمون",
    short: "Vert Citron",
    color: BRAND_COLORS.lime,
    hasSucreVariant: true,
    image: {
      sucre: "/assets/products/box-lemon-sucre.jpeg",
      sansSucre: "/assets/products/box-lemon-sans-sucre.jpeg",
    },
  },
  {
    id: "earl-grey",
    name: "Thé Earl Grey",
    nameAr: "شاي أسود بالليم البلدي",
    short: "Earl Grey",
    color: BRAND_COLORS.sky,
    hasSucreVariant: true,
    image: {
      sucre: "/assets/products/box-earl-grey-sucre.jpeg",
      sansSucre: "/assets/products/box-earl-grey-sans-sucre.jpeg",
    },
  },
  {
    id: "vert-classique",
    name: "Thé Vert Soluble",
    nameAr: "شاي أخضر",
    short: "Vert Classique",
    color: "#2f7a4f",
    hasSucreVariant: false,
    image: { sansSucre: "/assets/products/box-traditional-vert-classique-sans-sucre.jpeg" },
  },
  {
    id: "noir-classique",
    name: "Thé Noir Soluble",
    nameAr: "شاي أسود",
    short: "Noir Classique",
    color: "#a12a1f",
    hasSucreVariant: false,
    image: { sansSucre: "/assets/products/box-traditional-noir-classique-sans-sucre.jpeg" },
  },
];

export const FLAGSHIP_FLAVOR = FLAVORS.find((f) => f.flagship)!;

const FLAVORS_BY_ID = new Map(FLAVORS.map((f) => [f.id, f]));
/** O(1) lookup — use this instead of `FLAVORS.find(...)` anywhere it runs inside a render loop. */
export function getFlavorById(id: string | undefined): Flavor | undefined {
  return id ? FLAVORS_BY_ID.get(id as FlavorId) : undefined;
}

export interface City {
  id: string;
  name: string;
  nameAr: string;
  priority: 1 | 2;
  /** Approximate share of the €83,000 media budget allocated to this tier. */
  budgetShare: number;
}

/** Marketing-Brief.pdf §12 — Zones géographiques prioritaires. */
export const CITIES: City[] = [
  { id: "alger", name: "Alger", nameAr: "الجزائر", priority: 1, budgetShare: 0.7 / 4 },
  { id: "oran", name: "Oran", nameAr: "وهران", priority: 1, budgetShare: 0.7 / 4 },
  { id: "setif", name: "Sétif", nameAr: "سطيف", priority: 1, budgetShare: 0.7 / 4 },
  { id: "djelfa", name: "Djelfa", nameAr: "الجلفة", priority: 1, budgetShare: 0.7 / 4 },
  { id: "constantine", name: "Constantine", nameAr: "قسنطينة", priority: 2, budgetShare: 0.3 / 8 },
  { id: "batna", name: "Batna", nameAr: "باتنة", priority: 2, budgetShare: 0.3 / 8 },
  { id: "tizi-ouzou", name: "Tizi Ouzou", nameAr: "تيزي وزو", priority: 2, budgetShare: 0.3 / 8 },
  { id: "chlef", name: "Chlef", nameAr: "الشلف", priority: 2, budgetShare: 0.3 / 8 },
  { id: "blida", name: "Blida", nameAr: "البليدة", priority: 2, budgetShare: 0.3 / 8 },
  { id: "msila", name: "M'sila", nameAr: "المسيلة", priority: 2, budgetShare: 0.3 / 8 },
  { id: "tlemcen", name: "Tlemcen", nameAr: "تلمسان", priority: 2, budgetShare: 0.3 / 8 },
  { id: "tiaret", name: "Tiaret", nameAr: "تيارت", priority: 2, budgetShare: 0.3 / 8 },
];

/** App-priority subset called out explicitly in the product brief. */
export const PRIORITY_CITY_IDS = ["alger", "oran", "setif", "djelfa", "constantine"] as const;

const CITIES_BY_ID = new Map(CITIES.map((c) => [c.id, c]));
/** O(1) lookup — use this instead of `CITIES.find(...)` anywhere it runs inside a render loop. */
export function getCityById(id: string | undefined): City | undefined {
  return id ? CITIES_BY_ID.get(id) : undefined;
}

export const BUSINESS_GOALS = [
  { id: "trial", label: "Augmenter l'essai produit", metricLabel: "Nouveaux essais" },
  { id: "repeat", label: "Augmenter le réachat", metricLabel: "Taux de réachat" },
  { id: "demand", label: "Générer de la demande en magasin", metricLabel: "Demandes point de vente" },
  { id: "influencer-roi", label: "Suivre le ROI influenceurs", metricLabel: "ROI influence" },
  { id: "scans", label: "Mesurer les scans produit", metricLabel: "Scans" },
  { id: "database", label: "Construire la base clients", metricLabel: "Comptes créés" },
] as const;

export const TARGET_SEGMENTS = [
  { id: "women", label: "Femmes 25–55", description: "Décisionnaires des achats du foyer" },
  { id: "tea-drinkers", label: "Consommateurs de thé", description: "Buveurs réguliers de thé traditionnel" },
  { id: "youth", label: "Jeunes 18–35", description: "Digital natives, actifs, sportifs" },
  { id: "families", label: "Familles", description: "Recherchent praticité et naturalité" },
] as const;

export const BRAND_PERSONALITY = ["Premium accessible", "Naturel", "Moderne", "Traditionnel"] as const;

export const MANDATORY_MENTIONS = [
  "Thé soluble 100% naturel",
  "Sans pesticides",
  "Sucré / Sans sucre",
] as const;

/** Things the brief explicitly forbids — enforce in any generated/UGC copy surface. */
export const FORBIDDEN_CLAIMS = [
  "univers soda",
  "ton excessivement humoristique",
  "communication enfantine",
  "publicité exagérée",
  "allégation santé ou médicale",
] as const;
