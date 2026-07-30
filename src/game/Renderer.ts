import { VIEW } from './constants.ts';
import type { Camera } from './Camera.ts';

/**
 * Renderer
 * --------
 * Owns the <canvas> and its 2D context and hides all the device-pixel-ratio
 * and letterboxing math. The game is authored against a fixed logical
 * resolution (VIEW). Every frame we compute one uniform scale that fits VIEW
 * inside the real canvas while preserving aspect ratio, then centre it.
 *
 *  - worldTransform(camera): draw world entities (VIEW space + camera offset)
 *  - uiTransform():          draw HUD / menus (VIEW space, no camera)
 *  - screenToView():         map a DOM pointer to VIEW space for hit-testing
 */
export class Renderer {
  readonly ctx: CanvasRenderingContext2D;
  private cssWidth = 0;
  private cssHeight = 0;
  private scale = 1;
  private offsetX = 0;
  private offsetY = 0;
  private dpr = 1;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
    this.resize();
  }

  /** Recompute backing-store size and the VIEW->canvas fit transform. */
  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cssWidth = this.canvas.clientWidth || window.innerWidth;
    this.cssHeight = this.canvas.clientHeight || window.innerHeight;

    this.canvas.width = Math.round(this.cssWidth * this.dpr);
    this.canvas.height = Math.round(this.cssHeight * this.dpr);

    this.scale = Math.min(
      this.cssWidth / VIEW.width,
      this.cssHeight / VIEW.height,
    );
    this.offsetX = (this.cssWidth - VIEW.width * this.scale) / 2;
    this.offsetY = (this.cssHeight - VIEW.height * this.scale) / 2;
  }

  get viewWidth(): number {
    return VIEW.width;
  }

  get viewHeight(): number {
    return VIEW.height;
  }

  /** Clear the whole canvas to the letterbox colour. */
  beginFrame(): void {
    const { ctx } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#0e0820';
    ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
  }

  /** Set the transform for drawing world entities through the camera. */
  worldTransform(camera: Camera): void {
    const s = this.scale * this.dpr;
    this.ctx.setTransform(
      s,
      0,
      0,
      s,
      (this.offsetX - camera.x * this.scale) * this.dpr,
      (this.offsetY - camera.y * this.scale) * this.dpr,
    );
  }

  /** Set the transform for drawing HUD / menus in fixed VIEW space. */
  uiTransform(): void {
    const s = this.scale * this.dpr;
    this.ctx.setTransform(
      s,
      0,
      0,
      s,
      this.offsetX * this.dpr,
      this.offsetY * this.dpr,
    );
  }

  /** Convert a DOM pointer position into VIEW-space coordinates. */
  screenToView(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    return {
      x: (px - this.offsetX) / this.scale,
      y: (py - this.offsetY) / this.scale,
    };
  }
}
