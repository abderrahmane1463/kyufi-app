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
  /** Catch-game progression — deliberately separate from `points` (the spendable/reward currency): xp/level track long-term prestige and never get spent. See lib/constants/achievements.ts. */
  xp: number;
  level: number;
  gameHighScore: number;
  /** Lifetime catch count across all catch-game runs — powers the "leaves-100"/"leaves-500" achievements without re-summing game history on every check. */
  lifetimeItemsCaught: number;
  unlockedAchievements: string[];
  /** Bonus Roue KYUFI spins earned from catch-game achievements, added on top of the daily free spin. */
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

// ── Catch game ──────────────────────────────────────────────────────────

export type AchievementId =
  | "first-game"
  | "combo-5"
  | "combo-10"
  | "combo-20"
  | "leaves-100"
  | "leaves-500"
  | "flawless-round"
  | "score-500"
  | "score-1500"
  | "level-5"
  | "level-10";

export interface Achievement {
  id: AchievementId;
  label: string;
  description: string;
  /** Points credited to the user's spendable balance the moment this unlocks. */
  pointsReward: number;
  /** Extra Roue KYUFI spins credited on unlock — the catch game's hook back into the existing reward loop. */
  bonusSpinsReward: number;
  icon: string;
}

export interface GameResult {
  id: string;
  uid: string;
  /** Raw in-run score (catches × combo multiplier) — this run only, resets every game. */
  score: number;
  /** XP earned this run = score scaled down; accumulates on the profile across all runs. */
  xpEarned: number;
  /** Points credited to the spendable balance for this run (score + achievement bonuses). */
  pointsEarned: number;
  maxCombo: number;
  itemsCaught: number;
  itemsMissed: number;
  badItemsHit: number;
  durationMs: number;
  /** "timeout" = survived the full round; "lives-depleted" = lost all lives before the timer ran out. */
  endReason: "timeout" | "lives-depleted";
  newlyUnlockedAchievements: AchievementId[];
  createdAt: string;
}
