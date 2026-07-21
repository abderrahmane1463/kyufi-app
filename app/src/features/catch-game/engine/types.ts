export interface Vector2 {
  x: number;
  y: number;
}

export type EntityKind = "good" | "bad";

/** Good items are stylized, brand-colored tea ingredients; the one bad item is a pesticide bug — "sans pesticides" made literal as the thing you dodge. */
export type ItemVariant = "leaf-mint" | "leaf-green" | "lemon" | "stick" | "bug";

export interface FallingEntity {
  id: number;
  kind: EntityKind;
  variant: ItemVariant;
  position: Vector2;
  velocity: Vector2;
  radius: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  active: boolean;
  /** Base point value before the combo multiplier is applied (0 for bad items). */
  value: number;
  /** Phase offset for the per-entity horizontal sway, so items don't all drift in lockstep. */
  swayPhase: number;
  swayAmplitude: number;
}

export interface CatcherState {
  /** Center x, in canvas logical (CSS) pixels. */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Particle {
  position: Vector2;
  velocity: Vector2;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  active: boolean;
}

export type GameStatus = "idle" | "running" | "paused" | "game-over";

export interface GameSnapshot {
  status: GameStatus;
  score: number;
  coins: number;
  combo: number;
  comboMultiplier: number;
  maxCombo: number;
  lives: number;
  maxLives: number;
  timeRemainingMs: number;
  itemsCaught: number;
  itemsMissed: number;
  badItemsHit: number;
  difficultyLevel: number;
}

export interface GameOverSummary {
  score: number;
  maxCombo: number;
  itemsCaught: number;
  itemsMissed: number;
  badItemsHit: number;
  durationMs: number;
  endReason: "timeout" | "lives-depleted";
}

export interface GameEngineEvents {
  onSnapshot?: (snapshot: GameSnapshot) => void;
  onCatch?: (entity: FallingEntity, comboMultiplier: number, pointsAwarded: number) => void;
  onMiss?: (entity: FallingEntity) => void;
  onBadHit?: (entity: FallingEntity) => void;
  onLifeLost?: (livesRemaining: number) => void;
  onComboMilestone?: (combo: number) => void;
  onComboBreak?: () => void;
  onGameOver?: (summary: GameOverSummary) => void;
}

export interface DifficultyProfile {
  spawnIntervalMs: number;
  fallSpeed: number;
  gravity: number;
  badItemChance: number;
  /** 1-based tier, purely for HUD display ("Niveau de difficulté 3"). */
  level: number;
}
