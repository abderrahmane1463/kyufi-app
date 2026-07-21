import type { DifficultyProfile, FallingEntity } from "@/features/catch-game/engine/types";

/**
 * Deliberately bounded physics — this is a catch game, not a rigid-body
 * simulator. Each falling item integrates real velocity + gravity
 * (position += velocity·dt, velocity.y += gravity·dt) for a believable
 * accelerating fall, layered with a lightweight sine-wave horizontal sway
 * so items read as drifting leaves rather than falling rocks. All
 * per-frame math here is O(1) per entity — the perf budget is spent on
 * entity *count*, not per-entity complexity.
 */
export function stepEntityPhysics(
  entity: FallingEntity,
  dtSeconds: number,
  elapsedSeconds: number,
  difficulty: DifficultyProfile
): void {
  entity.velocity.y += difficulty.gravity * dtSeconds;
  entity.position.y += entity.velocity.y * dtSeconds;

  const sway = Math.sin(elapsedSeconds * 1.8 + entity.swayPhase) * entity.swayAmplitude;
  entity.position.x += sway * dtSeconds;

  entity.rotation += entity.rotationSpeed * dtSeconds;
}

/** Smoothly moves the catcher's actual x toward a target x (pointer/drag position) — critically-damped-feeling follow rather than an instant teleport, which reads as more physical and forgives jittery touch input. */
export function stepCatcherFollow(currentX: number, targetX: number, dtSeconds: number, smoothing: number): number {
  const t = 1 - Math.exp(-smoothing * dtSeconds);
  return currentX + (targetX - currentX) * t;
}
