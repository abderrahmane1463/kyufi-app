import { BRAND_COLORS } from "@/lib/constants/brand";
import { CATCHER_HEIGHT, CATCHER_WIDTH, CATCHER_Y_OFFSET } from "@/features/catch-game/engine/constants";
import type { CatcherState, FallingEntity, Particle } from "@/features/catch-game/engine/types";

/**
 * All drawing is vector paths (no image decode/draw cost), which keeps
 * the render side of the frame budget cheap and predictable regardless of
 * how many entities are on screen — the same reasoning as the pooling on
 * the update side. Every draw function takes a plain 2D context and plain
 * data; nothing here holds engine state, so it's trivially testable and
 * has zero React/DOM coupling.
 */

export function resizeCanvasForDpr(canvas: HTMLCanvasElement, cssWidth: number, cssHeight: number): CanvasRenderingContext2D {
  const dpr = Math.min(window.devicePixelRatio || 1, 2); // capped at 2x — a 3x/4x backing store on a big phone is pure fill-rate waste for this art style
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function clearFrame(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.clearRect(0, 0, width, height);
}

export function drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#f4f9f6");
  gradient.addColorStop(1, "#e4f0e9");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

export function drawEntity(ctx: CanvasRenderingContext2D, entity: FallingEntity): void {
  ctx.save();
  ctx.translate(entity.position.x, entity.position.y);
  ctx.rotate(entity.rotation);

  switch (entity.variant) {
    case "leaf-mint":
    case "leaf-green":
      drawLeafShape(ctx, entity.radius, entity.color);
      break;
    case "lemon":
      drawLemonShape(ctx, entity.radius, entity.color);
      break;
    case "stick":
      drawStickShape(ctx, entity.radius, entity.color);
      break;
    case "bug":
      drawBugShape(ctx, entity.radius);
      break;
  }

  ctx.restore();
}

function drawLeafShape(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 1.1, 0, 0, r);
  ctx.quadraticCurveTo(-r * 1.1, 0, 0, -r);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = Math.max(1, r * 0.08);
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.8);
  ctx.lineTo(0, r * 0.8);
  ctx.stroke();
}

function drawLemonShape(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = Math.max(1, r * 0.06);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * r * 0.85, Math.sin(angle) * r * 0.85);
    ctx.stroke();
  }
}

function drawStickShape(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  const w = r * 0.7;
  const h = r * 2.1;
  ctx.fillStyle = color;
  const radius = w / 2;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, radius);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillRect(-w / 2 + w * 0.2, -h / 2 + h * 0.15, w * 0.18, h * 0.7);
}

function drawBugShape(ctx: CanvasRenderingContext2D, r: number): void {
  ctx.fillStyle = BRAND_COLORS.black;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
  ctx.fill();

  // spiky outline reads as "hazard" at a glance, distinct from the soft leaf/fruit shapes
  ctx.strokeStyle = "#1a0f05";
  ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const inner = r * 0.85;
    const outer = r * 1.15;
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
  }
  ctx.stroke();

  ctx.fillStyle = BRAND_COLORS.red;
  ctx.beginPath();
  ctx.arc(-r * 0.28, -r * 0.15, r * 0.14, 0, Math.PI * 2);
  ctx.arc(r * 0.28, -r * 0.15, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
}

export function drawCatcher(ctx: CanvasRenderingContext2D, catcher: CatcherState, isFlashing: boolean): void {
  const w = catcher.width;
  const h = catcher.height;
  const x = catcher.x - w / 2;
  const y = catcher.y - h / 2;

  ctx.save();
  ctx.fillStyle = isFlashing ? BRAND_COLORS.red : BRAND_COLORS.pine;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;

  // Trapezoid cup silhouette — wider at the rim (top) than the base, per a real glass/cup.
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w * 0.82, y + h);
  ctx.lineTo(x + w * 0.18, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(x + w * 0.22, y + h * 0.15, w * 0.12, h * 0.6);
  ctx.restore();
}

export function drawParticle(ctx: CanvasRenderingContext2D, p: Particle): void {
  const alpha = Math.max(0, p.life / p.maxLife);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.position.x, p.position.y, p.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createInitialCatcher(canvasWidth: number, canvasHeight: number): CatcherState {
  return {
    x: canvasWidth / 2,
    y: canvasHeight - CATCHER_Y_OFFSET,
    width: CATCHER_WIDTH,
    height: CATCHER_HEIGHT,
  };
}
