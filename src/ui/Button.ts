import { fillRoundRect, centerText } from './draw.ts';

/**
 * Button - a rounded, tappable rectangle drawn in VIEW space with built-in
 * hit-testing. Menus create Buttons and ask contains() during pointer events.
 */
export class Button {
  constructor(
    public x: number,
    public y: number,
    public w: number,
    public h: number,
    public label: string,
    public color = '#ff4d6d',
    public textColor = '#ffffff',
  ) {}

  contains(px: number, py: number): boolean {
    return (
      px >= this.x && px <= this.x + this.w && py >= this.y && py <= this.y + this.h
    );
  }

  draw(ctx: CanvasRenderingContext2D, hovered = false): void {
    // Drop shadow.
    fillRoundRect(ctx, this.x, this.y + 3, this.w, this.h, 14, 'rgba(0,0,0,0.35)');
    // Body (slightly brighter when hovered/pressed).
    fillRoundRect(
      ctx,
      this.x,
      this.y,
      this.w,
      this.h,
      14,
      hovered ? lighten(this.color) : this.color,
    );
    // Top gloss.
    fillRoundRect(
      ctx,
      this.x + 4,
      this.y + 3,
      this.w - 8,
      this.h * 0.42,
      10,
      'rgba(255,255,255,0.18)',
    );
    centerText(
      ctx,
      this.label,
      this.x + this.w / 2,
      this.y + this.h / 2,
      '600 22px "Segoe UI", system-ui, sans-serif',
      this.textColor,
      false,
    );
  }
}

/** Naive hex lighten for the hover state. */
function lighten(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const r = Math.min(255, ((n >> 16) & 255) + 28);
  const g = Math.min(255, ((n >> 8) & 255) + 28);
  const b = Math.min(255, (n & 255) + 28);
  return `rgb(${r},${g},${b})`;
}
