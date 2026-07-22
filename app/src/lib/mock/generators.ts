import { seededRandom } from "@/lib/utils";
import { CITIES, FLAVORS } from "@/lib/constants/brand";
import { levelForXp } from "@/lib/constants/achievements";
import type {
  CityMetric,
  DailyMetric,
  FlavorMetric,
  HeatmapCell,
  InfluencerCampaign,
  LeaderboardEntry,
  Reward,
  ScanEvent,
  ScanMethodMetric,
  StorePoint,
  UserProfile,
} from "@/types";

/**
 * Realistic mock analytics engine.
 *
 * Not random noise — it encodes the actual shape of the business described
 * in docs/Marketing-Brief.pdf: a slow-building new category (low baseline
 * awareness), weekday tea-occasion seasonality, and a hard ramp into Q4
 * ("le pic de consommation du thé chaud est hivernal"). Deterministic via
 * seededRandom so charts are stable across renders/reloads.
 */

const DAY_MS = 86_400_000;

export function generateDailyMetrics(days = 120): DailyMetric[] {
  const out: DailyMetric[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today.getTime() - i * DAY_MS);
    const iso = date.toISOString().slice(0, 10);
    const dayOfWeek = date.getDay();
    const dayIndex = days - i; // 1..days, grows over time
    const monthIdx = date.getMonth(); // 0=Jan .. 11=Dec

    // Growth ramp: campaign starts modest, accelerates toward Q4 (Oct-Dec).
    const seasonality = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6, 2.1, 2.6][monthIdx];
    const growth = 1 + (dayIndex / days) * 1.8;
    const weekendBoost = dayOfWeek === 5 || dayOfWeek === 6 ? 1.25 : 1;

    const noise = 0.85 + seededRandom(`${iso}-noise`) * 0.3;
    const base = 40 * growth * seasonality * weekendBoost * noise;

    const scans = Math.round(base * (1 + seededRandom(`${iso}-scans`) * 0.4));
    const trials = Math.round(scans * (0.55 + seededRandom(`${iso}-trial`) * 0.15));
    const repeatPurchases = Math.round(trials * (0.22 + seededRandom(`${iso}-repeat`) * 0.12));
    const newUsers = Math.round(scans * (0.4 + seededRandom(`${iso}-users`) * 0.15));
    const storeRequests = Math.round(trials * (0.08 + seededRandom(`${iso}-store`) * 0.05));
    const spins = Math.round(scans * (0.7 + seededRandom(`${iso}-spins`) * 0.3));

    out.push({ date: iso, scans, trials, repeatPurchases, newUsers, storeRequests, spins });
  }

  return out;
}

export function generateCityMetrics(daily: DailyMetric[]): CityMetric[] {
  const totalScans = daily.reduce((s, d) => s + d.scans, 0);
  const totalTrials = daily.reduce((s, d) => s + d.trials, 0);
  const totalStoreReq = daily.reduce((s, d) => s + d.storeRequests, 0);
  const globalTrialRate = totalScans > 0 ? totalTrials / totalScans : 0.6;

  // Priority-1 cities absorb 70% of activity per the brief's budget split.
  const p1 = CITIES.filter((c) => c.priority === 1);
  const p2 = CITIES.filter((c) => c.priority === 2);

  return CITIES.map((city) => {
    const pool = city.priority === 1 ? p1 : p2;
    const poolShare = city.priority === 1 ? 0.7 : 0.3;
    const withinPoolShare = (1 + seededRandom(`${city.id}-w`) * 0.6) / pool.length;
    const share = poolShare * withinPoolShare;

    const scans = Math.round(totalScans * share);
    // Each city converts scans to trials at its own rate around the global average — not a fixed proportional split.
    const trialRate = Math.min(0.95, Math.max(0.15, globalTrialRate * (0.75 + seededRandom(`${city.id}-trial-rate`) * 0.5)));

    return {
      cityId: city.id,
      scans,
      trials: Math.round(scans * trialRate),
      repeatRate: 0.18 + seededRandom(`${city.id}-repeat`) * 0.22,
      activeUsers: Math.round(totalScans * share * (0.5 + seededRandom(`${city.id}-au`) * 0.2)),
      storeRequests: Math.round(totalStoreReq * share),
    };
  });
}

