import { Scene } from './Scene.ts';
import { COLORS } from '../game/constants.ts';
import { centerText } from '../ui/draw.ts';
import { Button } from '../ui/Button.ts';

/**
 * LandingScene - the title screen. Canvas draws the animated background, the
 * "Red Bounce Adventure" title and a decorative bouncing ball, plus a single
 * Play button. There is no name entry: anyone can start straight away.
 */
export class LandingScene extends Scene {
  private t = 0;
  private ballY = 0;
  private ballVy = 0;
  private play!: Button;

  override enter(): void {
    this.ballY = 0;
    this.ballVy = 0;
    this.layout();
  }

  override resize(): void {
    this.layout();
  }

  private layout(): void {
    const r = this.s.renderer;
    const w = r.viewWidth;
    const h = r.viewHeight;
    const bw = 220;
    const bh = Math.max(60, Math.round(r.touchMin()));
    this.play = new Button((w - bw) / 2, h * 0.7, bw, bh, 'Play', COLORS.ballCore);
  }

  update(dt: number): void {
    this.t += dt;
    this.s.background.update(dt);

    // Decorative bouncing ball above the title.
    this.ballVy += 900 * dt;
    this.ballY += this.ballVy * dt;
    if (this.ballY > 0) {
      this.ballY = 0;
      this.ballVy = -Math.max(360, Math.abs(this.ballVy) * 0.86);
    }
  }

  render(): void {
    const { renderer, background } = this.s;
    const ctx = renderer.ctx;
    const w = renderer.viewWidth;

    renderer.beginFrame();
    renderer.uiTransform();
    background.draw(ctx);

    const cx = w / 2;

    // Decorative ball bouncing above the title.
    const bx = cx;
    const by = 150 + this.ballY;
    ctx.save();
    const grad = ctx.createRadialGradient(bx - 8, by - 10, 4, bx, by, 26);
    grad.addColorStop(0, COLORS.ballShine);
    grad.addColorStop(0.4, COLORS.ballCore);
    grad.addColorStop(1, COLORS.ballDark);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bx, by, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(bx, 182, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    centerText(ctx, 'Red Bounce', cx, 250, '800 58px "Segoe UI", system-ui, sans-serif', '#fff');
    centerText(ctx, 'Adventure', cx, 306, '800 52px "Segoe UI", system-ui, sans-serif', COLORS.ballCore);
    centerText(
      ctx,
      'a bouncing-ball tribute',
      cx,
      344,
      '400 18px "Segoe UI", system-ui, sans-serif',
      'rgba(255,255,255,0.7)',
      false,
    );

    this.play.draw(ctx);
  }

  override pointerDown(_id: number, x: number, y: number): void {
    if (this.play.contains(x, y)) {
      this.s.audio.unlock();
      this.s.audio.play('switch');
      this.s.changeScene('getready');
    }
  }
}
