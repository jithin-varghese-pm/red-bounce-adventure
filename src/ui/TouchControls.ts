import { fillRoundRect, centerText } from './draw.ts';
import type { Input } from '../utils/Input.ts';
import type { Insets } from '../game/Renderer.ts';

interface Zone {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'left' | 'right' | 'jump';
}

/**
 * TouchControls - on-screen left / right / jump pads for touch devices.
 *
 * Laid out and drawn in raw CSS-pixel SCREEN space (not the letterboxed VIEW
 * box) so the pads hug the real device edges wherever thumbs actually rest,
 * and honour the safe-area insets so nothing hides under a notch / home bar.
 * Tracks which pointer id holds which pad so multi-touch (hold-move + jump)
 * works, and drives the shared Input.
 *
 * Only shown when a coarse (touch) pointer is detected.
 */
export class TouchControls {
  enabled = false;
  private zones: Zone[] = [];
  private held = new Map<number, Zone['kind']>();

  constructor() {
    this.enabled = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  }

  /** Lay the pads out in CSS-pixel screen space, inset for the safe area. */
  layout(cssWidth: number, cssHeight: number, insets: Insets): void {
    const size = 78;
    const pad = 22;
    const gap = 16;
    const bottom = cssHeight - size - Math.max(pad, insets.bottom + 14);
    const leftX = Math.max(pad, insets.left + pad);
    const rightX = cssWidth - size - Math.max(pad, insets.right + pad);
    this.zones = [
      { kind: 'left', x: leftX, y: bottom, w: size, h: size },
      { kind: 'right', x: leftX + size + gap, y: bottom, w: size, h: size },
      { kind: 'jump', x: rightX, y: bottom, w: size, h: size },
    ];
  }

  private zoneAt(x: number, y: number): Zone | null {
    for (const z of this.zones) {
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
    }
    return null;
  }

  pointerDown(id: number, x: number, y: number, input: Input): boolean {
    if (!this.enabled) return false;
    const z = this.zoneAt(x, y);
    if (!z) return false;
    this.held.set(id, z.kind);
    this.apply(input);
    if (z.kind === 'jump') {
      input.pressTouchJump();
      // A short buzz makes jumps feel tactile; ignored where unsupported.
      navigator.vibrate?.(8);
    }
    return true;
  }

  pointerMove(id: number, x: number, y: number, input: Input): void {
    if (!this.enabled || !this.held.has(id)) return;
    const z = this.zoneAt(x, y);
    // Sliding off a movement pad releases it; sliding onto another re-holds.
    if (z) this.held.set(id, z.kind);
    else this.held.delete(id);
    this.apply(input);
  }

  pointerUp(id: number, input: Input): void {
    if (this.held.delete(id)) this.apply(input);
  }

  /** Recompute held left/right state from all active pointers. */
  private apply(input: Input): void {
    let left = false;
    let right = false;
    for (const kind of this.held.values()) {
      if (kind === 'left') left = true;
      if (kind === 'right') right = true;
    }
    input.setTouchLeft(left);
    input.setTouchRight(right);
  }

  releaseAll(input: Input): void {
    this.held.clear();
    input.setTouchLeft(false);
    input.setTouchRight(false);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.enabled) return;
    for (const z of this.zones) {
      const active = [...this.held.values()].includes(z.kind);
      fillRoundRect(
        ctx,
        z.x,
        z.y,
        z.w,
        z.h,
        18,
        active ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.14)',
      );
      const cx = z.x + z.w / 2;
      const cy = z.y + z.h / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      if (z.kind === 'left') this.triangle(ctx, cx + 6, cy, -1);
      else if (z.kind === 'right') this.triangle(ctx, cx - 6, cy, 1);
      else centerText(ctx, '↑', cx, cy, '700 34px system-ui, sans-serif', '#ffffff', false);
    }
  }

  private triangle(ctx: CanvasRenderingContext2D, cx: number, cy: number, dir: 1 | -1): void {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 12, cy);
    ctx.lineTo(cx - dir * 10, cy - 14);
    ctx.lineTo(cx - dir * 10, cy + 14);
    ctx.closePath();
    ctx.fill();
  }
}