/** Flagship + mint variants lead per the brief's positioning; classic/no-sugar lines trail. Deterministic weights, not noise. */
const FLAVOR_POPULARITY_WEIGHT: Record<string, number> = {
  "vert-menthe": 1.6,
  "noir-menthe": 1.15,
  "vert-citron": 1.1,
  "earl-grey": 0.85,
  "vert-classique": 0.65,
  "noir-classique": 0.65,
};

export function generateFlavorMetrics(daily: DailyMetric[]): FlavorMetric[] {
  const totalScans = daily.reduce((s, d) => s + d.scans, 0);
  const totalTrials = daily.reduce((s, d) => s + d.trials, 0);
  const totalWeight = FLAVORS.reduce((s, f) => s + (FLAVOR_POPULARITY_WEIGHT[f.id] ?? 1), 0);

  return FLAVORS.map((flavor) => {
    const weight = FLAVOR_POPULARITY_WEIGHT[flavor.id] ?? 1;
    const jitter = 0.92 + seededRandom(`${flavor.id}-flavor-jitter`) * 0.16;
    const share = (weight / totalWeight) * jitter;

    return {
      flavorId: flavor.id,
      scans: Math.round(totalScans * share),
      trials: Math.round(totalTrials * share),
      avgConfidence: 0.87 + seededRandom(`${flavor.id}-conf`) * 0.1,
      share,
    };
  });
}

export function generateScanMethodMetrics(daily: DailyMetric[]): ScanMethodMetric[] {
  const totalScans = daily.reduce((s, d) => s + d.scans, 0);
  // AI vision is the newer, flashier path — steadily overtaking QR as the camera flow matures.
  const shares: Record<ScanEvent["method"], number> = { "ai-vision": 0.47, qr: 0.4, barcode: 0.09, manual: 0.04 };

  return (Object.entries(shares) as [ScanEvent["method"], number][]).map(([method, share]) => ({
    method,
    count: Math.round(totalScans * share),
    share,
  }));
}

const HOUR_WEIGHT = [
  // 0h..23h — a tea brand's real usage curve: a quiet morning tea moment,
  // a low midday trough, and the dominant post-dinner "hot tea" peak.
  0.2, 0.1, 0.05, 0.05, 0.05, 0.15, 0.45, 0.7, 0.6, 0.4, 0.35, 0.4, 0.55, 0.5, 0.4, 0.45, 0.55, 0.75, 1, 1.3, 1.5,
  1.2, 0.75, 0.4,
];
const DAY_WEIGHT = [0.85, 0.75, 0.8, 0.85, 0.9, 1.3, 1.4]; // Sun..Sat — weekend evenings spike

export function generateActivityHeatmap(): HeatmapCell[] {
  const cells: HeatmapCell[] = [];
  for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
    for (let hour = 0; hour < 24; hour++) {
      const base = HOUR_WEIGHT[hour] * DAY_WEIGHT[dayOfWeek];
      const noise = 0.8 + seededRandom(`heatmap-${dayOfWeek}-${hour}`) * 0.4;
      cells.push({ dayOfWeek, hour, value: Math.round(base * noise * 42) });
    }
  }
  return cells;
}

const RETAIL_PREFIXES = ["Épicerie", "Supérette", "Marché", "Superette", "Alimentation Générale"];
const RETAIL_SUFFIXES = ["El Baraka", "Ennour", "El Djazair", "Chaabi", "Ferdaous", "El Amel", "Sahel", "El Wiam"];
const DEGUSTATION_VENUES = ["Centre commercial", "Grande surface", "Marché couvert", "Galerie", "Espace"];

const CAMPAIGN_START = new Date("2026-09-01T00:00:00Z").getTime();

