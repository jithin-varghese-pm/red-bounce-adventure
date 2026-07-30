import { Scene } from './Scene.ts';
import { centerText } from '../ui/draw.ts';
import { COLORS } from '../game/constants.ts';

/**
 * GetReadyScene - shows "Good luck, <name>" for two seconds, then hands off to
 * the play scene. Purely a timed transition; no input.
 */
export class GetReadyScene extends Scene {
  private t = 0;
  private readonly duration = 2; // seconds, per spec

  override enter(): void {
    this.t = 0;
  }

  update(dt: number): void {
    this.t += dt;
    this.s.background.update(dt);
    if (this.t >= this.duration) this.s.changeScene('play');
  }

  render(): void {
    const { renderer, background } = this.s;
    const ctx = renderer.ctx;
    const w = renderer.viewWidth;
    const h = renderer.viewHeight;

    renderer.beginFrame();
    renderer.uiTransform();
    background.draw(ctx);

    // Gentle pop-in scale for the message.
    const p = Math.min(1, this.t / 0.4);
    const scale = 0.85 + p * 0.15;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);
    centerText(ctx, 'Good luck!', 0, -22, '800 56px "Segoe UI", system-ui, sans-serif', COLORS.ballCore);
    centerText(
      ctx,
      'Get ready...',
      0,
      34,
      '400 24px "Segoe UI", system-ui, sans-serif',
      'rgba(255,255,255,0.85)',
      false,
    );
    ctx.restore();
  }
}
