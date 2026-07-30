import { Scene, type Services } from './Scene.ts';
import { Level } from '../game/Level.ts';
import { Camera } from '../game/Camera.ts';
import { HUD } from '../ui/HUD.ts';
import { TouchControls } from '../ui/TouchControls.ts';
import { Button } from '../ui/Button.ts';
import { centerText, scrim } from '../ui/draw.ts';
import { LEVEL_1 } from '../level/level1.ts';
import { COLORS } from '../game/constants.ts';

const START_LIVES = 3;

/**
 * PlayScene
 * ---------
 * Drives the actual level: steps the Level simulation, follows the ball with
 * the Camera, renders the world + HUD + touch controls, and manages the pause
 * overlay, lives/respawn, the run timer, and win/lose transitions.
 */
export class PlayScene extends Scene {
  private level!: Level;
  private camera!: Camera;
  private readonly hud = new HUD();
  private readonly touch = new TouchControls();

  private paused = false;
  private lives = START_LIVES;
  private elapsedMs = 0;
  private deathFlash = 0; // brief red flash after dying
  private respawnLock = 0; // short input-free settle after respawn

  // Pause-menu buttons (laid out on resize / enter).
  private btnResume!: Button;
  private btnRestart!: Button;
  private btnMenu!: Button;

  constructor(s: Services) {
    super(s);
  }

  override enter(): void {
    this.level = new Level(LEVEL_1);
    this.camera = new Camera(this.level.worldWidth, this.level.worldHeight);
    this.camera.snap(this.level.ball.x, this.level.ball.y);
    this.paused = false;
    this.lives = START_LIVES;
    this.elapsedMs = 0;
    this.deathFlash = 0;
    this.respawnLock = 0;
    this.s.audio.unlock();
    this.layoutUI();
    if (import.meta.env.DEV) (window as unknown as { __play: PlayScene }).__play = this;
  }

  /** Dev-only inspection hook. */
  get debugState() {
    return {
      ball: { x: this.level.ball.x, y: this.level.ball.y, vy: this.level.ball.vy, grounded: this.level.ball.grounded },
      collected: this.level.collected,
      lives: this.lives,
    };
  }

  override resize(): void {
    this.layoutUI();
  }

  private layoutUI(): void {
    const w = this.s.renderer.viewWidth;
    const h = this.s.renderer.viewHeight;
    this.hud.layout(w);
    this.touch.layout(w, h);
    const bw = 240;
    const bx = (w - bw) / 2;
    this.btnResume = new Button(bx, h / 2 - 70, bw, 52, 'Resume', '#5cd18a');
    this.btnRestart = new Button(bx, h / 2 - 6, bw, 52, 'Restart', '#ffcf5c', '#3a2a00');
    this.btnMenu = new Button(bx, h / 2 + 58, bw, 52, 'Main Menu', '#8a8fff');
  }

  // --- Simulation --------------------------------------------------------
  update(dt: number): void {
    const { input, audio } = this.s;

    if (input.consumePause()) this.togglePause();
    if (this.paused) return;

    this.s.background.update(dt);
    this.elapsedMs += dt * 1000;
    if (this.respawnLock > 0) this.respawnLock = Math.max(0, this.respawnLock - dt);
    if (this.deathFlash > 0) this.deathFlash = Math.max(0, this.deathFlash - dt);

    const jump = this.respawnLock > 0 ? false : input.consumeJump();
    const left = this.respawnLock > 0 ? false : input.left;
    const right = this.respawnLock > 0 ? false : input.right;

    const r = this.level.update(dt, left, right, jump);

    // Sound effects.
    if (r.jumped) audio.play('jump');
    if (r.bounced) audio.play('bounce');
    if (r.ringsGained > 0) audio.play('collect');
    if (r.switched) audio.play('switch');
    if (r.checkpoint) audio.play('collect');

    if (r.won) {
      audio.play('goal');
      this.s.ctx.finalTimeMs = Math.round(this.elapsedMs);
      this.s.changeScene('victory');
      return;
    }

    if (r.died) this.onDeath();

    this.camera.follow(this.level.ball.x, this.level.ball.y, dt);
  }

