import { Renderer } from './Renderer.ts';
import { Background } from './Background.ts';
import { Input } from '../utils/Input.ts';
import { AudioSynth } from '../utils/AudioSynth.ts';
import { SceneManager } from '../scenes/SceneManager.ts';
import { LandingScene } from '../scenes/LandingScene.ts';
import { GetReadyScene } from '../scenes/GetReadyScene.ts';
import { PlayScene } from '../scenes/PlayScene.ts';
import { GameOverScene } from '../scenes/GameOverScene.ts';
import { VictoryScene } from '../scenes/VictoryScene.ts';
import { LandingForm } from '../components/LandingForm.ts';
import { loadPlayerName } from '../utils/Storage.ts';
import type { Services } from '../scenes/Scene.ts';
import type { GameContext, SceneId } from './types.ts';

/** Fixed simulation timestep (seconds). Physics run at this rate regardless
 *  of display refresh, keeping behaviour deterministic and tunnel-free. */
const FIXED_DT = 1 / 120;
const MAX_FRAME = 0.1; // clamp huge deltas (tab was backgrounded)

/**
 * Game
 * ----
 * Top-level wiring: creates the shared services, registers every scene, owns
 * the fixed-timestep loop (accumulator pattern) and routes DOM pointer/resize
 * events to the active scene. Nothing here knows about gameplay specifics -
 * scenes do.
 */
export class Game {
  private renderer: Renderer;
  private input = new Input();
  private audio = new AudioSynth();
  private background = new Background();
  private scenes = new SceneManager();
  private context: GameContext = { playerName: loadPlayerName(), finalTimeMs: 0 };

  private accumulator = 0;
  private lastTime = 0;
  private running = false;

  constructor(canvas: HTMLCanvasElement, appRoot: HTMLElement) {
    this.renderer = new Renderer(canvas);
    this.input.attach();

    const services: Services = {
      renderer: this.renderer,
      input: this.input,
      audio: this.audio,
      background: this.background,
      ctx: this.context,
      changeScene: (id: SceneId) => this.scenes.change(id),
    };

    const form = new LandingForm(appRoot, this.context.playerName);

    this.scenes.register('landing', new LandingScene(services, form));
    this.scenes.register('getready', new GetReadyScene(services));
    this.scenes.register('play', new PlayScene(services));
    this.scenes.register('gameover', new GameOverScene(services));
    this.scenes.register('victory', new VictoryScene(services));

    this.attachDomEvents(canvas);
    this.scenes.change('landing');
  }

  start(): void {
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.frame);
  }

  // --- Main loop ---------------------------------------------------------
  private frame = (now: number): void => {
    if (!this.running) return;
    this.scenes.applyPending();

    let delta = (now - this.lastTime) / 1000;
    this.lastTime = now;
    if (delta > MAX_FRAME) delta = MAX_FRAME;

    const scene = this.scenes.active;
    if (scene) {
      this.accumulator += delta;
      // Step the simulation in fixed slices for stable physics.
      while (this.accumulator >= FIXED_DT) {
        scene.update(FIXED_DT);
        this.accumulator -= FIXED_DT;
        // A scene may have requested a transition inside update(); honour it
        // immediately so we don't keep stepping a scene that is exiting.
        if (this.scenes.active !== scene) {
          this.scenes.applyPending();
          break;
        }
      }
      this.scenes.active?.render();
    }

    requestAnimationFrame(this.frame);
  };

  // --- DOM events --------------------------------------------------------
  private attachDomEvents(canvas: HTMLCanvasElement): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
      this.scenes.active?.resize();
    });

    // Unified pointer events cover mouse + touch + pen.
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.audio.unlock();
      const p = this.renderer.screenToView(e.clientX, e.clientY);
      this.scenes.active?.pointerDown(e.pointerId, p.x, p.y);
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = this.renderer.screenToView(e.clientX, e.clientY);
      this.scenes.active?.pointerMove(e.pointerId, p.x, p.y);
    });
    const up = (e: PointerEvent): void => {
      const p = this.renderer.screenToView(e.clientX, e.clientY);
      this.scenes.active?.pointerUp(e.pointerId, p.x, p.y);
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    // Prevent the page from scrolling / context menu on long-press.
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}
