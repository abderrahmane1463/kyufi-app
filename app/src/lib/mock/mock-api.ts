import { sleep } from "@/lib/utils";
import {
  generateActivityHeatmap,
  generateCityMetrics,
  generateDailyMetrics,
  generateFlavorMetrics,
  generateInfluencerCampaigns,
  generateLeaderboard,
  generateMockUser,
  generateRewards,
  generateScanFeed,
  generateScanMethodMetrics,
  generateStorePoints,
} from "@/lib/mock/generators";
import type { FlavorId } from "@/lib/constants/brand";
import { FLAVORS } from "@/lib/constants/brand";
import { ACHIEVEMENTS, ACHIEVEMENTS_BY_ID, checkNewAchievements, levelForXp } from "@/lib/constants/achievements";
import type { Achievement, AchievementId, GameResult, Reward, ScanEvent, SpinResult, UserProfile } from "@/types";

/**
 * In-memory mock backend. Mirrors the shape of lib/firebase-api.ts exactly
 * so features/* code never has to know which one it's talking to — see
 * lib/repository.ts. State lives for the tab's lifetime only.
 */

const dailyMetrics = generateDailyMetrics();
const cityMetrics = generateCityMetrics(dailyMetrics);
const flavorMetrics = generateFlavorMetrics(dailyMetrics);
const scanMethodMetrics = generateScanMethodMetrics(dailyMetrics);
const activityHeatmap = generateActivityHeatmap();
const storePoints = generateStorePoints();
const leaderboard = generateLeaderboard();
const rewards = generateRewards();
const influencerCampaigns = generateInfluencerCampaigns();
let scanFeed = generateScanFeed();
let currentUser: UserProfile = generateMockUser();
const spinHistory: Array<{ result: SpinResult; reward: Reward }> = [];
const gameResultsHistory: GameResult[] = [];

const LATENCY = 420;