  private onDeath(): void {
    this.lives--;
    this.s.audio.play('gameover');
    if (this.lives <= 0) {
      this.s.ctx.finalTimeMs = Math.round(this.elapsedMs);
      this.s.changeScene('gameover');
      return;
    }
    this.level.respawn();
    this.camera.snap(this.level.ball.x, this.level.ball.y);
    this.deathFlash = 0.5;
    this.respawnLock = 0.35;
    this.touch.releaseAll(this.s.input);
  }

  private togglePause(): void {
    this.paused = !this.paused;
    if (this.paused) this.touch.releaseAll(this.s.input);
  }

  // --- Rendering ---------------------------------------------------------
  render(): void {
    const { renderer, background } = this.s;
    const ctx = renderer.ctx;

    renderer.beginFrame();

    // Background is drawn in screen space with a little camera parallax.
    renderer.uiTransform();
    background.draw(ctx, this.camera.x, this.camera.y);

    // World.
    renderer.worldTransform(this.camera);
    this.level.draw(ctx);

    // HUD + controls (screen space).
    renderer.uiTransform();
    this.drawLives(ctx);
    this.hud.draw(
      ctx,
      this.s.ctx.playerName,
      this.level.collected,
      this.level.totalRings,
    );
    this.touch.draw(ctx);

    if (this.deathFlash > 0) {
      ctx.fillStyle = `rgba(255, 60, 60, ${this.deathFlash * 0.5})`;
      ctx.fillRect(0, 0, renderer.viewWidth, renderer.viewHeight);
    }

    if (this.paused) this.drawPauseMenu(ctx);
  }

  private drawLives(ctx: CanvasRenderingContext2D): void {
    // Small heart pips beneath the name panel.
    for (let i = 0; i < START_LIVES; i++) {
      const x = 24 + i * 22;
      const y = 66;
      ctx.fillStyle = i < this.lives ? COLORS.ballCore : 'rgba(255,255,255,0.22)';
      heart(ctx, x, y, 7);
    }
  }

  private drawPauseMenu(ctx: CanvasRenderingContext2D): void {
    const w = this.s.renderer.viewWidth;
    scrim(ctx, w, this.s.renderer.viewHeight, 0.6);
    centerText(ctx, 'Paused', w / 2, this.s.renderer.viewHeight / 2 - 130, '800 44px "Segoe UI", sans-serif', '#fff');
    this.btnResume.draw(ctx);
    this.btnRestart.draw(ctx);
    this.btnMenu.draw(ctx);
  }

  // --- Pointer input -----------------------------------------------------
  override pointerDown(id: number, x: number, y: number): void {
    if (this.paused) {
      if (this.btnResume.contains(x, y)) this.togglePause();
      else if (this.btnRestart.contains(x, y)) this.enter(); // rebuild fresh level
      else if (this.btnMenu.contains(x, y)) this.s.changeScene('landing');
      return;
    }
    if (this.hud.pauseContains(x, y)) {
      this.togglePause();
      return;
    }
    this.touch.pointerDown(id, x, y, this.s.input);
  }

  override pointerMove(id: number, x: number, y: number): void {
    if (!this.paused) this.touch.pointerMove(id, x, y, this.s.input);
  }

  override pointerUp(id: number, _x: number, _y: number): void {
    this.touch.pointerUp(id, this.s.input);
  }
}

/** Draw a small filled heart centred near (x,y). */
function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.6);
  ctx.bezierCurveTo(x - s, y - s * 0.4, x - s, y - s * 1.1, x, y - s * 0.5);
  ctx.bezierCurveTo(x + s, y - s * 1.1, x + s, y - s * 0.4, x, y + s * 0.6);
  ctx.closePath();
  ctx.fill();
}
