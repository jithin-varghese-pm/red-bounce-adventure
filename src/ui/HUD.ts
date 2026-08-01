import { COLORS } from '../game/constants.ts';
import { fillRoundRect } from './draw.ts';

/**
 * HUD - the in-play overlay: player name (top-left), ring counter (top-right)
 * and a pause button. Drawn in VIEW space. Owns the pause button rectangle so
 * the play scene can hit-test taps against it.
 */
export class HUD {
  readonly pause = { x: 0, y: 12, w: 46, h: 46 };
  private top = 12;

  /**
   * Lay out the top-right cluster. `minSize` floors the pause button so it
   * stays tappable on small screens; `insetX`/`insetY` (already in VIEW units)
   * nudge it clear of a notch / status bar.
   */
  layout(viewWidth: number, minSize = 0, insetX = 0, insetY = 0): void {
    const size = Math.max(46, Math.round(minSize));
    this.pause.w = size;
    this.pause.h = size;
    this.top = 12 + insetY;
    this.pause.x = viewWidth - size - 14 - insetX;
    this.pause.y = this.top;
  }

  pauseContains(px: number, py: number): boolean {
    const p = this.pause;
    return px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    collected: number,
    total: number,
  ): void {
    ctx.textBaseline = 'middle';

    // --- Ring counter (top-right, left of the pause button) ---
    const ringText = `${collected}/${total}`;
    const panelW = 96;
    const panelX = this.pause.x - panelW - 10;
    const ty = this.top;
    fillRoundRect(ctx, panelX, ty, panelW, 40, 12, COLORS.hudPanel);
    // little ring glyph
    ctx.strokeStyle = collected >= total ? COLORS.ringDone : COLORS.ringOuter;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(panelX + 22, ty + 20, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.hudText;
    ctx.font = '600 20px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(ringText, panelX + 40, ty + 21);

    // --- Pause button ---
    fillRoundRect(ctx, this.pause.x, this.pause.y, this.pause.w, this.pause.h, 12, COLORS.hudPanel);
    ctx.fillStyle = COLORS.hudText;
    const cx = this.pause.x + this.pause.w / 2;
    const cy = this.pause.y + this.pause.h / 2;
    fillRoundRect(ctx, cx - 9, cy - 10, 6, 20, 2, COLORS.hudText);
    fillRoundRect(ctx, cx + 3, cy - 10, 6, 20, 2, COLORS.hudText);
  }
}
