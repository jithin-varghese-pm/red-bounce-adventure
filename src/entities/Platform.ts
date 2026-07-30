import { COLORS, PHYSICS } from '../game/constants.ts';
import type { PlatformDef, Rect } from '../game/types.ts';

/**
 * Platform
 * --------
 * One class covers the three authored kinds:
 *  - static:  never moves.
 *  - moving:  oscillates between its base and (base + move) on a sine wave.
 *  - falling: solid until the ball rests on it, then shakes briefly and
 *             drops away under gravity.
 *
 * `deltaX/deltaY` expose how far the surface moved this frame so the play
 * scene can carry a ball that is standing on it.
 */
export class Platform {
  x: number;
  y: number;
  readonly w: number;
  readonly h: number;
  readonly kind: PlatformDef['kind'];

  deltaX = 0;
  deltaY = 0;

  // moving
  private baseX: number;
  private baseY: number;
  private readonly moveX: number;
  private readonly moveY: number;
  private readonly period: number;
  private t = 0;

  // falling
  private fallState: 'idle' | 'shaking' | 'falling' = 'idle';
  private fallTimer = 0;
  private fallVel = 0;
  active = true; // becomes false once it has dropped out of the world

  constructor(def: PlatformDef) {
    this.x = def.x;
    this.y = def.y;
    this.w = def.w;
    this.h = def.h;
    this.kind = def.kind;
    this.baseX = def.x;
    this.baseY = def.y;
    this.moveX = def.moveX ?? 0;
    this.moveY = def.moveY ?? 0;
    this.period = def.period ?? 3;
  }

  get rect(): Rect {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  /** Ask a falling platform to begin its collapse (idempotent). */
  triggerFall(): void {
    if (this.kind === 'falling' && this.fallState === 'idle') {
      this.fallState = 'shaking';
      this.fallTimer = 0.45;
    }
  }

  update(dt: number, worldHeight: number): void {
    const prevX = this.x;
    const prevY = this.y;

    if (this.kind === 'moving') {
      this.t += dt;
      const phase = (Math.sin((this.t / this.period) * Math.PI * 2) + 1) / 2;
      this.x = this.baseX + this.moveX * phase;
      this.y = this.baseY + this.moveY * phase;
    } else if (this.kind === 'falling') {
      if (this.fallState === 'shaking') {
        this.fallTimer -= dt;
        if (this.fallTimer <= 0) this.fallState = 'falling';
      } else if (this.fallState === 'falling') {
        this.fallVel += PHYSICS.gravity * 0.9 * dt;
        this.y += this.fallVel * dt;
        if (this.y > worldHeight + 200) this.active = false;
      }
    }

    this.deltaX = this.x - prevX;
    this.deltaY = this.y - prevY;
  }

  /** A small visual jitter while a falling platform is about to collapse. */
  private shakeOffset(): number {
    if (this.fallState !== 'shaking') return 0;
    return Math.sin(this.fallTimer * 60) * 2;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    const [fill, edge] =
      this.kind === 'moving'
        ? [COLORS.platformMoving, COLORS.platformMovingEdge]
        : this.kind === 'falling'
          ? [COLORS.platformFalling, COLORS.platformFallingEdge]
          : [COLORS.platform, COLORS.platformEdge];

    const ox = this.shakeOffset();
    const r = Math.min(10, this.h / 2);
    roundRect(ctx, this.x + ox, this.y, this.w, this.h, r);
    ctx.fillStyle = edge;
    ctx.fill();
    // Top highlight band gives a soft rounded, glossy look.
    roundRect(ctx, this.x + ox, this.y, this.w, this.h - 5, r);
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

/** Utility: trace a rounded rectangle path (does not fill/stroke). */
export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
