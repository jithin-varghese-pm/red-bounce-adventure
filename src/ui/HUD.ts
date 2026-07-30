import { COLORS } from '../game/constants.ts';
import { fillRoundRect } from './draw.ts';

/**
 * HUD - the in-play overlay: player name (top-left), ring counter (top-right)
 * and a pause button. Drawn in VIEW space. Owns the pause button rectangle so
 * the play scene can hit-test taps against it.
 */
export class HUD {
  readonly pause = { x: 0, y: 12, w: 46, h: 46 };

  layout(viewWidth: number): void {
    this.pause.x = viewWidth - this.pause.w - 14;
  }

  pauseContains(px: number, py: number): boolean {
    const p = this.pause;
    return px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    name: string,
    collected: number,
    total: number,
  ): void {
    // --- Player name (top-left) ---
    const label = name || 'Player';
    ctx.font = '600 20px "Segoe UI", system-ui, sans-serif';
    const nameW = ctx.measureText(label).width;
    fillRoundRect(ctx, 12, 12, nameW + 28, 40, 12, COLORS.hudPanel);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText(label, 26, 33);

    // --- Ring counter (top-right, left of the pause button) ---
    const ringText = `${collected}/${total}`;
    const panelW = 96;
    const panelX = this.pause.x - panelW - 10;
    fillRoundRect(ctx, panelX, 12, panelW, 40, 12, COLORS.hudPanel);
    // little ring glyph
    ctx.strokeStyle = collected >= total ? COLORS.ringDone : COLORS.ringOuter;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(panelX + 22, 32, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.hudText;
    ctx.font = '600 20px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(ringText, panelX + 40, 33);

    // --- Pause button ---
    fillRoundRect(ctx, this.pause.x, this.pause.y, this.pause.w, this.pause.h, 12, COLORS.hudPanel);
    ctx.fillStyle = COLORS.hudText;
    const cx = this.pause.x + this.pause.w / 2;
    const cy = this.pause.y + this.pause.h / 2;
    fillRoundRect(ctx, cx - 9, cy - 10, 6, 20, 2, COLORS.hudText);
    fillRoundRect(ctx, cx + 3, cy - 10, 6, 20, 2, COLORS.hudText);
  }
}
