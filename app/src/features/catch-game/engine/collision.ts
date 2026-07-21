import type { CatcherState, FallingEntity } from "@/features/catch-game/engine/types";

/**
 * Circle (falling entity) vs. rounded-rect (catcher) overlap test. Cheap
 * clamp-based approach (closest-point-on-rect to circle-center), which is
 * the standard O(1) technique here — no need for full SAT/polygon
 * collision for two simple convex shapes.
 */
export function isCatcherOverlapping(entity: FallingEntity, catcher: CatcherState): boolean {
  const halfW = catcher.width / 2;
  const halfH = catcher.height / 2;
  const left = catcher.x - halfW;
  const right = catcher.x + halfW;
  const top = catcher.y - halfH;
  const bottom = catcher.y + halfH;

  const closestX = Math.max(left, Math.min(entity.position.x, right));
  const closestY = Math.max(top, Math.min(entity.position.y, bottom));

  const dx = entity.position.x - closestX;
  const dy = entity.position.y - closestY;
  return dx * dx + dy * dy <= entity.radius * entity.radius;
}

/** True once an entity has fully fallen past the catcher's band without being caught. */
export function hasFallenPast(entity: FallingEntity, catcher: CatcherState): boolean {
  return entity.position.y - entity.radius > catcher.y + catcher.height / 2;
}
