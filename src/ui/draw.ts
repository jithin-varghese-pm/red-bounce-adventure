import { roundRect } from '../entities/Platform.ts';

/** Reusable canvas drawing helpers for HUD / menu chrome (VIEW space). */

export function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
): void {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Centered text with an optional soft shadow. */
export function centerText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  shadow = true,
): void {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (shadow) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillText(text, x + 2, y + 3);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** A translucent full-screen scrim used behind modal menus. */
export function scrim(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha = 0.55,
): void {
  ctx.fillStyle = `rgba(14, 8, 32, ${alpha})`;
  ctx.fillRect(0, 0, w, h);
}
