import { Scene, type Services } from './Scene.ts';
import { COLORS } from '../game/constants.ts';
import { centerText } from '../ui/draw.ts';
import type { LandingForm } from '../components/LandingForm.ts';
import { savePlayerName } from '../utils/Storage.ts';

/**
 * LandingScene - the title screen. Canvas draws the animated background, the
 * "Red Bounce Adventure" title and a decorative bouncing ball; the HTML
 * LandingForm handles name entry and the Play button.
 */
export class LandingScene extends Scene {
  private t = 0;
  private ballY = 0;
  private ballVy = 0;

  constructor(
    s: Services,
    private form: LandingForm,
  ) {
    super(s);
  }

  override enter(): void {
    this.form.setOnPlay((name) => {
      savePlayerName(name);
      this.s.ctx.playerName = name;
      this.s.audio.unlock();
      this.s.audio.play('switch');
      this.s.changeScene('getready');
    });
    this.form.show();
    this.ballY = 0;
    this.ballVy = 0;
  }

  override exit(): void {
    this.form.hide();
  }

  update(dt: number): void {
    this.t += dt;
    this.s.background.update(dt);

    // Decorative bouncing ball above the title.
    this.ballVy += 900 * dt;
    this.ballY += this.ballVy * dt;
    const floor = 0;
    if (this.ballY > floor) {
      this.ballY = floor;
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

    // Decorative ball bouncing on an invisible line above the title.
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
    // shadow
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
  }
}
