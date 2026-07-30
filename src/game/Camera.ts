import { clamp, lerp } from '../utils/math.ts';
import { VIEW } from './constants.ts';

/**
 * Camera
 * ------
 * Follows a world-space target smoothly, keeps a fixed number of world units
 * visible (VIEW), and clamps to the level bounds so the view never shows the
 * void beyond the map. Provides world->screen transform for the renderer.
 */
export class Camera {
  x = 0;
  y = 0;

  constructor(
    private worldWidth: number,
    private worldHeight: number,
  ) {}

  /** Smoothly move the camera so `(tx, ty)` sits near the screen centre. */
  follow(tx: number, ty: number, dt: number): void {
    const targetX = tx - VIEW.width / 2;
    // Bias the vertical framing a little downward so the player sees more
    // of what's above during the climbing sections.
    const targetY = ty - VIEW.height * 0.58;

    // Exponential smoothing, frame-rate independent.
    const k = 1 - Math.exp(-10 * dt);
    this.x = lerp(this.x, targetX, k);
    this.y = lerp(this.y, targetY, k);

    this.x = clamp(this.x, 0, Math.max(0, this.worldWidth - VIEW.width));
    this.y = clamp(this.y, 0, Math.max(0, this.worldHeight - VIEW.height));
  }

  /** Snap instantly (used on spawn / respawn to avoid a lurch). */
  snap(tx: number, ty: number): void {
    this.x = clamp(
      tx - VIEW.width / 2,
      0,
      Math.max(0, this.worldWidth - VIEW.width),
    );
    this.y = clamp(
      ty - VIEW.height * 0.58,
      0,
      Math.max(0, this.worldHeight - VIEW.height),
    );
  }
}
