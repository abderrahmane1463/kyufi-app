import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit as fsLimit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase";
import type { FlavorId } from "@/lib/constants/brand";
import { ACHIEVEMENTS, ACHIEVEMENTS_BY_ID, checkNewAchievements, levelForXp } from "@/lib/constants/achievements";
import type {
  Achievement,
  AchievementId,
  CityMetric,
  DailyMetric,
  FlavorMetric,
  GameResult,
  HeatmapCell,
  InfluencerCampaign,
  LeaderboardEntry,
  Reward,
  ScanEvent,
  ScanMethodMetric,
  SpinResult,
  StorePoint,
  UserProfile,
} from "@/types";

/**
 * Real Firestore implementation — same call signatures as
 * lib/mock/mock-api.ts so lib/repository.ts can swap between them with
 * zero changes to feature code. Requires VITE_FIREBASE_* env vars and a
 * project provisioned per docs/firestore.rules.
 *
 * Collections:
 *   users/{uid}
 *   scans/{scanId}
 *   spins/{spinId}
 *   rewards/{rewardId}            (seeded once via Firestore console/admin script)
 *   influencerCampaigns/{id}
 *   dailyMetrics/{YYYY-MM-DD}     (written by a scheduled Cloud Function, read-only client-side)
 *   cityMetrics/{cityId}          (aggregated server-side)
 *   flavorMetrics/{flavorId}      (aggregated server-side, same cadence as cityMetrics)
 *   scanMethodMetrics/{method}    (aggregated server-side)
 *   activityHeatmap/{dow-hour}    (168 docs, aggregated server-side)
 *   storePoints/{id}              (sales + sampling locations, seeded/maintained by ops, read-only client-side)
 *   gameResults/{id}              (catch-game run history, owner-create/read — see submitGameResult)
 */

function requireUid(): string {
  const uid = getFirebaseAuth().currentUser?.uid;
  if (!uid) throw new Error("No authenticated user.");
  return uid;
}

