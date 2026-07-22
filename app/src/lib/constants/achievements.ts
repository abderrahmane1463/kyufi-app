import type { Achievement, AchievementId } from "@/types";

/**
 * Perfect Tea Challenge achievement catalog — versioned, centrally-defined
 * content shared by the mock backend, the Firestore transaction path, and
 * any UI listing them (see lib/mock/mock-api.ts / lib/firebase-api.ts
 * submitGameResult()).
 */
export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-game",
    label: "Premier essai",
    description: "Préparez votre premier thé.",
    pointsReward: 20,
    bonusSpinsReward: 0,
    icon: "sparkles",
  },
  {
    id: "perfect-cup-3",
    label: "Apprenti du thé",
    description: "Réussissez 3 tasses parfaites (5 étoiles).",
    pointsReward: 30,
    bonusSpinsReward: 0,
    icon: "leaf",
  },
  {
    id: "perfect-cup-5",
    label: "Expert du thé",
    description: "Réussissez 5 tasses parfaites (5 étoiles).",
    pointsReward: 50,
    bonusSpinsReward: 1,
    icon: "flame",
  },
  {
    id: "perfect-cup-10",
    label: "Maître du thé",
    description: "Réussissez 10 tasses parfaites (5 étoiles).",
    pointsReward: 80,
    bonusSpinsReward: 1,
    icon: "shield-check",
  },
  {
    id: "perfect-cup-20",
    label: "Champion KYUFI",
    description: "Réussissez 20 tasses parfaites (5 étoiles).",
    pointsReward: 150,
    bonusSpinsReward: 2,
    icon: "trophy",
  },
  {
    id: "score-150",
    label: "Excellent brassage",
    description: "Atteignez 150 points ou plus en une seule préparation.",
    pointsReward: 20,
    bonusSpinsReward: 0,
    icon: "star",
  },
  {
    id: "score-200",
    label: "Thé parfait",
    description: "Obtenez le score maximum : 200/200.",
    pointsReward: 40,
    bonusSpinsReward: 1,
    icon: "trophy",
  },
  {
    id: "level-5",
    label: "Niveau 5",
    description: "Atteignez le niveau 5.",
    pointsReward: 40,
    bonusSpinsReward: 0,
    icon: "star",
  },
  {
    id: "level-10",
    label: "Niveau 10",
    description: "Atteignez le niveau 10.",
    pointsReward: 100,
    bonusSpinsReward: 2,
    icon: "star",
  },
];

export const ACHIEVEMENTS_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

/** XP required to reach a given level. Smooth, ever-increasing curve — no sudden walls. */
export function xpForLevel(level: number): number {
  return Math.round(100 * level ** 1.35);
}

export function levelForXp(xp: number): number {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  return level;
}

export interface AchievementCheckContext {
  /** This run's totalScore, 0–200. */
  scoreThisRun: number;
  /** True if this run scored a 5-star "perfect cup". */
  isPerfectCup: boolean;
  /** Lifetime perfect-cup count, including this run if it qualifies. */
  cumulativePerfectCups: number;
  /** Player level after this run's XP is applied. */
  level: number;
  isFirstGame: boolean;
  alreadyUnlocked: ReadonlySet<AchievementId>;
}

/**
 * Pure unlock-condition checker — lives here (not in the game UI) so both
 * the client-side mock backend and a future server-side Cloud Function can
 * share the exact same rule set without duplicating it.
 */
export function checkNewAchievements(ctx: AchievementCheckContext): AchievementId[] {
  const unlocked: AchievementId[] = [];
  const maybeUnlock = (id: AchievementId, condition: boolean) => {
    if (condition && !ctx.alreadyUnlocked.has(id)) unlocked.push(id);
  };

  maybeUnlock("first-game", ctx.isFirstGame);
  maybeUnlock("perfect-cup-3", ctx.cumulativePerfectCups >= 3);
  maybeUnlock("perfect-cup-5", ctx.cumulativePerfectCups >= 5);
  maybeUnlock("perfect-cup-10", ctx.cumulativePerfectCups >= 10);
  maybeUnlock("perfect-cup-20", ctx.cumulativePerfectCups >= 20);
  maybeUnlock("score-150", ctx.scoreThisRun >= 150);
  maybeUnlock("score-200", ctx.scoreThisRun >= 200);
  maybeUnlock("level-5", ctx.level >= 5);
  maybeUnlock("level-10", ctx.level >= 10);

  return unlocked;
}
