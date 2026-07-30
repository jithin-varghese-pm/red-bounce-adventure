import { COLORS } from '../game/constants.ts';
import type { Rect, SpikeDef } from '../game/types.ts';

export const SPIKE_SIZE = 26; // width of one tooth
export const SPIKE_HEIGHT = 24;

/**
 * Spikes - a row of triangular teeth that sit on a surface. Touching them is
 * lethal. The hazard rectangle is kept a little smaller than the visual teeth
 * so a grazing bounce off the tip feels fair rather than punishing.
 */
export class Spikes {
  readonly x: number;
  readonly y: number; // baseline (teeth point upward from here)
  readonly count: number;

  constructor(def: SpikeDef) {
    this.x = def.x;
    this.y = def.y;
    this.count = def.count;
  }

  /** Forgiving hazard band (inset from the drawn triangles). */
  get hazardRect(): Rect {
    return {
      x: this.x + 4,
      y: this.y - SPIKE_HEIGHT + 8,
      w: this.count * SPIKE_SIZE - 8,
      h: SPIKE_HEIGHT - 6,
    };
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (let i = 0; i < this.count; i++) {
      const bx = this.x + i * SPIKE_SIZE;
      ctx.beginPath();
      ctx.moveTo(bx, this.y);
      ctx.lineTo(bx + SPIKE_SIZE / 2, this.y - SPIKE_HEIGHT);
      ctx.lineTo(bx + SPIKE_SIZE, this.y);
      ctx.closePath();
      ctx.fillStyle = COLORS.spike;
      ctx.fill();
      ctx.strokeStyle = COLORS.spikeEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
}
