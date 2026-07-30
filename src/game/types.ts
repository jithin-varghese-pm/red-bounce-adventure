/** Shared type vocabulary for the game and level data. */

/** An axis-aligned rectangle in world space. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type PlatformKind = 'static' | 'moving' | 'falling';

/** Level authoring data for a platform. Moving platforms travel between
 *  (x,y) and (x+moveX, y+moveY) on a sine cycle of `period` seconds. */
export interface PlatformDef extends Rect {
  kind: PlatformKind;
  moveX?: number;
  moveY?: number;
  period?: number;
}

export interface RingDef {
  x: number;
  y: number;
}

export interface SpikeDef {
  x: number;
  y: number;
  count: number; // number of teeth; each tooth is SPIKE_SIZE wide
}

export interface SwitchDef {
  x: number;
  y: number;
  /** id of the gate this switch opens */
  gateId: string;
}

export interface GateDef extends Rect {
  id: string;
}

export interface CheckpointDef {
  x: number;
  y: number;
}

export interface GoalDef {
  x: number;
  y: number;
}

/** The complete authored level. */
export interface LevelDef {
  worldWidth: number;
  worldHeight: number;
  spawn: { x: number; y: number };
  platforms: PlatformDef[];
  rings: RingDef[];
  spikes: SpikeDef[];
  switches: SwitchDef[];
  gates: GateDef[];
  checkpoints: CheckpointDef[];
  goal: GoalDef;
}

/** High-level scene identifiers used by the SceneManager. */
export type SceneId =
  | 'landing'
  | 'getready'
  | 'play'
  | 'gameover'
  | 'victory';

/** Data carried between scenes (e.g. player name, final time). */
export interface GameContext {
  playerName: string;
  finalTimeMs: number;
}
