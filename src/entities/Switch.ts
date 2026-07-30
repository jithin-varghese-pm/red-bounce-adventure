import { COLORS } from '../game/constants.ts';
import { roundRect } from './Platform.ts';
import type { Rect, SwitchDef } from '../game/types.ts';

const SWITCH_W = 40;
const SWITCH_H = 30;

/**
 * Switch - a lever the ball activates by touching. Once thrown it stays on
 * and opens the gate whose id it carries. Drawn as a rounded base with a
 * lever arm that swings from left (off) to right (on).
 */
export class Switch {
  readonly x: number;
  readonly y: number; // baseline the lever sits on
  readonly gateId: string;
  private on = false;
  private lever = 0; // 0 off -> 1 on

  constructor(def: SwitchDef) {
    this.x = def.x;
    this.y = def.y;
    this.gateId = def.gateId;
  }

  isOn(): boolean {
    return this.on;
  }

  /** Touch trigger area. */
  get triggerRect(): Rect {
    return { x: this.x - SWITCH_W / 2, y: this.y - SWITCH_H, w: SWITCH_W, h: SWITCH_H };
  }

  /** Returns true exactly once, on the frame it is first thrown. */
  activate(): boolean {
    if (this.on) return false;
    this.on = true;
    return true;
  }

  update(dt: number): void {
    const target = this.on ? 1 : 0;
    this.lever += (target - this.lever) * Math.min(1, dt * 12);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    // Base.
    roundRect(ctx, this.x - SWITCH_W / 2, this.y - 8, SWITCH_W, 10, 4);
    ctx.fillStyle = COLORS.switchOff;
    ctx.fill();

    // Lever arm swings from -0.7rad (off) to +0.7rad (on).
    const angle = -0.7 + this.lever * 1.4;
    ctx.save();
    ctx.translate(this.x, this.y - 6);
    ctx.rotate(angle);
    ctx.strokeStyle = this.on ? COLORS.switchOn : COLORS.switchOff;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -26);
    ctx.stroke();
    // Knob.
    ctx.beginPath();
    ctx.arc(0, -28, 7, 0, Math.PI * 2);
    ctx.fillStyle = this.on ? COLORS.switchOn : COLORS.ballShine;
    ctx.fill();
    ctx.restore();
  }
}
