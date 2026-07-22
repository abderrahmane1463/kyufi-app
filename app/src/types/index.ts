import type { FlavorId } from "@/lib/constants/brand";

export interface UserProfile {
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
  createdAt: string;
  lastActiveAt: string;
  referralCode: string;
  referredBy?: string;
  /** Tea Game progression — deliberately separate from `points` (the spendable/reward currency): xp/level track long-term prestige and never get spent. See lib/constants/achievements.ts. */
  xp: number;
  level: number;
  /** Best totalScore (0–200) ever reached in the Perfect Tea Challenge. */
  gameHighScore: number;
  /** Lifetime count of 5-star ("perfect cup") runs — powers the Tea Apprentice/Expert/Master/KYUFI Champion tiers. */
  lifetimePerfectCups: number;
  unlockedAchievements: string[];
  /** Bonus Roue KYUFI spins earned from Tea Game achievements, added on top of the daily free spin. */
  bonusSpins: number;
}

export type RewardTier = "small" | "medium" | "large" | "jackpot" | "none";

export interface Reward {
  id: string;
  label: string;
  description: string;
  tier: RewardTier;
  points: number;
  probability: number;
  color: string;
  icon: string;
  stock?: number;
}

export interface SpinResult {
  id: string;
  uid: string;
  rewardId: string;
  createdAt: string;
  city: string;
  redeemed: boolean;
  redemptionCode: string;
  /** The reward is decided the instant the wheel is spun (viral, no friction), but its
   * points/prize are only actually granted once the player validates it with a real
   * product scan (see submitScan) — this is what makes free-to-spin still purchase-gated. */
  claimed: boolean;
}

export interface ScanEvent {
  id: string;
  uid: string;
  flavorId: FlavorId | "unknown";
  method: "qr" | "barcode" | "ai-vision" | "manual";
  confidence: number;
  city: string;
  storeId?: string;
  createdAt: string;
  pointsAwarded: number;
  isFirstScan: boolean;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  city: string;
  points: number;
  rank: number;
  previousRank?: number;
  avatarSeed: string;
  badges: string[];
}

export interface InfluencerCampaign {
  id: string;
  handle: string;
  platform: "instagram" | "tiktok" | "youtube";
  city: string;
  reach: number;
  views: number;
  engagementRate: number;
  clicks: number;
  scansAttributed: number;
  trialsAttributed: number;
  costDzd: number;
  costPerTrialDzd: number;
  roi: number;
  startedAt: string;
}

export interface DailyMetric {
  date: string;
  scans: number;
  trials: number;
  repeatPurchases: number;
  newUsers: number;
  storeRequests: number;
  spins: number;
}

export interface CityMetric {
  cityId: string;
  scans: number;
  trials: number;
  repeatRate: number;
  activeUsers: number;
  storeRequests: number;
}

export type StorePointType = "vente" | "degustation";

/** A physical place a consumer can either buy KYUFI ("vente") or try a free sample ("degustation"). */
export interface StorePoint {
  id: string;
  name: string;
  type: StorePointType;
  city: string;
  address: string;
  /** Only set for "degustation" — a scheduled sampling event window, not a permanent shelf presence. */
  dateRange?: { start: string; end: string };
}

export interface FlavorMetric {
  flavorId: FlavorId;
  scans: number;
  trials: number;
  avgConfidence: number;
  /** Share of total scans, 0–1. */
  share: number;
}

export interface ScanMethodMetric {
  method: ScanEvent["method"];
  count: number;
  /** Share of total scans, 0–1. */
  share: number;
}

/** One cell of an hour-of-day × day-of-week activity grid (0=Sun..6=Sat, 0-23h). */
export interface HeatmapCell {
  dayOfWeek: number;
  hour: number;
  value: number;
}

export type DataMode = "mock" | "firebase";

// ── Perfect Tea Challenge (educational tea-prep mini-game) ──────────────

export type AchievementId =
  | "first-game"
  | "perfect-cup-3"
  | "perfect-cup-5"
  | "perfect-cup-10"
  | "perfect-cup-20"
  | "score-150"
  | "score-200"
  | "level-5"
  | "level-10";

export interface Achievement {
  id: AchievementId;
  label: string;
  description: string;
  /** Points credited to the user's spendable balance the moment this unlocks. */
  pointsReward: number;
  /** Extra Roue KYUFI spins credited on unlock — the tea game's hook back into the existing reward loop. */
  bonusSpinsReward: number;
  icon: string;
}

/** One category of the 5-part scoring model — see lib/constants/tea-game-scoring.ts for the point values. */
export interface TeaGameScoreBreakdown {
  water: number;
  timing: number;
  mixing: number;
  speed: number;
  perfectBonus: number;
}

export interface GameResult {
  id: string;
  uid: string;
  chosenFlavorId: FlavorId;
  /** 0–1 — how close to the ideal water level the player poured. */
  pourAccuracy: number;
  /** 0–1 — how cleanly the swirl-to-mix gesture was completed. */
  mixQuality: number;
  /** Total time from flavor pick to taste, in ms — the whole ritual is designed to land near 20s. */
  prepDurationMs: number;
  scoreBreakdown: TeaGameScoreBreakdown;
  /** Sum of scoreBreakdown, 0–200. */
  totalScore: number;
  /** 1–5, derived from totalScore. */
  stars: number;
  /** XP earned this run, accumulates on the profile across all runs. */
  xpEarned: number;
  /** Points credited to the spendable balance for this run (score + achievement bonuses). */
  pointsEarned: number;
  newlyUnlockedAchievements: AchievementId[];
  createdAt: string;
}
