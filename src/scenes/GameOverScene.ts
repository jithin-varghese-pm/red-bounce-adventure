import { Scene, type Services } from './Scene.ts';
import { Button } from '../ui/Button.ts';
import { centerText, fillRoundRect } from '../ui/draw.ts';

/**
 * GameOverScene - shown when the player runs out of lives. Offers Restart
 * (a fresh run of the level) or Main Menu.
 */
export class GameOverScene extends Scene {
  private t = 0;
  private btnRestart!: Button;
  private btnMenu!: Button;

  constructor(s: Services) {
    super(s);
  }

  override enter(): void {
    this.t = 0;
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
    this.btnRestart = new Button(bx, h / 2 + 20, bw, bh, 'Restart', '#ff6b81');
    this.btnMenu = new Button(bx, h / 2 + 32 + bh, bw, bh, 'Main Menu', '#8a8fff');
  }

  update(dt: number): void {
    this.t += dt;
    this.s.background.update(dt);
  }

  render(): void {
    const { renderer, background } = this.s;
    const ctx = renderer.ctx;
    const w = renderer.viewWidth;
    const h = renderer.viewHeight;

    renderer.beginFrame();
    renderer.uiTransform();
    background.draw(ctx);

    const pw = Math.min(440, w - 40);
    fillRoundRect(ctx, (w - pw) / 2, h / 2 - 150, pw, 300, 22, 'rgba(20,12,40,0.6)');

    centerText(ctx, 'Game Over', w / 2, h / 2 - 90, '800 46px "Segoe UI", sans-serif', '#ff6b81');
    centerText(
      ctx,
      'Nice try - give it another go!',
      w / 2,
      h / 2 - 44,
      '400 20px "Segoe UI", sans-serif',
      'rgba(255,255,255,0.8)',
      false,
    );
    this.btnRestart.draw(ctx);
    this.btnMenu.draw(ctx);
  }

  override pointerDown(_id: number, x: number, y: number): void {
    if (this.btnRestart.contains(x, y)) this.s.changeScene('play');
    else if (this.btnMenu.contains(x, y)) this.s.changeScene('landing');
  }
}