export function generateStorePoints(): StorePoint[] {
  const points: StorePoint[] = [];

  CITIES.forEach((city) => {
    const salesCount = city.priority === 1 ? 3 : 2;
    for (let i = 0; i < salesCount; i++) {
      const seed = `${city.id}-vente-${i}`;
      const prefix = RETAIL_PREFIXES[Math.floor(seededRandom(`${seed}-p`) * RETAIL_PREFIXES.length)];
      const suffix = RETAIL_SUFFIXES[Math.floor(seededRandom(`${seed}-s`) * RETAIL_SUFFIXES.length)];
      const streetNum = 1 + Math.floor(seededRandom(`${seed}-n`) * 140);
      points.push({
        id: seed,
        name: `${prefix} ${suffix}`,
        type: "vente",
        city: city.id,
        address: `${streetNum} rue ${suffix}, ${city.name}`,
      });
    }

    // Priority-1 cities host the campaign's live sampling events; priority-2 cities don't (matches the 70/30 budget split elsewhere).
    if (city.priority === 1) {
      const seed = `${city.id}-degustation`;
      const venue = DEGUSTATION_VENUES[Math.floor(seededRandom(`${seed}-v`) * DEGUSTATION_VENUES.length)];
      const startOffsetDays = Math.floor(seededRandom(`${seed}-t`) * 60);
      const start = new Date(CAMPAIGN_START + startOffsetDays * DAY_MS);
      const end = new Date(start.getTime() + 3 * DAY_MS);
      points.push({
        id: seed,
        name: `Stand KYUFI — ${venue} ${city.name}`,
        type: "degustation",
        city: city.id,
        address: `${venue}, centre-ville de ${city.name}`,
        dateRange: { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) },
      });
    }
  });

  return points;
}

const FIRST_NAMES = [
  "Amina", "Yasmine", "Nour", "Sarah", "Meriem", "Lina", "Rania", "Ines",
  "Sofiane", "Karim", "Yanis", "Adam", "Ilyes", "Anis", "Walid", "Nassim",
  "Hind", "Chaima", "Farah", "Salma",
];

export function generateLeaderboard(size = 50): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = Array.from({ length: size }).map((_, i) => {
    const seed = `player-${i}`;
    const city = CITIES[Math.floor(seededRandom(`${seed}-city`) * CITIES.length)];
    const name = FIRST_NAMES[Math.floor(seededRandom(`${seed}-name`) * FIRST_NAMES.length)];
    const points = Math.round(200 + seededRandom(`${seed}-pts`) ** 1.8 * 9800);
    const badges: string[] = [];
    if (points > 8000) badges.push("legende");
    if (points > 5000) badges.push("ambassadeur");
    if (seededRandom(`${seed}-streak`) > 0.7) badges.push("serie-7-jours");

    return {
      uid: seed,
      displayName: `${name} ${city.name[0]}.`,
      city: city.id,
      points,
      rank: 0,
      avatarSeed: seed,
      badges,
    };
  });

  entries.sort((a, b) => b.points - a.points);
  entries.forEach((e, i) => {
    e.rank = i + 1;
    e.previousRank = Math.max(1, e.rank + Math.round((seededRandom(`${e.uid}-prev`) - 0.5) * 6));
  });

  return entries;
}

export function generateRewards(): Reward[] {
  return [
    {
      id: "reward-points-10",
      label: "+10 points",
      description: "Un petit bonus pour continuer votre série.",
      tier: "small",
      points: 10,
      probability: 0.32,
      color: "#6fd6e5",
      icon: "sparkles",
    },
    {
      id: "reward-points-30",
      label: "+30 points",
      description: "Bien joué !",
      tier: "small",
      points: 30,
      probability: 0.24,
      color: "#b7ca39",
      icon: "sparkles",
    },
    {
      id: "reward-free-stick",
      label: "1 stick offert",
      description: "Un stick KYUFI Vert Menthe gratuit chez votre revendeur partenaire.",
      tier: "medium",
      points: 0,
      probability: 0.18,
      color: "#076640",
      icon: "gift",
      stock: 500,
    },
    {
      id: "reward-discount-20",
      label: "-20% sur un étui",
      description: "Code promo valable 7 jours en ligne et en magasin partenaire.",
      tier: "medium",
      points: 0,
      probability: 0.14,
      color: "#ffd735",
      icon: "percent",
      stock: 300,
    },
    {
      id: "reward-kangourou",
      label: "1 Kangourou BT60",
      description: "Le format 60 sticks, pour un mois de thé KYUFI.",
      tier: "large",
      points: 0,
      probability: 0.07,
      color: "#d1266f",
      icon: "trophy",
      stock: 50,
    },
    {
      id: "reward-jackpot",
      label: "Pack découverte complet",
      description: "Les 6 saveurs KYUFI + goodies édition limitée.",
      tier: "jackpot",
      points: 0,
      probability: 0.02,
      color: "#431c76",
      icon: "crown",
      stock: 10,
    },
    {
      id: "reward-none",
      label: "Retentez votre chance demain",
      description: "Pas de gain cette fois — revenez demain pour un nouvel essai.",
      tier: "none",
      points: 0,
      probability: 0.03,
      color: "#c90010",
      icon: "refresh-cw",
    },
  ];
}

