import { COLORS } from '../game/constants.ts';
import { roundRect } from './Platform.ts';
import type { GateDef, Rect } from '../game/types.ts';

/**
 * Gate - a solid barrier that blocks the path until its paired switch is
 * pulled. When opened it slides down into its housing over a short animation
 * and stops being collidable.
 */
export class Gate {
  readonly id: string;
  private readonly baseRect: Rect;
  private open = false;
  private anim = 0; // 0 closed -> 1 fully open

  constructor(def: GateDef) {
    this.id = def.id;
    this.baseRect = { x: def.x, y: def.y, w: def.w, h: def.h };
  }

  openGate(): void {
    this.open = true;
  }

  isOpen(): boolean {
    return this.open;
  }

  /** Collidable only while (mostly) closed. */
  get solidRect(): Rect | null {
    if (this.anim > 0.85) return null;
    const slide = this.baseRect.h * this.anim;
    return {
      x: this.baseRect.x,
      y: this.baseRect.y + slide,
      w: this.baseRect.w,
      h: this.baseRect.h - slide,
    };
  }

  update(dt: number): void {
    if (this.open && this.anim < 1) this.anim = Math.min(1, this.anim + dt * 1.6);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    const slide = this.baseRect.h * this.anim;
    const y = this.baseRect.y + slide;
    const h = this.baseRect.h - slide;
    if (h <= 1) return;

    // Housing posts on either side.
    ctx.fillStyle = COLORS.gateEdge;
    roundRect(ctx, this.baseRect.x - 4, this.baseRect.y - 6, 4, this.baseRect.h + 6, 2);
    ctx.fill();
    roundRect(
      ctx,
      this.baseRect.x + this.baseRect.w,
      this.baseRect.y - 6,
      4,
      this.baseRect.h + 6,
      2,
    );
    ctx.fill();

    // Bars.
    roundRect(ctx, this.baseRect.x, y, this.baseRect.w, h, 4);
    ctx.fillStyle = COLORS.gate;
    ctx.fill();
    ctx.strokeStyle = COLORS.gateEdge;
    ctx.lineWidth = 2;
    for (let by = y + 8; by < y + h - 4; by += 14) {
      ctx.beginPath();
      ctx.moveTo(this.baseRect.x + 3, by);
      ctx.lineTo(this.baseRect.x + this.baseRect.w - 3, by);
      ctx.stroke();
    }
  }
}
