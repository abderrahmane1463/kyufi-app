import type { Achievement, AchievementId } from "@/types";

/**
 * Catch-game achievement catalog. Kept alongside brand.ts as versioned,
 * centrally-defined content — copy and reward values here are the single
 * source of truth for both the game engine's unlock checker
 * (features/catch-game/engine/achievements.ts) and any UI listing them.
 */
export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-game",
    label: "Premier essai",
    description: "Jouez votre première partie.",
    pointsReward: 20,
    bonusSpinsReward: 0,
    icon: "sparkles",
  },
  {
    id: "combo-5",
    label: "Enchaînement x5",
    description: "Atteignez un combo de 5 dans une partie.",
    pointsReward: 15,
    bonusSpinsReward: 0,
    icon: "flame",
  },
  {
    id: "combo-10",
    label: "Enchaînement x10",
    description: "Atteignez un combo de 10 dans une partie.",
    pointsReward: 30,
    bonusSpinsReward: 1,
    icon: "flame",
  },
  {
    id: "combo-20",
    label: "Enchaînement parfait",
    description: "Atteignez un combo de 20 dans une partie.",
    pointsReward: 60,
    bonusSpinsReward: 1,
    icon: "flame",
  },
  {
    id: "leaves-100",
    label: "100 feuilles récoltées",
    description: "Attrapez 100 feuilles au total, toutes parties confondues.",
    pointsReward: 25,
    bonusSpinsReward: 0,
    icon: "leaf",
  },
  {
    id: "leaves-500",
    label: "500 feuilles récoltées",
    description: "Attrapez 500 feuilles au total, toutes parties confondues.",
    pointsReward: 75,
    bonusSpinsReward: 1,
    icon: "leaf",
  },
  {
    id: "flawless-round",
    label: "Sans faute",
    description: "Terminez une partie complète sans perdre une vie.",
    pointsReward: 50,
    bonusSpinsReward: 1,
    icon: "shield-check",
  },
  {
    id: "score-500",
    label: "Score 500",
    description: "Atteignez 500 points en une seule partie.",
    pointsReward: 20,
    bonusSpinsReward: 0,
    icon: "trophy",
  },
  {
    id: "score-1500",
    label: "Score 1500",
    description: "Atteignez 1 500 points en une seule partie.",
    pointsReward: 50,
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
  /** Highest combo multiplier reached during this run. */
  maxComboThisRun: number;
  /** Raw score for this run. */
  scoreThisRun: number;
  /** True if the run ended by timeout with zero bad-item hits. */
  flawlessRun: boolean;
  /** Lifetime catch count across all runs, including this one. */
  cumulativeLeavesCaught: number;
  /** Player level after this run's XP is applied. */
  level: number;
  isFirstGame: boolean;
  alreadyUnlocked: ReadonlySet<AchievementId>;
}

/**
 * Pure unlock-condition checker — lives here (not in the game engine) so
 * both the client-side mock backend and a future server-side Cloud
 * Function can share the exact same rule set without duplicating it.
 */
export function checkNewAchievements(ctx: AchievementCheckContext): AchievementId[] {
  const unlocked: AchievementId[] = [];
  const maybeUnlock = (id: AchievementId, condition: boolean) => {
    if (condition && !ctx.alreadyUnlocked.has(id)) unlocked.push(id);
  };

  maybeUnlock("first-game", ctx.isFirstGame);
  maybeUnlock("combo-5", ctx.maxComboThisRun >= 5);
  maybeUnlock("combo-10", ctx.maxComboThisRun >= 10);
  maybeUnlock("combo-20", ctx.maxComboThisRun >= 20);
  maybeUnlock("leaves-100", ctx.cumulativeLeavesCaught >= 100);
  maybeUnlock("leaves-500", ctx.cumulativeLeavesCaught >= 500);
  maybeUnlock("flawless-round", ctx.flawlessRun);
  maybeUnlock("score-500", ctx.scoreThisRun >= 500);
  maybeUnlock("score-1500", ctx.scoreThisRun >= 1500);
  maybeUnlock("level-5", ctx.level >= 5);
  maybeUnlock("level-10", ctx.level >= 10);

  return unlocked;
}
