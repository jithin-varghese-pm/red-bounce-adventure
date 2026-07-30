import { COLORS } from '../game/constants.ts';
import type { RingDef } from '../game/types.ts';

export const RING_RADIUS = 20;

/**
 * Ring - a floating collectible. Bobs gently and spins; on pickup it plays a
 * short pop animation before disappearing. The play scene owns the "all
 * collected" gate logic; the ring only tracks its own state.
 */
export class Ring {
  readonly x: number;
  readonly y: number;
  collected = false;

  private t = Math.random() * Math.PI * 2; // random phase so they don't sync
  private pop = 0; // 0..1 pickup animation progress

  constructor(def: RingDef) {
    this.x = def.x;
    this.y = def.y;
  }

  /** World-space Y including the idle bob (used for pickup proximity). */
  get bobY(): number {
    return this.y + Math.sin(this.t) * 5;
  }

  collect(): void {
    if (!this.collected) {
      this.collected = true;
      this.pop = 0.0001;
    }
  }

  update(dt: number): void {
    this.t += dt * 2.2;
    if (this.pop > 0) this.pop = Math.min(1, this.pop + dt * 4);
  }

  /** True once the pickup pop finished and the ring can be dropped. */
  get finished(): boolean {
    return this.collected && this.pop >= 1;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.finished) return;
    const y = this.bobY;
    const spin = Math.abs(Math.cos(this.t * 0.8)); // fake 3D spin (x-squash)

    ctx.save();
    ctx.translate(this.x, y);
    if (this.pop > 0) {
      const s = 1 + this.pop * 0.8;
      ctx.globalAlpha = 1 - this.pop;
      ctx.scale(s, s);
    }
    ctx.scale(0.35 + spin * 0.65, 1);

    ctx.lineWidth = 6;
    ctx.strokeStyle = COLORS.ringOuter;
    ctx.beginPath();
    ctx.arc(0, 0, RING_RADIUS, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = COLORS.ringInner;
    ctx.beginPath();
    ctx.arc(0, 0, RING_RADIUS - 3.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
