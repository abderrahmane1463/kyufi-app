import { PARTICLE_POOL_SIZE } from "@/features/catch-game/engine/constants";
import { randomRange } from "@/features/catch-game/engine/math";
import type { Particle } from "@/features/catch-game/engine/types";

/**
 * Fixed-capacity, object-pooled particle system — same GC-avoidance
 * reasoning as EntityPool. A burst of 10–28 particles fires on every
 * catch/hit/milestone; without pooling that's a fresh allocation storm
 * every second or two, which is exactly the kind of thing that causes
 * visible frame drops on mid-range mobile GPUs/CPUs.
 */
export class ParticleSystem {
  private pool: Particle[];

  constructor(capacity: number = PARTICLE_POOL_SIZE) {
    this.pool = Array.from({ length: capacity }, () => ({
      position: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      life: 0,
      maxLife: 1,
      color: "#ffffff",
      size: 4,
      active: false,
    }));
  }

  get active(): Particle[] {
    return this.pool.filter((p) => p.active);
  }

  burst(x: number, y: number, color: string, count: number, options?: { speed?: [number, number]; size?: [number, number]; life?: [number, number] }): void {
    const speedRange = options?.speed ?? [40, 180];
    const sizeRange = options?.size ?? [2, 5];
    const lifeRange = options?.life ?? [0.4, 0.9];

    let spawned = 0;
    for (const p of this.pool) {
      if (spawned >= count) break;
      if (p.active) continue;

      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(...speedRange);
      p.position.x = x;
      p.position.y = y;
      p.velocity.x = Math.cos(angle) * speed;
      p.velocity.y = Math.sin(angle) * speed - 60; // slight upward bias so bursts feel "lively" rather than only falling
      p.life = randomRange(...lifeRange);
      p.maxLife = p.life;
      p.color = color;
      p.size = randomRange(...sizeRange);
      p.active = true;
      spawned++;
    }
  }

  step(dtSeconds: number): void {
    for (const p of this.pool) {
      if (!p.active) continue;
      p.life -= dtSeconds;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.velocity.y += 220 * dtSeconds; // gentle gravity so particles arc down and fade, not fly forever
      p.position.x += p.velocity.x * dtSeconds;
      p.position.y += p.velocity.y * dtSeconds;
    }
  }

  clear(): void {
    for (const p of this.pool) p.active = false;
  }
}
