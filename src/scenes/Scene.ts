import type { Renderer } from '../game/Renderer.ts';
import type { Input } from '../utils/Input.ts';
import type { AudioSynth } from '../utils/AudioSynth.ts';
import type { Background } from '../game/Background.ts';
import type { GameContext, SceneId } from '../game/types.ts';

/** Shared services every scene receives. */
export interface Services {
  renderer: Renderer;
  input: Input;
  audio: AudioSynth;
  background: Background;
  ctx: GameContext;
  /** Request a scene transition (applied at a safe point in the loop). */
  changeScene(id: SceneId): void;
}

/**
 * Scene - base class. Subclasses implement update()/render() and may override
 * lifecycle + pointer hooks. Pointer hooks receive both VIEW-space coordinates
 * (x, y - for menu/HUD hit-testing) and raw CSS-pixel SCREEN coordinates
 * (cssX, cssY - for the edge-anchored on-screen touch controls).
 */
export abstract class Scene {
  constructor(protected s: Services) {}

  enter(): void {}
  exit(): void {}

  abstract update(dt: number): void;
  abstract render(): void;

  pointerDown(_id: number, _x: number, _y: number, _cssX = 0, _cssY = 0): void {}
  pointerMove(_id: number, _x: number, _y: number, _cssX = 0, _cssY = 0): void {}
  pointerUp(_id: number, _x: number, _y: number): void {}

  resize(): void {}
}
