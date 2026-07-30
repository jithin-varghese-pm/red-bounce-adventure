/**
 * Central tuning + palette. Everything that a designer might want to tweak
 * lives here so gameplay feel and look can be adjusted without hunting
 * through the entity code.
 */

/** Physics are expressed in pixels and seconds. The simulation runs on a
 *  fixed timestep (see Game.ts) so behaviour is frame-rate independent. */
export const PHYSICS = {
  gravity: 2400, // px/s^2 downward
  moveAccel: 3200, // horizontal acceleration while a direction is held
  maxRunSpeed: 430, // horizontal speed cap
  groundFriction: 0.86, // per-frame velocity retention when grounded, no input
  airFriction: 0.985, // gentler damping mid-air
  jumpSpeed: 900, // initial upward velocity of a jump
  bounceRestitution: 0.34, // how bouncy landings feel (0 = no bounce)
  minBounceSpeed: 260, // below this downward speed a landing just settles
  coyoteTime: 0.1, // seconds after leaving a ledge you can still jump
  jumpBufferTime: 0.12, // press-jump-slightly-early forgiveness window
  maxFallSpeed: 1500,
} as const;

export const BALL_RADIUS = 17;

/** Colour palette - soft, saturated, Nokia-era inspired but original. */
export const COLORS = {
  skyTop: '#2c1a54',
  skyBottom: '#140b2b',
  ballCore: '#ff4d4d',
  ballShine: '#ffd0d0',
  ballDark: '#b81f2d',
  platform: '#4de1c1',
  platformEdge: '#2aa389',
  platformMoving: '#ffcf5c',
  platformMovingEdge: '#d69a29',
  platformFalling: '#ff9a76',
  platformFallingEdge: '#d1663f',
  spike: '#ff6b8b',
  spikeEdge: '#c23a58',
  ringOuter: '#ffe066',
  ringInner: '#fff4c2',
  ringDone: '#7bed9f',
  switchOff: '#8a8fff',
  switchOn: '#5cff8f',
  gate: '#c471ff',
  gateEdge: '#8a3fd1',
  checkpointOff: '#6c7a99',
  checkpointOn: '#5cd1ff',
  goal: '#ff7ae0',
  goalCore: '#ffd6f6',
  hudText: '#ffffff',
  hudPanel: 'rgba(20, 12, 40, 0.55)',
} as const;

/** Logical design resolution. The camera keeps this many world-units
 *  visible; the canvas letterboxes/zooms to fit any real screen. */
export const VIEW = {
  width: 900,
  height: 540,
} as const;
