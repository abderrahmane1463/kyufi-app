import { DIFFICULTY, ROUND_DURATION_MS } from "@/features/catch-game/engine/constants";
import { lerp, clamp } from "@/features/catch-game/engine/math";
import type { DifficultyProfile } from "@/features/catch-game/engine/types";

/**
 * Time-based difficulty ramp — smooth linear interpolation over the round
 * duration rather than hard tier jumps, so the game never has a jarring
 * "suddenly harder" moment. `level` (1..tierCount) is derived from the
 * same progress value purely for HUD display ("Niveau 3").
 */
export function getDifficultyProfile(elapsedMs: number): DifficultyProfile {
  const t = clamp(elapsedMs / ROUND_DURATION_MS, 0, 1);

  return {
    spawnIntervalMs: lerp(DIFFICULTY.spawnIntervalStartMs, DIFFICULTY.spawnIntervalEndMs, t),
    fallSpeed: lerp(DIFFICULTY.fallSpeedStart, DIFFICULTY.fallSpeedEnd, t),
    gravity: lerp(DIFFICULTY.gravityStart, DIFFICULTY.gravityEnd, t),
    badItemChance: lerp(DIFFICULTY.badItemChanceStart, DIFFICULTY.badItemChanceEnd, t),
    level: Math.min(DIFFICULTY.tierCount, 1 + Math.floor(t * DIFFICULTY.tierCount)),
  };
}