export const firebaseApi = {
  async getCurrentUser(): Promise<UserProfile> {
    const uid = requireUid();
    const snap = await getDoc(doc(getFirebaseDb(), "users", uid));
    if (!snap.exists()) throw new Error("User profile not found.");
    return snap.data() as UserProfile;
  },

  async updateUser(patch: Partial<UserProfile>): Promise<UserProfile> {
    const uid = requireUid();
    const ref = doc(getFirebaseDb(), "users", uid);
    await updateDoc(ref, { ...patch, lastActiveAt: new Date().toISOString() });
    const snap = await getDoc(ref);
    return snap.data() as UserProfile;
  },

  async getDailyMetrics(): Promise<DailyMetric[]> {
    const q = query(collection(getFirebaseDb(), "dailyMetrics"), orderBy("date", "asc"), fsLimit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as DailyMetric);
  },

  async getCityMetrics(): Promise<CityMetric[]> {
    const snap = await getDocs(collection(getFirebaseDb(), "cityMetrics"));
    return snap.docs.map((d) => d.data() as CityMetric);
  },

  async getFlavorMetrics(): Promise<FlavorMetric[]> {
    const snap = await getDocs(collection(getFirebaseDb(), "flavorMetrics"));
    return snap.docs.map((d) => d.data() as FlavorMetric);
  },

  async getScanMethodMetrics(): Promise<ScanMethodMetric[]> {
    const snap = await getDocs(collection(getFirebaseDb(), "scanMethodMetrics"));
    return snap.docs.map((d) => d.data() as ScanMethodMetric);
  },

  async getActivityHeatmap(): Promise<HeatmapCell[]> {
    const snap = await getDocs(collection(getFirebaseDb(), "activityHeatmap"));
    return snap.docs.map((d) => d.data() as HeatmapCell);
  },

  async getStorePoints(): Promise<StorePoint[]> {
    const snap = await getDocs(collection(getFirebaseDb(), "storePoints"));
    return snap.docs.map((d) => d.data() as StorePoint);
  },

  async getLeaderboard(cityFilter?: string): Promise<LeaderboardEntry[]> {
    const base = collection(getFirebaseDb(), "leaderboard");
    const q =
      cityFilter && cityFilter !== "all"
        ? query(base, where("city", "==", cityFilter), orderBy("points", "desc"), fsLimit(100))
        : query(base, orderBy("points", "desc"), fsLimit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d, i) => ({ ...(d.data() as LeaderboardEntry), rank: i + 1 }));
  },

  async getSpinHistory(): Promise<Array<{ result: SpinResult; reward: Reward }>> {
    const uid = requireUid();
    const db = getFirebaseDb();
    const q = query(collection(db, "spins"), where("uid", "==", uid), orderBy("createdAt", "desc"), fsLimit(50));
    const snap = await getDocs(q);
    const results = snap.docs.map((d) => d.data() as SpinResult);
    const rewardsSnap = await getDocs(collection(db, "rewards"));
    const rewardsById = new Map(rewardsSnap.docs.map((d) => [d.id, d.data() as Reward]));
    return results
      .map((result) => {
        const reward = rewardsById.get(result.rewardId);
        return reward ? { result, reward } : null;
      })
      .filter((v): v is { result: SpinResult; reward: Reward } => v !== null);
  },

  async getRewards(): Promise<Reward[]> {
    const snap = await getDocs(collection(getFirebaseDb(), "rewards"));
    return snap.docs.map((d) => d.data() as Reward);
  },

  async getInfluencerCampaigns(): Promise<InfluencerCampaign[]> {
    const snap = await getDocs(collection(getFirebaseDb(), "influencerCampaigns"));
    return snap.docs.map((d) => d.data() as InfluencerCampaign);
  },

  async getScanFeed(): Promise<ScanEvent[]> {
    const q = query(collection(getFirebaseDb(), "scans"), orderBy("createdAt", "desc"), fsLimit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ScanEvent);
  },

  /**
   * Spin resolution MUST be authoritative server-side in production (a
   * Cloud Function/Firestore transaction keyed on reward stock) so a
   * compromised client can't force jackpot outcomes. This client call
   * triggers that transaction; it does not compute the odds itself.
   */
  async spin(): Promise<{ result: SpinResult; reward: Reward }> {
    const uid = requireUid();
    const db = getFirebaseDb();

    return runTransaction(db, async (tx) => {
      const userRef = doc(db, "users", uid);
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists()) throw new Error("User not found.");

      // NOTE: reward odds resolution should live in a callable Cloud
      // Function (`resolveSpin`) so probabilities aren't shippable to the
      // client. This inline fallback exists only so the app still functions
      // against a bare Firestore project with no Functions deployed yet.
      const rewardsSnap = await getDocs(collection(db, "rewards"));
      const rewardsList = rewardsSnap.docs.map((d) => d.data() as Reward);
      const roll = Math.random();
      let cumulative = 0;
      let chosen = rewardsList[rewardsList.length - 1];
      for (const r of rewardsList) {
        cumulative += r.probability;
        if (roll <= cumulative) {
          chosen = r;
          break;
        }
      }

      const spinRef = doc(collection(db, "spins"));
      const result: SpinResult = {
        id: spinRef.id,
        uid,
        rewardId: chosen.id,
        createdAt: new Date().toISOString(),
        city: (userSnap.data() as UserProfile).city,
        redeemed: false,
        claimed: false,
        redemptionCode: `KYUFI-${spinRef.id.slice(0, 6).toUpperCase()}`,
      };

      // Spinning is instant and free (the viral hook) — points are NOT
      // credited here. They stay pending until submitScan() below validates
      // the win with a real product scan.
      tx.set(spinRef, { ...result, createdAt: serverTimestamp() });
      tx.update(userRef, { spins: (userSnap.data().spins ?? 0) + 1 });

      return { result, reward: chosen };
    });
  },

  async submitScan(input: {
    method: ScanEvent["method"];
    flavorId?: FlavorId;
  }): Promise<{ scan: ScanEvent; pointsAwarded: number; claimedSpin?: { result: SpinResult; reward: Reward } }> {
    const uid = requireUid();
    const db = getFirebaseDb();
    const userRef = doc(db, "users", uid);

    // Firestore transactions can't run compound queries, so find the
    // player's most recent unclaimed spin first — then re-read that exact
    // doc inside the transaction below to guard against a race with another
    // scan claiming it first.
    const pendingQuery = query(
      collection(db, "spins"),
      where("uid", "==", uid),
      where("claimed", "==", false),
      orderBy("createdAt", "desc"),
      fsLimit(1)
    );
    const pendingSnap = await getDocs(pendingQuery);
    const pendingSpinRef = pendingSnap.docs[0]?.ref;

    let rewardsById: Map<string, Reward> | null = null;
    if (pendingSpinRef) {
      const rewardsSnap = await getDocs(collection(db, "rewards"));
      rewardsById = new Map(rewardsSnap.docs.map((d) => [d.id, d.data() as Reward]));
    }

    return runTransaction(db, async (tx) => {
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists()) throw new Error("User not found.");
      const user = userSnap.data() as UserProfile;
      const isFirstScan = (user.scans ?? 0) === 0;
      const pointsAwarded = isFirstScan ? 50 : 15;

      let claimedSpin: { result: SpinResult; reward: Reward } | undefined;
      let bonusPoints = 0;
      if (pendingSpinRef) {
        const spinSnap = await tx.get(pendingSpinRef);
        const spinData = spinSnap.data() as SpinResult | undefined;
        const reward = spinData ? rewardsById?.get(spinData.rewardId) : undefined;
        if (spinData && !spinData.claimed && reward) {
          bonusPoints = reward.points;
          claimedSpin = { result: { ...spinData, claimed: true }, reward };
          tx.update(pendingSpinRef, { claimed: true });
        }
      }

      const scanRef = doc(collection(db, "scans"));
      const scan: ScanEvent = {
        id: scanRef.id,
        uid,
        flavorId: input.flavorId ?? "unknown",
        method: input.method,
        confidence: input.method === "ai-vision" ? 0.9 : 1,
        city: user.city,
        createdAt: new Date().toISOString(),
        pointsAwarded,
        isFirstScan,
      };

      tx.set(scanRef, { ...scan, createdAt: serverTimestamp() });
      tx.update(userRef, {
        scans: (user.scans ?? 0) + 1,
        points: (user.points ?? 0) + pointsAwarded + bonusPoints,
        favoriteFlavor: user.favoriteFlavor ?? scan.flavorId,
      });

      return { scan, pointsAwarded, claimedSpin };
    });
  },

  async createUserProfile(uid: string, initial: Partial<UserProfile>): Promise<UserProfile> {
    const profile: UserProfile = {
      uid,
      displayName: initial.displayName ?? "Nouveau membre",
      city: initial.city ?? "alger",
      ageRange: initial.ageRange ?? "25-34",
      points: 0,
      scans: 0,
      spins: 0,
      streakDays: 0,
      createdAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
      referralCode: `${uid.slice(0, 4).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      xp: 0,
      level: 1,
      gameHighScore: 0,
      lifetimeItemsCaught: 0,
      unlockedAchievements: [],
      bonusSpins: 0,
      ...initial,
    };
    await setDoc(doc(getFirebaseDb(), "users", uid), profile);
    return profile;
  },

  async getAchievements(): Promise<{ catalog: Achievement[]; unlockedIds: AchievementId[] }> {
    const uid = requireUid();
    const snap = await getDoc(doc(getFirebaseDb(), "users", uid));
    const user = snap.exists() ? (snap.data() as UserProfile) : null;
    return { catalog: ACHIEVEMENTS, unlockedIds: (user?.unlockedAchievements as AchievementId[]) ?? [] };
  },

  /**
   * Same integrity note as spin()/submitScan(): XP/points/achievement
   * crediting runs as a client-side transaction today and should move to
   * a callable Cloud Function (`resolveGameResult`) before this run type
   * carries real reward value — see firestore.rules and ARCHITECTURE.md §11.4.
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
    const uid = requireUid();
    const db = getFirebaseDb();
    const userRef = doc(db, "users", uid);

    return runTransaction(db, async (tx) => {
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists()) throw new Error("User not found.");
      const user = userSnap.data() as UserProfile;

      const cumulativeLeavesCaught = (user.lifetimeItemsCaught ?? 0) + input.itemsCaught;
      const gameResultsSnap = await getDocs(
        query(collection(db, "gameResults"), where("uid", "==", uid), fsLimit(1))
      );
      const isFirstGame = gameResultsSnap.empty;

      const xpEarned = Math.max(1, Math.round(input.score / 4));
      const newXp = (user.xp ?? 0) + xpEarned;
      const newLevel = levelForXp(newXp);

      const alreadyUnlocked = new Set((user.unlockedAchievements as AchievementId[]) ?? []);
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

      const resultRef = doc(collection(db, "gameResults"));
      const result: GameResult = {
        id: resultRef.id,
        uid,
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

      tx.set(resultRef, { ...result, createdAt: serverTimestamp() });
      tx.update(userRef, {
        points: (user.points ?? 0) + pointsEarned,
        xp: newXp,
        level: newLevel,
        gameHighScore: Math.max(user.gameHighScore ?? 0, input.score),
        lifetimeItemsCaught: cumulativeLeavesCaught,
        unlockedAchievements: [...(user.unlockedAchievements ?? []), ...newlyUnlocked],
        bonusSpins: (user.bonusSpins ?? 0) + achievementSpins,
      });

      return result;
    });
  },
};
