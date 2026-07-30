import { COLORS } from '../game/constants.ts';
import type { GoalDef, Rect } from '../game/types.ts';

const GOAL_R = 40;

/**
 * Goal - the swirling exit portal. It stays dim until every ring is
 * collected, then lights up and becomes enterable. Touching an active portal
 * wins the level.
 */
export class Goal {
  readonly x: number;
  readonly y: number; // portal centre
  private t = 0;
  private active = false;

  constructor(def: GoalDef) {
    this.x = def.x;
    this.y = def.y - GOAL_R; // def.y is the ground line; lift the centre up
  }

  setActive(active: boolean): void {
    this.active = active;
  }

  isActive(): boolean {
    return this.active;
  }

  get triggerRect(): Rect {
    return { x: this.x - GOAL_R * 0.7, y: this.y - GOAL_R, w: GOAL_R * 1.4, h: GOAL_R * 2 };
  }

  update(dt: number): void {
    this.t += dt;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.x, this.y);

    const glow = this.active ? 1 : 0.28;
    // Outer halo.
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, GOAL_R + 8);
    grad.addColorStop(0, COLORS.goalCore);
    grad.addColorStop(1, 'rgba(255,122,224,0)');
    ctx.globalAlpha = glow;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, GOAL_R + 8, 0, Math.PI * 2);
    ctx.fill();

    // Swirling spokes.
    ctx.globalAlpha = this.active ? 0.9 : 0.4;
    ctx.strokeStyle = COLORS.goal;
    ctx.lineWidth = 4;
    const spokes = 5;
    for (let i = 0; i < spokes; i++) {
      const a = this.t * (this.active ? 2.4 : 1) + (i / spokes) * Math.PI * 2;
      ctx.beginPath();
      for (let s = 0; s <= 1; s += 0.1) {
        const rr = s * GOAL_R;
        const aa = a + s * 3;
        const px = Math.cos(aa) * rr;
        const py = Math.sin(aa) * rr;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Bright core.
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.active ? COLORS.goalCore : '#7a6a8f';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
