import {
  ENTITY_RADIUS,
  ENTITY_SPAWN_X_PADDING,
  GOOD_VARIANT_WEIGHTS,
  ITEM_STYLES,
} from "@/features/catch-game/engine/constants";
import { randomRange, weightedPick } from "@/features/catch-game/engine/math";
import type { DifficultyProfile, FallingEntity, ItemVariant } from "@/features/catch-game/engine/types";

/**
 * Fixed-capacity entity pool — falling items are recycled (marked inactive
 * / reinitialized) instead of allocated and garbage-collected every spawn.
 * This is the single biggest lever for avoiding GC-pause frame drops in a
 * 60fps loop with continuous spawning.
 */
export class EntityPool {
  private pool: FallingEntity[];
  private nextId = 0;

  constructor(capacity: number) {
    this.pool = Array.from({ length: capacity }, () => this.blank());
  }

  private blank(): FallingEntity {
    return {
      id: -1,
      kind: "good",
      variant: "leaf-mint",
      position: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      radius: ENTITY_RADIUS,
      rotation: 0,
      rotationSpeed: 0,
      color: "#000000",
      active: false,
      value: 0,
      swayPhase: 0,
      swayAmplitude: 0,
    };
  }

  get active(): FallingEntity[] {
    return this.pool.filter((e) => e.active);
  }

  spawn(canvasWidth: number, difficulty: DifficultyProfile): FallingEntity | null {
    const slot = this.pool.find((e) => !e.active);
    if (!slot) return null; // pool exhausted — silently skip this spawn tick rather than growing unbounded

    const isBad = Math.random() < difficulty.badItemChance;
    const variant: ItemVariant = isBad ? "bug" : weightedPick(GOOD_VARIANT_WEIGHTS);
    const style = ITEM_STYLES[variant];

    slot.id = this.nextId++;
    slot.kind = isBad ? "bad" : "good";
    slot.variant = variant;
    slot.position.x = randomRange(ENTITY_SPAWN_X_PADDING, canvasWidth - ENTITY_SPAWN_X_PADDING);
    slot.position.y = -ENTITY_RADIUS * 2;
    slot.velocity.x = 0;
    slot.velocity.y = difficulty.fallSpeed * randomRange(0.9, 1.15);
    slot.radius = ENTITY_RADIUS * (isBad ? 0.85 : 1);
    slot.rotation = randomRange(0, Math.PI * 2);
    slot.rotationSpeed = randomRange(-1.5, 1.5);
    slot.color = style.color;
    slot.active = true;
    slot.value = style.value;
    slot.swayPhase = randomRange(0, Math.PI * 2);
    slot.swayAmplitude = randomRange(14, 34);

    return slot;
  }

  release(entity: FallingEntity): void {
    entity.active = false;
  }

  releaseAll(): void {
    for (const e of this.pool) e.active = false;
  }
}
