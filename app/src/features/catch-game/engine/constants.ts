import { BRAND_COLORS } from "@/lib/constants/brand";
import type { ItemVariant } from "@/features/catch-game/engine/types";

// ── Round setup ──────────────────────────────────────────────────────────
export const ROUND_DURATION_MS = 60_000;
export const MAX_LIVES = 3;
export const COUNTDOWN_MS = 3_000;

// ── Catcher ──────────────────────────────────────────────────────────────
export const CATCHER_WIDTH = 92;
export const CATCHER_HEIGHT = 40;
export const CATCHER_Y_OFFSET = 64; // distance from bottom of canvas
export const CATCHER_MOVE_SMOOTHING = 18; // higher = snappier follow of pointer/drag target

// ── Falling entities ─────────────────────────────────────────────────────
export const ENTITY_RADIUS = 20;
export const ENTITY_SPAWN_X_PADDING = 32;

// ── Difficulty curve (interpolated 0→1 over ROUND_DURATION_MS) ───────────
export const DIFFICULTY = {
  spawnIntervalStartMs: 1050,
  spawnIntervalEndMs: 420,
  fallSpeedStart: 130, // px/s
  fallSpeedEnd: 360,
  gravityStart: 35, // px/s^2, subtle downward acceleration layered on base fall speed
  gravityEnd: 95,
  badItemChanceStart: 0.14,
  badItemChanceEnd: 0.36,
  tierCount: 5,
};

// ── Combo ────────────────────────────────────────────────────────────────
export const COMBO_CATCHES_PER_TIER = 3;
export const MAX_COMBO_MULTIPLIER = 5;
export const BASE_CATCH_VALUE = 10;

// ── Particles ────────────────────────────────────────────────────────────
export const PARTICLE_POOL_SIZE = 160;
export const CATCH_PARTICLE_COUNT = 10;
export const BAD_HIT_PARTICLE_COUNT = 14;
export const MILESTONE_PARTICLE_COUNT = 28;

// ── Visuals per item variant ─────────────────────────────────────────────
export const ITEM_STYLES: Record<ItemVariant, { color: string; value: number }> = {
  "leaf-mint": { color: BRAND_COLORS.pine, value: BASE_CATCH_VALUE },
  "leaf-green": { color: BRAND_COLORS.lime, value: BASE_CATCH_VALUE },
  lemon: { color: BRAND_COLORS.yellow, value: BASE_CATCH_VALUE * 1.5 },
  stick: { color: BRAND_COLORS.raspberry, value: BASE_CATCH_VALUE * 2 },
  bug: { color: "#2a1a0a", value: 0 },
};

export const GOOD_VARIANTS: ItemVariant[] = ["leaf-mint", "leaf-green", "lemon", "stick"];
/** Weighting for which good variant spawns — sticks/lemon are rarer & worth more. */
export const GOOD_VARIANT_WEIGHTS: Record<Exclude<ItemVariant, "bug">, number> = {
  "leaf-mint": 0.4,
  "leaf-green": 0.32,
  lemon: 0.18,
  stick: 0.1,
};
