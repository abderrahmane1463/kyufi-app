import { ComboTracker } from "@/features/catch-game/engine/combo";
import {
  BAD_HIT_PARTICLE_COUNT,
  CATCHER_MOVE_SMOOTHING,
  CATCH_PARTICLE_COUNT,
  MAX_LIVES,
  MILESTONE_PARTICLE_COUNT,
  ROUND_DURATION_MS,
} from "@/features/catch-game/engine/constants";
import { getDifficultyProfile } from "@/features/catch-game/engine/difficulty";
import { hasFallenPast, isCatcherOverlapping } from "@/features/catch-game/engine/collision";
import { ParticleSystem } from "@/features/catch-game/engine/particles";
import { stepCatcherFollow, stepEntityPhysics } from "@/features/catch-game/engine/physics";
import {
  clearFrame,
  createInitialCatcher,
  drawBackground,
  drawCatcher,
  drawEntity,
  drawParticle,
  resizeCanvasForDpr,
} from "@/features/catch-game/engine/renderer";
import { EntityPool } from "@/features/catch-game/engine/spawner";
import type {
  CatcherState,
  FallingEntity,
  GameEngineEvents,
  GameSnapshot,
  GameStatus,
} from "@/features/catch-game/engine/types";

const MAX_FRAME_DT_MS = 50; // clamps the delta after a backgrounded-tab resume so entities don't teleport in one giant catch-up step
const CATCHER_HIT_FLASH_MS = 180;

/**
 * The whole game lives here, outside React entirely. A single
 * requestAnimationFrame loop owns update + render; React only ever
 * mounts a canvas, forwards pointer input, and subscribes to
 * `onSnapshot` for HUD numbers (throttled — see use-game-engine.ts). This
 * separation is what makes 60fps achievable: none of the per-frame work
 * below goes through React's render/reconciliation cycle.
 */
export class CatchGameEngine {
  private ctx: CanvasRenderingContext2D | null = null;
  private canvasWidth = 0;
  private canvasHeight = 0;

  private entityPool = new EntityPool(40);
  private particles = new ParticleSystem();
  private combo = new ComboTracker();
  private catcher: CatcherState = { x: 0, y: 0, width: 0, height: 0 };
  private catcherTargetX = 0;
  private catcherFlashUntil = 0;

  private status: GameStatus = "idle";
  private rafHandle: number | null = null;
  private lastFrameTime = 0;
  private elapsedMs = 0;
  private timeSinceLastSpawn = 0;

  private score = 0;
  private lives = MAX_LIVES;
  private itemsCaught = 0;
  private itemsMissed = 0;
  private badItemsHit = 0;

  constructor(private events: GameEngineEvents) {}

  // ── Lifecycle ────────────────────────────────────────────────────────

  attachCanvas(canvas: HTMLCanvasElement, cssWidth: number, cssHeight: number): void {
    this.ctx = resizeCanvasForDpr(canvas, cssWidth, cssHeight);
    this.canvasWidth = cssWidth;
    this.canvasHeight = cssHeight;
    this.catcher = createInitialCatcher(cssWidth, cssHeight);
    this.catcherTargetX = this.catcher.x;
  }

  resize(canvas: HTMLCanvasElement, cssWidth: number, cssHeight: number): void {
    this.ctx = resizeCanvasForDpr(canvas, cssWidth, cssHeight);
    this.canvasWidth = cssWidth;
    this.canvasHeight = cssHeight;
    this.catcher.y = cssHeight - (this.canvasHeight - this.catcher.y); // keep relative offset from bottom stable
    this.catcher.x = Math.min(this.catcher.x, cssWidth);
  }

  start(): void {
    this.reset();
    this.status = "running";
    this.lastFrameTime = performance.now();
    this.loop(this.lastFrameTime);
  }

  pause(): void {
    if (this.status !== "running") return;
    this.status = "paused";
    if (this.rafHandle !== null) cancelAnimationFrame(this.rafHandle);
    this.emitSnapshot();
  }

  resume(): void {
    if (this.status !== "paused") return;
    this.status = "running";
    this.lastFrameTime = performance.now();
    this.loop(this.lastFrameTime);
  }

  destroy(): void {
    if (this.rafHandle !== null) cancelAnimationFrame(this.rafHandle);
    this.rafHandle = null;
  }

  setCatcherTarget(cssX: number): void {
    this.catcherTargetX = Math.max(this.catcher.width / 2, Math.min(this.canvasWidth - this.catcher.width / 2, cssX));
  }

  private reset(): void {
    this.entityPool.releaseAll();
    this.particles.clear();
    this.combo.reset();
    this.elapsedMs = 0;
    this.timeSinceLastSpawn = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.itemsCaught = 0;
    this.itemsMissed = 0;
    this.badItemsHit = 0;
    this.catcher = createInitialCatcher(this.canvasWidth, this.canvasHeight);
    this.catcherTargetX = this.catcher.x;
  }

  // ── Main loop ────────────────────────────────────────────────────────

