import type { Rect } from '../game/types.ts';
import { clamp } from './math.ts';

export interface Hit {
  /** Minimum translation vector to push the circle out of the rect. */
  nx: number;
  ny: number;
  overlap: number;
}

/**
 * Resolve a circle (cx, cy, r) against an axis-aligned rectangle. Returns the
 * shortest push-out vector, or null if they don't intersect. The normal
 * points from the rect surface toward the circle centre.
 */
export function circleVsRect(
  cx: number,
  cy: number,
  r: number,
  rect: Rect,
): Hit | null {
  // Closest point on the rectangle to the circle centre.
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq > r * r) return null;

  if (distSq > 1e-8) {
    // Circle centre is outside the rect: push along the real distance vector.
    const d = Math.sqrt(distSq);
    return { nx: dx / d, ny: dy / d, overlap: r - d };
  }

  // Centre is inside the rect: pick the nearest face to eject through.
  const left = cx - rect.x;
  const right = rect.x + rect.w - cx;
  const top = cy - rect.y;
  const bottom = rect.y + rect.h - cy;
  const min = Math.min(left, right, top, bottom);
  if (min === left) return { nx: -1, ny: 0, overlap: left + r };
  if (min === right) return { nx: 1, ny: 0, overlap: right + r };
  if (min === top) return { nx: 0, ny: -1, overlap: top + r };
  return { nx: 0, ny: 1, overlap: bottom + r };
}
