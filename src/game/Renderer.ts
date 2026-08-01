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
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export class Renderer {
  readonly ctx: CanvasRenderingContext2D;
  /** True on touch / stylus devices - used to size touch targets. */
  readonly coarse =
    matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

  private _cssWidth = 0;
  private _cssHeight = 0;
  private _scale = 1;
  private offsetX = 0;
  private offsetY = 0;
  private dpr = 1;
  private _insets: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
  /** Hidden probe whose padding resolves the env(safe-area-inset-*) values. */
  private insetProbe: HTMLElement;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;

    const probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;' +
      'pointer-events:none;padding:env(safe-area-inset-top) ' +
      'env(safe-area-inset-right) env(safe-area-inset-bottom) ' +
      'env(safe-area-inset-left);';
    document.body.appendChild(probe);
    this.insetProbe = probe;

    this.resize();
  }

  /** Recompute backing-store size and the VIEW->canvas fit transform. */
  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this._cssWidth = this.canvas.clientWidth || window.innerWidth;
    this._cssHeight = this.canvas.clientHeight || window.innerHeight;

    this.canvas.width = Math.round(this._cssWidth * this.dpr);
    this.canvas.height = Math.round(this._cssHeight * this.dpr);

    this._scale = Math.min(
      this._cssWidth / VIEW.width,
      this._cssHeight / VIEW.height,
    );
    this.offsetX = (this._cssWidth - VIEW.width * this._scale) / 2;
    this.offsetY = (this._cssHeight - VIEW.height * this._scale) / 2;

    const cs = getComputedStyle(this.insetProbe);
    this._insets = {
      top: parseFloat(cs.paddingTop) || 0,
      right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0,
    };
  }

  get viewWidth(): number {
    return VIEW.width;
  }

  get viewHeight(): number {
    return VIEW.height;
  }

  /** Real canvas size in CSS pixels (the physical screen area). */
  get cssWidth(): number {
    return this._cssWidth;
  }

  get cssHeight(): number {
    return this._cssHeight;
  }

  /** Uniform VIEW->screen scale factor (CSS px per VIEW unit). */
  get scale(): number {
    return this._scale;
  }

  /** Safe-area insets in CSS px (notch / home-bar padding). */
  get insets(): Insets {
    return this._insets;
  }

  /**
   * Minimum size, in VIEW units, that renders at least `cssPx` on screen.
   * Returns 0 on non-touch devices so desktop layouts are left untouched.
   * Used to keep tap targets >= 44 CSS px however small the letterbox gets.
   */
  touchMin(cssPx = 44): number {
    return this.coarse ? cssPx / this._scale : 0;
  }

  /** Clear the whole canvas to the letterbox colour. */
  beginFrame(): void {
    const { ctx } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#0e0820';
    ctx.fillRect(0, 0, this._cssWidth, this._cssHeight);
  }

  /** Set the transform for drawing world entities through the camera. */
  worldTransform(camera: Camera): void {
    const s = this._scale * this.dpr;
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
    const s = this._scale * this.dpr;
    this.ctx.setTransform(
      s,
      0,
      0,
      s,
      this.offsetX * this.dpr,
      this.offsetY * this.dpr,
    );
  }

  /**
   * Set the transform for drawing in raw CSS-pixel screen space (top-left
   * origin, 1 unit = 1 CSS px). Used by the on-screen touch controls so they
   * hug the real device edges instead of the letterboxed VIEW box.
   */
  screenTransform(): void {
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /** Convert a DOM pointer position into VIEW-space coordinates. */
  screenToView(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    return {
      x: (px - this.offsetX) / this._scale,
      y: (py - this.offsetY) / this._scale,
    };
  }

  /** Convert a DOM pointer position into CSS-pixel screen coordinates. */
  screenToCss(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }
}