  private loop = (now: number): void => {
    if (this.status !== "running") return;

    const rawDtMs = now - this.lastFrameTime;
    this.lastFrameTime = now;
    const dtMs = Math.min(rawDtMs, MAX_FRAME_DT_MS);
    const dt = dtMs / 1000;

    this.update(dt, dtMs);
    this.render();

    this.rafHandle = requestAnimationFrame(this.loop);
  };

  private update(dt: number, dtMs: number): void {
    this.elapsedMs += dtMs;

    const difficulty = getDifficultyProfile(this.elapsedMs);

    // Catcher follows pointer/drag target with critically-damped smoothing, not a 1:1 teleport.
    this.catcher.x = stepCatcherFollow(this.catcher.x, this.catcherTargetX, dt, CATCHER_MOVE_SMOOTHING);

    // Spawn
    this.timeSinceLastSpawn += dtMs;
    if (this.timeSinceLastSpawn >= difficulty.spawnIntervalMs) {
      this.timeSinceLastSpawn = 0;
      this.entityPool.spawn(this.canvasWidth, difficulty);
    }

    // Physics + collision for every active entity
    for (const entity of this.entityPool.active) {
      stepEntityPhysics(entity, dt, this.elapsedMs / 1000, difficulty);

      if (isCatcherOverlapping(entity, this.catcher)) {
        this.handleCatch(entity);
        continue;
      }

      if (hasFallenPast(entity, this.catcher)) {
        this.handleMiss(entity);
      }
    }

    this.particles.step(dt);

    // Round end conditions
    if (this.lives <= 0) {
      this.endRound("lives-depleted");
      return;
    }
    if (this.elapsedMs >= ROUND_DURATION_MS) {
      this.endRound("timeout");
      return;
    }

    this.emitSnapshot();
  }

  private handleCatch(entity: FallingEntity): void {
    this.entityPool.release(entity);

    if (entity.kind === "bad") {
      this.badItemsHit += 1;
      this.lives -= 1;
      this.combo.reset();
      this.catcherFlashUntil = performance.now() + CATCHER_HIT_FLASH_MS;
      this.particles.burst(entity.position.x, entity.position.y, entity.color, BAD_HIT_PARTICLE_COUNT, {
        speed: [60, 200],
      });
      this.events.onBadHit?.(entity);
      this.events.onLifeLost?.(this.lives);
      this.events.onComboBreak?.();
      return;
    }

    const { multiplier, tierJustIncreased } = this.combo.registerCatch();
    const pointsAwarded = Math.round(entity.value * multiplier);
    this.score += pointsAwarded;
    this.itemsCaught += 1;

    this.particles.burst(entity.position.x, entity.position.y, entity.color, CATCH_PARTICLE_COUNT);
    if (tierJustIncreased) {
      this.particles.burst(this.catcher.x, this.catcher.y, "#ffd735", MILESTONE_PARTICLE_COUNT, {
        speed: [80, 240],
        life: [0.5, 1.1],
      });
      this.events.onComboMilestone?.(this.combo.combo);
    }

    this.events.onCatch?.(entity, multiplier, pointsAwarded);
  }

  private handleMiss(entity: FallingEntity): void {
    this.entityPool.release(entity);
    if (entity.kind !== "good") return; // a bad item falling off-screen uncaught is a non-event, not a miss
    this.itemsMissed += 1;
    this.combo.reset();
    this.events.onMiss?.(entity);
    this.events.onComboBreak?.();
  }

  private endRound(reason: "timeout" | "lives-depleted"): void {
    this.status = "game-over";
    if (this.rafHandle !== null) cancelAnimationFrame(this.rafHandle);
    this.emitSnapshot();
    this.events.onGameOver?.({
      score: this.score,
      maxCombo: this.combo.maxCombo,
      itemsCaught: this.itemsCaught,
      itemsMissed: this.itemsMissed,
      badItemsHit: this.badItemsHit,
      durationMs: this.elapsedMs,
      endReason: reason,
    });
  }

  // ── Rendering ────────────────────────────────────────────────────────

  private render(): void {
    if (!this.ctx) return;
    clearFrame(this.ctx, this.canvasWidth, this.canvasHeight);
    drawBackground(this.ctx, this.canvasWidth, this.canvasHeight);

    for (const entity of this.entityPool.active) {
      drawEntity(this.ctx, entity);
    }
    for (const particle of this.particles.active) {
      drawParticle(this.ctx, particle);
    }

    drawCatcher(this.ctx, this.catcher, performance.now() < this.catcherFlashUntil);
  }

  // ── Snapshot (throttled by the caller, not here — see use-game-engine.ts) ──

  private emitSnapshot(): void {
    const difficulty = getDifficultyProfile(this.elapsedMs);
    const snapshot: GameSnapshot = {
      status: this.status,
      score: this.score,
      coins: this.score,
      combo: this.combo.combo,
      comboMultiplier: this.combo.multiplier,
      maxCombo: this.combo.maxCombo,
      lives: this.lives,
      maxLives: MAX_LIVES,
      timeRemainingMs: Math.max(0, ROUND_DURATION_MS - this.elapsedMs),
      itemsCaught: this.itemsCaught,
      itemsMissed: this.itemsMissed,
      badItemsHit: this.badItemsHit,
      difficultyLevel: difficulty.level,
    };
    this.events.onSnapshot?.(snapshot);
  }
}
