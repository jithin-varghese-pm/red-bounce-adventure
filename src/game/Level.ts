import { Ball, type Solid } from '../entities/Ball.ts';
import { Platform } from '../entities/Platform.ts';
import { Ring, RING_RADIUS } from '../entities/Ring.ts';
import { Spikes } from '../entities/Spikes.ts';
import { Switch } from '../entities/Switch.ts';
import { Gate } from '../entities/Gate.ts';
import { Checkpoint } from '../entities/Checkpoint.ts';
import { Goal } from '../entities/Goal.ts';
import { circleVsRect } from '../utils/collision.ts';
import { dist } from '../utils/math.ts';
import type { LevelDef } from './types.ts';

/** Per-frame outcome of a level step, consumed by the play scene. */
export interface StepResult {
  jumped: boolean;
  bounced: boolean;
  ringsGained: number;
  switched: boolean;
  checkpoint: boolean;
  died: boolean;
  won: boolean;
}

/**
 * Level
 * -----
 * Runtime container that builds live entities from the authored LevelDef and
 * runs one simulation step: it moves platforms, carries the ball on moving
 * platforms, steps the ball's physics, then resolves every gameplay
 * interaction (rings, spikes, switches/gates, checkpoints, falling platforms,
 * the goal, and falling out of the world).
 *
 * It holds no rendering of its own beyond delegating draw() to entities, and
 * no input handling - that stays in the play scene.
 */
export class Level {
  readonly ball = new Ball();
  readonly platforms: Platform[];
  readonly rings: Ring[];
  readonly spikes: Spikes[];
  readonly switches: Switch[];
  readonly gates: Gate[];
  readonly checkpoints: Checkpoint[];
  readonly goal: Goal;

  readonly worldWidth: number;
  readonly worldHeight: number;
  readonly totalRings: number;

  private spawn: { x: number; y: number };
  private respawnPoint: { x: number; y: number };
  private walls: Solid[];

  collected = 0;

  constructor(def: LevelDef) {
    this.worldWidth = def.worldWidth;
    this.worldHeight = def.worldHeight;
    this.platforms = def.platforms.map((p) => new Platform(p));
    this.rings = def.rings.map((r) => new Ring(r));
    this.spikes = def.spikes.map((s) => new Spikes(s));
    this.switches = def.switches.map((s) => new Switch(s));
    this.gates = def.gates.map((g) => new Gate(g));
    this.checkpoints = def.checkpoints.map((c) => new Checkpoint(c));
    this.goal = new Goal(def.goal);
    this.totalRings = this.rings.length;

    this.spawn = { ...def.spawn };
    this.respawnPoint = { ...def.spawn };

    // Invisible boundary walls keep the ball inside the world horizontally.
    this.walls = [
      { rect: { x: -60, y: -2000, w: 60, h: this.worldHeight + 4000 }, platform: null },
      {
        rect: { x: this.worldWidth, y: -2000, w: 60, h: this.worldHeight + 4000 },
        platform: null,
      },
    ];

    this.ball.reset(this.spawn.x, this.spawn.y);
  }

  /** Reset ball to the most recent checkpoint (or spawn). Keeps rings. */
  respawn(): void {
    this.ball.reset(this.respawnPoint.x, this.respawnPoint.y);
  }

  private buildSolids(): Solid[] {
    const solids: Solid[] = [...this.walls];
    for (const p of this.platforms) {
      if (p.active) solids.push({ rect: p.rect, platform: p });
    }
    for (const g of this.gates) {
      const r = g.solidRect;
      if (r) solids.push({ rect: r, platform: null });
    }
    return solids;
  }

  update(
    dt: number,
    moveLeft: boolean,
    moveRight: boolean,
    jumpPressed: boolean,
  ): StepResult {
    const result: StepResult = {
      jumped: false,
      bounced: false,
      ringsGained: 0,
      switched: false,
      checkpoint: false,
      died: false,
      won: false,
    };

    // 1. Move platforms and gates.
    for (const p of this.platforms) p.update(dt, this.worldHeight);
    for (const g of this.gates) g.update(dt);

    // 2. Carry the ball with whatever platform it was resting on.
    const carrier = this.ball.standingOn;
    if (carrier && carrier.active) {
      this.ball.x += carrier.deltaX;
      this.ball.y += carrier.deltaY;
    }

    // 3. Ball physics + collision.
    const solids = this.buildSolids();
    const be = this.ball.update(dt, moveLeft, moveRight, jumpPressed, solids);
    result.jumped = be.jumped;
    result.bounced = be.bounced;

    // 4a. Falling platform trigger.
    if (this.ball.standingOn && this.ball.standingOn.kind === 'falling') {
      this.ball.standingOn.triggerFall();
    }

    // 4b. Rings.
    for (const ring of this.rings) {
      ring.update(dt);
      if (!ring.collected) {
        if (dist(this.ball.x, this.ball.y, ring.x, ring.bobY) < this.ball.r + RING_RADIUS * 0.7) {
          ring.collect();
          this.collected++;
          result.ringsGained++;
        }
      }
    }

    // 4c. Spikes -> death.
    for (const s of this.spikes) {
      if (circleVsRect(this.ball.x, this.ball.y, this.ball.r, s.hazardRect)) {
        result.died = true;
      }
    }

    // 4d. Switches -> open matching gate.
    for (const sw of this.switches) {
      sw.update(dt);
      if (circleVsRect(this.ball.x, this.ball.y, this.ball.r, sw.triggerRect)) {
        if (sw.activate()) {
          result.switched = true;
          for (const g of this.gates) if (g.id === sw.gateId) g.openGate();
        }
      }
    }

    // 4e. Checkpoints.
    for (const cp of this.checkpoints) {
      cp.update(dt);
      if (circleVsRect(this.ball.x, this.ball.y, this.ball.r, cp.triggerRect)) {
        if (cp.reach()) {
          result.checkpoint = true;
          this.respawnPoint = { x: cp.x, y: cp.y };
        }
      }
    }

    // 4f. Goal. The portal is always open - the level can be finished whether
    // or not every ring was collected (rings are an optional score).
    this.goal.update(dt);
    this.goal.setActive(true);
    if (circleVsRect(this.ball.x, this.ball.y, this.ball.r, this.goal.triggerRect)) {
      result.won = true;
    }

    // 4g. Fell out of the world.
    if (this.ball.y - this.ball.r > this.worldHeight) result.died = true;

    return result;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    // Draw order: gates/switches/checkpoints behind platforms feel wrong;
    // platforms first, then decorative/interactive props, then the ball on top.
    for (const p of this.platforms) p.draw(ctx);
    for (const s of this.spikes) s.draw(ctx);
    for (const g of this.gates) g.draw(ctx);
    for (const sw of this.switches) sw.draw(ctx);
    for (const cp of this.checkpoints) cp.draw(ctx);
    for (const ring of this.rings) ring.draw(ctx);
    this.goal.draw(ctx);
    this.ball.draw(ctx);
  }
}
