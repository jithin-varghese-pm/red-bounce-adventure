import { COLORS, VIEW } from './constants.ts';

/**
 * Background - a soft vertical gradient sky with a couple of parallax hill
 * bands and drifting bubbles. Drawn in VIEW space (screen-fixed) with an
 * optional parallax offset derived from the camera so the world feels deep
 * without the background scrolling 1:1.
 */
export class Background {
  private t = 0;

  update(dt: number): void {
    this.t += dt;
  }

  draw(ctx: CanvasRenderingContext2D, cameraX = 0, cameraY = 0): void {
    const w = VIEW.width;
    const h = VIEW.height;

    // Sky gradient.
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, COLORS.skyTop);
    sky.addColorStop(1, COLORS.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Drifting bubbles.
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 14; i++) {
      const bx = ((i * 137 + this.t * 12) % (w + 80)) - 40;
      const by = (i * 73 + Math.sin(this.t * 0.4 + i) * 20) % h;
      const r = 6 + (i % 4) * 5;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Two parallax hill bands.
    this.hills(ctx, h * 0.72, '#3a2168', cameraX * 0.15, 120);
    this.hills(ctx, h * 0.82, '#2a1852', cameraX * 0.3, 90);

    void cameraY;
  }

  private hills(
    ctx: CanvasRenderingContext2D,
    baseY: number,
    color: string,
    offset: number,
    amp: number,
  ): void {
    const w = VIEW.width;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.height);
    const step = 60;
    for (let x = -offset % (step * 2) - step * 2; x <= w + step; x += step) {
      const y = baseY - Math.abs(Math.sin((x + offset) * 0.01)) * amp * 0.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
}
