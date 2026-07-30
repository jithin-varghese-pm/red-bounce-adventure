import { COLORS } from '../game/constants.ts';
import type { CheckpointDef, Rect } from '../game/types.ts';

/**
 * Checkpoint - a flag the ball touches to update its respawn point. Once
 * reached the flag raises and glows. Purely a respawn marker; it never blocks
 * movement.
 */
export class Checkpoint {
  readonly x: number;
  readonly y: number; // base of the pole
  private reached = false;
  private raise = 0; // flag-raise animation 0..1

  constructor(def: CheckpointDef) {
    this.x = def.x;
    this.y = def.y;
  }

  isReached(): boolean {
    return this.reached;
  }

  get triggerRect(): Rect {
    return { x: this.x - 12, y: this.y - 70, w: 40, h: 70 };
  }

  /** Returns true only on the frame it is first reached. */
  reach(): boolean {
    if (this.reached) return false;
    this.reached = true;
    return true;
  }

  update(dt: number): void {
    if (this.reached && this.raise < 1) this.raise = Math.min(1, this.raise + dt * 3);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    // Pole.
    ctx.strokeStyle = '#c9d2e8';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x, this.y - 66);
    ctx.stroke();

    // Flag rises from the bottom of the pole to the top when reached.
    const flagTop = this.y - 60 + (1 - this.raise) * 34;
    ctx.fillStyle = this.reached ? COLORS.checkpointOn : COLORS.checkpointOff;
    ctx.beginPath();
    ctx.moveTo(this.x + 2, flagTop);
    ctx.lineTo(this.x + 30, flagTop + 10);
    ctx.lineTo(this.x + 2, flagTop + 20);
    ctx.closePath();
    ctx.fill();

    if (this.reached) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = COLORS.checkpointOn;
      ctx.beginPath();
      ctx.arc(this.x, this.y - 66, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
