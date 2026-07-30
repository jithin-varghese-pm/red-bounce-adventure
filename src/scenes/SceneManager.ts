import type { Scene } from './Scene.ts';
import type { SceneId } from '../game/types.ts';

/**
 * SceneManager - registry of scenes plus the active one. Transitions are
 * deferred: change() records the request and it is applied by applyPending()
 * at a safe point (between frames) so a scene never swaps itself out mid-update.
 */
export class SceneManager {
  private scenes = new Map<SceneId, Scene>();
  private current: Scene | null = null;
  private pending: SceneId | null = null;

  register(id: SceneId, scene: Scene): void {
    this.scenes.set(id, scene);
  }

  change(id: SceneId): void {
    this.pending = id;
  }

  applyPending(): void {
    if (!this.pending) return;
    const next = this.scenes.get(this.pending);
    this.pending = null;
    if (!next) return;
    this.current?.exit();
    this.current = next;
    this.current.enter();
  }

  get active(): Scene | null {
    return this.current;
  }
}
