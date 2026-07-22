import type { TeaGameScoreBreakdown } from "@/types";

/**
 * The Perfect Tea Challenge's 5-category scoring model. Shared, pure logic —
 * both lib/mock/mock-api.ts and lib/firebase-api.ts call the exact same
 * functions so a run scores identically regardless of backend.
 */
export const SCORING = {
  perfectWater: 50,
  perfectTiming: 25,
  correctMixing: 15,
  fastPreparation: 10,
  perfectCupBonus: 100,
  maxScore: 200,
} as const;

/** KYUFI's brand promise: a perfect cup in 20 seconds — the whole ritual is paced around this. */
export const TARGET_PREP_DURATION_MS = 20_000;
/** How far from 20s still counts as "on time" for the Perfect Timing bonus. */
export const TIMING_TOLERANCE_MS = 8_000;
/** Finishing under this earns the Fast Preparation bonus — generous, not a race. */
export const FAST_PREP_THRESHOLD_MS = 32_000;

export interface ScoreInputs {
  /** 0–1, 1 = dead center of the pour target zone. */
  pourAccuracy: number;
  /** 0–1 — how cleanly the swirl gesture was completed. */
  mixQuality: number;
  prepDurationMs: number;
}

export function computeScoreBreakdown(input: ScoreInputs): TeaGameScoreBreakdown {
  const water = input.pourAccuracy >= 0.9 ? SCORING.perfectWater : Math.round(SCORING.perfectWater * input.pourAccuracy);

  const timingError = Math.abs(input.prepDurationMs - TARGET_PREP_DURATION_MS);
  const onTime = timingError <= TIMING_TOLERANCE_MS;
  const timing = onTime
    ? SCORING.perfectTiming
    : Math.round(SCORING.perfectTiming * Math.max(0, 1 - timingError / (TIMING_TOLERANCE_MS * 3)));

  const mixing = input.mixQuality >= 0.9 ? SCORING.correctMixing : Math.round(SCORING.correctMixing * input.mixQuality);

  const speed = input.prepDurationMs <= FAST_PREP_THRESHOLD_MS ? SCORING.fastPreparation : 0;

  const isPerfectCup =
    water === SCORING.perfectWater &&
    timing === SCORING.perfectTiming &&
    mixing === SCORING.correctMixing &&
    speed === SCORING.fastPreparation;
  const perfectBonus = isPerfectCup ? SCORING.perfectCupBonus : 0;

  return { water, timing, mixing, speed, perfectBonus };
}

export function totalFromBreakdown(b: TeaGameScoreBreakdown): number {
  return b.water + b.timing + b.mixing + b.speed + b.perfectBonus;
}

export function starsForScore(total: number): number {
  if (total >= 200) return 5;
  if (total >= 150) return 4;
  if (total >= 100) return 3;
  if (total >= 50) return 2;
  return 1;
}

export const STAR_LABELS: Record<number, string> = {
  5: "Brassage parfait",
  4: "Excellent",
  3: "Bon",
  2: "Correct",
  1: "À travailler",
};