export const mockApi = {
  async getCurrentUser(): Promise<UserProfile> {
    await sleep(LATENCY * 0.4);
    return currentUser;
  },

  async updateUser(patch: Partial<UserProfile>): Promise<UserProfile> {
    await sleep(LATENCY * 0.3);
    currentUser = { ...currentUser, ...patch };
    return currentUser;
  },

  async getDailyMetrics() {
    await sleep(LATENCY);
    return dailyMetrics;
  },

  async getCityMetrics() {
    await sleep(LATENCY * 0.6);
    return cityMetrics;
  },

  async getFlavorMetrics() {
    await sleep(LATENCY * 0.5);
    return flavorMetrics;
  },

  async getScanMethodMetrics() {
    await sleep(LATENCY * 0.5);
    return scanMethodMetrics;
  },

  async getActivityHeatmap() {
    await sleep(LATENCY * 0.6);
    return activityHeatmap;
  },

  async getStorePoints() {
    await sleep(LATENCY * 0.5);
    return storePoints;
  },

  async getLeaderboard(cityFilter?: string) {
    await sleep(LATENCY * 0.7);
    if (!cityFilter || cityFilter === "all") return leaderboard;
    return leaderboard
      .filter((e) => e.city === cityFilter)
      .map((e, i) => ({ ...e, rank: i + 1 }));
  },

  async getRewards(): Promise<Reward[]> {
    await sleep(LATENCY * 0.3);
    return rewards;
  },

  async getInfluencerCampaigns() {
    await sleep(LATENCY * 0.8);
    return influencerCampaigns;
  },

  async getScanFeed(): Promise<ScanEvent[]> {
    await sleep(LATENCY * 0.5);
    return scanFeed;
  },

  /** Weighted-probability spin resolution — same algorithm the real backend should use server-side. */
  async spin(): Promise<{ result: SpinResult; reward: Reward }> {
    await sleep(900);
    const roll = Math.random();
    let cumulative = 0;
    let chosen = rewards[rewards.length - 1];
    for (const r of rewards) {
      cumulative += r.probability;
      if (roll <= cumulative) {
        chosen = r;
        break;
      }
    }

    const result: SpinResult = {
      id: `spin-${Date.now()}`,
      uid: currentUser.uid,
      rewardId: chosen.id,
      createdAt: new Date().toISOString(),
      city: currentUser.city,
      redeemed: false,
      claimed: false,
      redemptionCode: `KYUFI-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    };

    // Spinning is instant and free (the viral hook) — but the reward's points
    // are deliberately NOT credited here. They stay pending until the player
    // validates the win with a real product scan in submitScan() below, so
    // "free to play" never means "free to redeem without buying."
    currentUser = { ...currentUser, spins: currentUser.spins + 1 };

    spinHistory.unshift({ result, reward: chosen });
    return { result, reward: chosen };
  },

  async getSpinHistory(): Promise<Array<{ result: SpinResult; reward: Reward }>> {
    await sleep(LATENCY * 0.4);
    return spinHistory;
  },

  /** Simulated scan resolution — QR/barcode is deterministic, AI-vision path stubs a confidence score for the future TF.js model (see features/scanner/engine/). */
  async submitScan(input: {
    method: ScanEvent["method"];
    flavorId?: FlavorId;
  }): Promise<{ scan: ScanEvent; pointsAwarded: number; claimedSpin?: { result: SpinResult; reward: Reward } }> {
    await sleep(700);
    const flavor =
      FLAVORS.find((f) => f.id === input.flavorId) ??
      FLAVORS[Math.floor(Math.random() * FLAVORS.length)];

    const isFirstScan = currentUser.scans === 0;
    const pointsAwarded = isFirstScan ? 50 : 15;

    const scan: ScanEvent = {
      id: `scan-${Date.now()}`,
      uid: currentUser.uid,
      flavorId: flavor.id,
      method: input.method,
      confidence: input.method === "ai-vision" ? 0.86 + Math.random() * 0.13 : 1,
      city: currentUser.city,
      createdAt: new Date().toISOString(),
      pointsAwarded,
      isFirstScan,
    };

    scanFeed = [scan, ...scanFeed].slice(0, 100);

    // A real product scan is what actually unlocks a pending wheel win —
    // this is the "spin free, validate with a purchase" loop in action.
    const pendingIndex = spinHistory.findIndex((entry) => !entry.result.claimed);
    let claimedSpin: { result: SpinResult; reward: Reward } | undefined;
    let bonusPoints = 0;
    if (pendingIndex !== -1) {
      const entry = spinHistory[pendingIndex];
      const claimedResult: SpinResult = { ...entry.result, claimed: true };
      spinHistory[pendingIndex] = { result: claimedResult, reward: entry.reward };
      claimedSpin = { result: claimedResult, reward: entry.reward };
      bonusPoints = entry.reward.points;
    }

    currentUser = {
      ...currentUser,
      scans: currentUser.scans + 1,
      points: currentUser.points + pointsAwarded + bonusPoints,
      favoriteFlavor: currentUser.favoriteFlavor ?? flavor.id,
    };

    return { scan, pointsAwarded, claimedSpin };
  },

  async getAchievements(): Promise<{ catalog: Achievement[]; unlockedIds: AchievementId[] }> {
    await sleep(LATENCY * 0.3);
    return { catalog: ACHIEVEMENTS, unlockedIds: currentUser.unlockedAchievements as AchievementId[] };
  },

  /**
   * Resolves one catch-game run: converts score → XP/points, updates the
   * player level, checks achievement unlocks, and credits any
   * achievement-granted bonus spins back into the Roue KYUFI loop. All in
   * one call so the client never has to orchestrate multi-step state
   * updates (same "server resolves the outcome" principle as spin()).
   */
  async submitGameResult(input: {
    score: number;
    maxCombo: number;
    itemsCaught: number;
    itemsMissed: number;
    badItemsHit: number;
    durationMs: number;
    endReason: GameResult["endReason"];
    chosenFlavorId?: FlavorId;
    pourAccuracy?: number;
  }): Promise<GameResult> {
    await sleep(500);

    const cumulativeLeavesCaught = currentUser.lifetimeItemsCaught + input.itemsCaught;
    const isFirstGame = gameResultsHistory.length === 0;

    const xpEarned = Math.max(1, Math.round(input.score / 4));
    const newXp = currentUser.xp + xpEarned;
    const newLevel = levelForXp(newXp);

    const alreadyUnlocked = new Set(currentUser.unlockedAchievements as AchievementId[]);
    const newlyUnlocked = checkNewAchievements({
      maxComboThisRun: input.maxCombo,
      scoreThisRun: input.score,
      flawlessRun: input.badItemsHit === 0 && input.endReason === "timeout",
      cumulativeLeavesCaught,
      level: newLevel,
      isFirstGame,
      alreadyUnlocked,
    });

    const achievementPoints = newlyUnlocked.reduce(
      (sum, id) => sum + (ACHIEVEMENTS_BY_ID.get(id)?.pointsReward ?? 0),
      0
    );
    const achievementSpins = newlyUnlocked.reduce(
      (sum, id) => sum + (ACHIEVEMENTS_BY_ID.get(id)?.bonusSpinsReward ?? 0),
      0
    );
    // Educational bonus — rewards actually learning the right dosage, not just catch skill.
    const pourBonusPoints = Math.round((input.pourAccuracy ?? 0) * 50);
    const pointsEarned = input.score + achievementPoints + pourBonusPoints;

    const result: GameResult = {
      id: `game-${Date.now()}`,
      uid: currentUser.uid,
      score: input.score,
      xpEarned,
      pointsEarned,
      maxCombo: input.maxCombo,
      itemsCaught: input.itemsCaught,
      itemsMissed: input.itemsMissed,
      badItemsHit: input.badItemsHit,
      durationMs: input.durationMs,
      endReason: input.endReason,
      newlyUnlockedAchievements: newlyUnlocked,
      createdAt: new Date().toISOString(),
      chosenFlavorId: input.chosenFlavorId,
      pourAccuracy: input.pourAccuracy,
    };

    currentUser = {
      ...currentUser,
      points: currentUser.points + pointsEarned,
      xp: newXp,
      level: newLevel,
      gameHighScore: Math.max(currentUser.gameHighScore, input.score),
      lifetimeItemsCaught: cumulativeLeavesCaught,
      unlockedAchievements: [...currentUser.unlockedAchievements, ...newlyUnlocked],
      bonusSpins: currentUser.bonusSpins + achievementSpins,
    };

    gameResultsHistory.unshift(result);
    return result;
  },
};
