import { BALL_RADIUS, COLORS, PHYSICS } from '../game/constants.ts';
import { circleVsRect } from '../utils/collision.ts';
import { clamp } from '../utils/math.ts';
import type { Rect } from '../game/types.ts';
import type { Platform } from './Platform.ts';

/** A collidable surface handed to the ball each frame. `platform` is set for
 *  real platforms so the ball can remember what it is standing on (to be
 *  carried by moving platforms); it is null for gates and world walls. */
export interface Solid {
  rect: Rect;
  platform: Platform | null;
}

/** Events the ball emits during a step so the scene can react (sound etc.). */
export interface BallEvents {
  jumped: boolean;
  bounced: boolean;
}

/**
 * Ball
 * ----
 * The red hero. Owns all of its own physics: horizontal acceleration with a
 * speed cap, gravity, friction, forgiving jump input (coyote time + jump
 * buffering), and a springy restitution on landing that gives the signature
 * "bounce" feel while still settling so the player stays in control.
 *
 * Rendering is a separate method; update() never touches the canvas.
 */
export class Ball {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  readonly r = BALL_RADIUS;

  grounded = false;
  /** Platform the ball is currently resting on, or null. */
  standingOn: Platform | null = null;

  private angle = 0; // rolling rotation for the visual
  private squash = 0; // 0..1 landing squash amount
  private coyote = 0;
  private jumpBuffer = 0;

  reset(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.standingOn = null;
    this.angle = 0;
    this.squash = 0;
    this.coyote = 0;
    this.jumpBuffer = 0;
  }

  /**
   * Advance the simulation one fixed step.
   * @param moveLeft/moveRight held-direction intents
   * @param jumpPressed true on the frame a jump was requested (edge)
   * @param solids collidable surfaces this frame
   */
  update(
    dt: number,
    moveLeft: boolean,
    moveRight: boolean,
    jumpPressed: boolean,
    solids: Solid[],
  ): BallEvents {
    const events: BallEvents = { jumped: false, bounced: false };

    // --- Horizontal control ------------------------------------------------
    const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    if (dir !== 0) {
      this.vx += dir * PHYSICS.moveAccel * dt;
      this.vx = clamp(this.vx, -PHYSICS.maxRunSpeed, PHYSICS.maxRunSpeed);
    } else if (this.grounded) {
      this.vx *= PHYSICS.groundFriction;
      if (Math.abs(this.vx) < 4) this.vx = 0;
    } else {
      this.vx *= PHYSICS.airFriction;
    }

    // --- Jump: coyote time + input buffering -------------------------------
    if (jumpPressed) this.jumpBuffer = PHYSICS.jumpBufferTime;
    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    this.coyote = this.grounded
      ? PHYSICS.coyoteTime
      : Math.max(0, this.coyote - dt);

    if (this.jumpBuffer > 0 && this.coyote > 0) {
      this.vy = -PHYSICS.jumpSpeed;
      this.grounded = false;
      this.standingOn = null;
      this.jumpBuffer = 0;
      this.coyote = 0;
      events.jumped = true;
    }

    // --- Gravity -----------------------------------------------------------
    this.vy += PHYSICS.gravity * dt;
    this.vy = Math.min(this.vy, PHYSICS.maxFallSpeed);

    // --- Integrate ---------------------------------------------------------
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // --- Collision resolution ---------------------------------------------
    this.grounded = false;
    this.standingOn = null;
    // Two passes settle corner cases where pushing out of one rect nudges the
    // ball into another.
    for (let pass = 0; pass < 2; pass++) {
      for (const solid of solids) {
        const hit = circleVsRect(this.x, this.y, this.r, solid.rect);
        if (!hit) continue;
        this.x += hit.nx * hit.overlap;
        this.y += hit.ny * hit.overlap;

        if (hit.ny < -0.5) {
          // Landing on a top surface.
          if (this.vy > PHYSICS.minBounceSpeed) {
            this.vy = -this.vy * PHYSICS.bounceRestitution;
            events.bounced = true;
            this.squash = 1;
          } else {
            this.vy = 0;
          }
          this.grounded = true;
          this.standingOn = solid.platform;
        } else if (hit.ny > 0.5) {
          // Bonk head on a ceiling.
          if (this.vy < 0) this.vy = 0;
        } else {
          // Side wall.
          this.vx = 0;
        }
      }
    }

    // --- Visual state ------------------------------------------------------
    this.angle += (this.vx / this.r) * dt;
    if (this.squash > 0) this.squash = Math.max(0, this.squash - dt * 4);

    return events;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Squash & stretch on impact: flatten vertically, widen horizontally.
    const sq = this.squash * 0.28;
    ctx.scale(1 + sq, 1 - sq);
    ctx.rotate(this.angle);

    // Soft radial shading for a glossy 3D sphere look.
    const grad = ctx.createRadialGradient(
      -this.r * 0.35,
      -this.r * 0.4,
      this.r * 0.2,
      0,
      0,
      this.r,
    );
    grad.addColorStop(0, COLORS.ballShine);
    grad.addColorStop(0.35, COLORS.ballCore);
    grad.addColorStop(1, COLORS.ballDark);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, this.r, 0, Math.PI * 2);
    ctx.fill();

    // A couple of darker spots that rotate with the ball to sell the roll.
    ctx.fillStyle = 'rgba(150, 20, 30, 0.55)';
    for (const a of [0, 2.1, 4.2]) {
      ctx.beginPath();
      ctx.arc(
        Math.cos(a) * this.r * 0.5,
        Math.sin(a) * this.r * 0.5,
        this.r * 0.16,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.restore();
  }
}
