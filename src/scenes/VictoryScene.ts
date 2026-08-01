import { Scene, type Services } from './Scene.ts';
import { Button } from '../ui/Button.ts';
import { centerText, fillRoundRect } from '../ui/draw.ts';
import { COLORS } from '../game/constants.ts';
import { formatTime } from '../utils/format.ts';
import { saveBestTime, loadBestTime } from '../utils/Storage.ts';

/**
 * VictoryScene - the win screen. Shows a congratulations line, the time taken
 * (and personal best), plus Play Again / Main Menu. Also fires a light burst
 * of confetti for a bit of celebration.
 */
export class VictoryScene extends Scene {
  private t = 0;
  private best: number | null = null;
  private confetti: Array<{ x: number; y: number; vx: number; vy: number; c: string }> = [];
  private btnAgain!: Button;
  private btnMenu!: Button;

  constructor(s: Services) {
    super(s);
  }

  override enter(): void {
    this.t = 0;
    saveBestTime(this.s.ctx.finalTimeMs);
    this.best = loadBestTime();
    this.spawnConfetti();
    this.layout();
  }

  override resize(): void {
    this.layout();
  }

  private layout(): void {
    const r = this.s.renderer;
    const w = r.viewWidth;
    const h = r.viewHeight;
    const bw = 240;
    const bx = (w - bw) / 2;
    const bh = Math.max(52, Math.round(r.touchMin()));
    this.btnAgain = new Button(bx, h / 2 + 44, bw, bh, 'Play Again', '#5cd18a');
    this.btnMenu = new Button(bx, h / 2 + 56 + bh, bw, bh, 'Main Menu', '#8a8fff');
  }

  private spawnConfetti(): void {
    const colors = ['#ff6b81', '#ffcf5c', '#5cd18a', '#5cd1ff', '#c471ff'];
    const w = this.s.renderer.viewWidth;
    this.confetti = [];
    for (let i = 0; i < 90; i++) {
      this.confetti.push({
        x: Math.random() * w,
        y: -Math.random() * 200,
        vx: (Math.random() - 0.5) * 60,
        vy: 60 + Math.random() * 120,
        c: colors[i % colors.length],
      });
    }
  }

  update(dt: number): void {
    this.t += dt;
    this.s.background.update(dt);
    const h = this.s.renderer.viewHeight;
    for (const p of this.confetti) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > h + 10) {
        p.y = -10;
        p.x = Math.random() * this.s.renderer.viewWidth;
      }
    }
  }

  render(): void {
    const { renderer, background } = this.s;
    const ctx = renderer.ctx;
    const w = renderer.viewWidth;
    const h = renderer.viewHeight;

    renderer.beginFrame();
    renderer.uiTransform();
    background.draw(ctx);

    // Confetti behind the panel.
    for (const p of this.confetti) {
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, 6, 10);
    }

    const pw = Math.min(460, w - 40);
    fillRoundRect(ctx, (w - pw) / 2, h / 2 - 170, pw, 340, 22, 'rgba(20,12,40,0.7)');

    centerText(ctx, 'Congratulations!', w / 2, h / 2 - 108, '800 42px "Segoe UI", sans-serif', COLORS.goal);
    centerText(
      ctx,
      'You reached the portal!',
      w / 2,
      h / 2 - 64,
      '500 22px "Segoe UI", sans-serif',
      'rgba(255,255,255,0.85)',
      false,
    );
    centerText(
      ctx,
      `Time taken:  ${formatTime(this.s.ctx.finalTimeMs)}`,
      w / 2,
      h / 2 - 24,
      '500 22px "Segoe UI", sans-serif',
      'rgba(255,255,255,0.9)',
      false,
    );
    if (this.best !== null) {
      centerText(
        ctx,
        `Best:  ${formatTime(this.best)}`,
        w / 2,
        h / 2 + 2,
        '400 18px "Segoe UI", sans-serif',
        'rgba(255,255,255,0.65)',
        false,
      );
    }

    this.btnAgain.draw(ctx);
    this.btnMenu.draw(ctx);
  }

  override pointerDown(_id: number, x: number, y: number): void {
    if (this.btnAgain.contains(x, y)) this.s.changeScene('play');
    else if (this.btnMenu.contains(x, y)) this.s.changeScene('landing');
  }
}