export function generateInfluencerCampaigns(): InfluencerCampaign[] {
  const handles = [
    { handle: "@leila.thecorner", platform: "instagram" as const, city: "alger" },
    { handle: "@sofiane_lifestyle", platform: "tiktok" as const, city: "oran" },
    { handle: "@thecuisinedchez", platform: "youtube" as const, city: "setif" },
    { handle: "@nour.dz", platform: "tiktok" as const, city: "constantine" },
    { handle: "@amine.vlogs", platform: "instagram" as const, city: "djelfa" },
    { handle: "@rania.wellness", platform: "instagram" as const, city: "alger" },
    { handle: "@dz_foodies", platform: "tiktok" as const, city: "oran" },
    { handle: "@karim.actif", platform: "youtube" as const, city: "blida" },
  ];

  return handles.map((h, i) => {
    const seed = `${h.handle}-${i}`;
    const reach = Math.round(15_000 + seededRandom(`${seed}-reach`) * 220_000);
    const views = Math.round(reach * (0.6 + seededRandom(`${seed}-views`) * 0.9));
    const engagementRate = 0.02 + seededRandom(`${seed}-eng`) * 0.09;
    const clicks = Math.round(views * (0.01 + seededRandom(`${seed}-clicks`) * 0.03));
    const scansAttributed = Math.round(clicks * (0.3 + seededRandom(`${seed}-scanattr`) * 0.3));
    const trialsAttributed = Math.round(scansAttributed * (0.5 + seededRandom(`${seed}-trialattr`) * 0.3));
    const costDzd = Math.round(30_000 + seededRandom(`${seed}-cost`) * 220_000);
    const costPerTrialDzd = trialsAttributed > 0 ? Math.round(costDzd / trialsAttributed) : costDzd;
    const roi = trialsAttributed > 0 ? Number(((trialsAttributed * 380 - costDzd) / costDzd).toFixed(2)) : -1;

    const daysAgo = Math.round(5 + seededRandom(`${seed}-start`) * 80);

    return {
      id: seed,
      handle: h.handle,
      platform: h.platform,
      city: h.city,
      reach,
      views,
      engagementRate,
      clicks,
      scansAttributed,
      trialsAttributed,
      costDzd,
      costPerTrialDzd,
      roi,
      startedAt: new Date(Date.now() - daysAgo * DAY_MS).toISOString(),
    };
  });
}

export function generateScanFeed(count = 40): ScanEvent[] {
  return Array.from({ length: count }).map((_, i) => {
    const seed = `scan-${i}`;
    const flavor = FLAVORS[Math.floor(seededRandom(`${seed}-f`) * FLAVORS.length)];
    const city = CITIES[Math.floor(seededRandom(`${seed}-c`) * CITIES.length)];
    const minutesAgo = Math.round(seededRandom(`${seed}-t`) * 60 * 24 * 3);

    return {
      id: seed,
      uid: `player-${Math.floor(seededRandom(`${seed}-u`) * 50)}`,
      flavorId: flavor.id,
      method: seededRandom(`${seed}-m`) > 0.35 ? "qr" : "ai-vision",
      confidence: 0.82 + seededRandom(`${seed}-conf`) * 0.17,
      city: city.id,
      createdAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
      pointsAwarded: 15,
      isFirstScan: seededRandom(`${seed}-first`) > 0.6,
    };
  });
}

export function generateMockUser(): UserProfile {
  return {
    uid: "demo-user",
    displayName: "Amel B.",
    city: "alger",
    ageRange: "25-34",
    points: 640,
    scans: 12,
    spins: 9,
    streakDays: 4,
    favoriteFlavor: "vert-menthe",
    createdAt: new Date(Date.now() - 21 * DAY_MS).toISOString(),
    lastActiveAt: new Date().toISOString(),
    referralCode: "AMEL-2C9F",
    xp: 340,
    level: levelForXp(340),
    gameHighScore: 165,
    lifetimePerfectCups: 2,
    unlockedAchievements: ["first-game", "score-150"],
    bonusSpins: 0,
  };
}
