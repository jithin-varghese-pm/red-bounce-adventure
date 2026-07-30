import type { LevelDef } from '../game/types.ts';

/**
 * Level 1 - "Red Bounce Adventure"
 * --------------------------------
 * A single, deliberately gentle level laid out left-to-right (with one
 * vertical climb) in world pixels. Ground sits on the y=900 line for the
 * first half, then a climbing shaft lifts the player up to a high final
 * stretch. Everything here is original layout - no copied map data.
 *
 * Journey:
 *   start -> rolling -> jump over spikes -> moving platform -> ring cluster
 *   -> switch + gate -> vertical climb -> moving/falling obstacles ->
 *   checkpoint -> final bounce challenge -> goal portal
 *
 * Exactly 25 rings are placed; all must be collected to light the portal.
 */
export const LEVEL_1: LevelDef = {
  worldWidth: 5200,
  worldHeight: 1120,
  spawn: { x: 130, y: 840 },

  platforms: [
    // --- 1. Start & gentle rolling section ---
    { kind: 'static', x: 40, y: 900, w: 960, h: 160 },
    { kind: 'static', x: 360, y: 872, w: 130, h: 30 }, // soft bump
    { kind: 'static', x: 660, y: 860, w: 150, h: 42 }, // soft bump

    // --- 2. Ground leading to the spike jump ---
    { kind: 'static', x: 1000, y: 900, w: 520, h: 160 },

    // --- 3. Moving platform across the gap (1520 -> 1820) ---
    { kind: 'moving', x: 1560, y: 850, w: 150, h: 24, moveX: 200, period: 3.2 },
    { kind: 'static', x: 1820, y: 900, w: 520, h: 160 }, // landing ground

    // --- 4/5. Ring cluster ground + switch/gate ground ---
    { kind: 'static', x: 2340, y: 900, w: 620, h: 160 },
    // catch-ground beneath the climb so a miss isn't a dead end
    { kind: 'static', x: 2960, y: 900, w: 420, h: 160 },

    // --- 6. Vertical climbing shaft (overlapping ledges, easy hops) ---
    { kind: 'static', x: 3000, y: 830, w: 170, h: 22 },
    { kind: 'static', x: 3110, y: 735, w: 170, h: 22 },
    { kind: 'static', x: 3000, y: 640, w: 170, h: 22 },
    { kind: 'static', x: 3110, y: 545, w: 170, h: 22 },
    { kind: 'static', x: 3000, y: 450, w: 170, h: 22 },
    { kind: 'static', x: 3060, y: 360, w: 240, h: 24 }, // top landing

    // --- 7. More moving obstacles up top ---
    { kind: 'moving', x: 3340, y: 360, w: 130, h: 22, moveX: 170, period: 2.6 },
    { kind: 'static', x: 3620, y: 360, w: 180, h: 24 },
    { kind: 'falling', x: 3860, y: 360, w: 130, h: 22 },
    { kind: 'static', x: 3840, y: 560, w: 230, h: 26 }, // safety catch below faller

    // --- 8. Checkpoint platform ---
    { kind: 'static', x: 4040, y: 360, w: 280, h: 24 },

    // --- 9. Final bounce challenge (gentle stepping stones) ---
    // A safe catch-floor sits just below the stones, so a missed hop only
    // costs a small re-jump - never a life. Stones are wide and close.
    { kind: 'static', x: 4320, y: 452, w: 820, h: 200 }, // safe catch floor (no spikes)
    { kind: 'static', x: 4340, y: 392, w: 130, h: 20 },
    { kind: 'static', x: 4500, y: 392, w: 130, h: 20 },
    { kind: 'static', x: 4660, y: 392, w: 130, h: 20 },

    // --- 10. Goal platform ---
    { kind: 'static', x: 4820, y: 392, w: 300, h: 26 },
  ],

  spikes: [
    { x: 1140, y: 900, count: 5 }, // the only hazard: jump over these early on
  ],

  switches: [{ x: 2560, y: 900, gateId: 'g1' }],

  gates: [{ id: 'g1', x: 2820, y: 760, w: 26, h: 140 }],

  checkpoints: [{ x: 4110, y: 360 }],

  rings: [
    // 1. rolling section (3)
    { x: 250, y: 820 },
    { x: 430, y: 800 },
    { x: 720, y: 790 },
    // 2. arc over the spikes (3)
    { x: 1140, y: 820 },
    { x: 1205, y: 795 },
    { x: 1270, y: 820 },
    // 3. over the moving-platform gap (2)
    { x: 1660, y: 780 },
    { x: 1770, y: 760 },
    // 4. floating ring cluster (4)
    { x: 1980, y: 760 },
    { x: 2090, y: 720 },
    { x: 2200, y: 700 },
    { x: 2310, y: 720 },
    // 5. near the switch (2)
    { x: 2620, y: 820 },
    { x: 2760, y: 820 },
    // 6. up the climb (5)
    { x: 3140, y: 790 },
    { x: 3140, y: 700 },
    { x: 3140, y: 600 },
    { x: 3140, y: 505 },
    { x: 3140, y: 410 },
    // 7. across the top obstacles (2)
    { x: 3480, y: 320 },
    { x: 3700, y: 320 },
    // 9. final bounce challenge (3)
    { x: 4410, y: 350 },
    { x: 4570, y: 350 },
    { x: 4730, y: 350 },
    // 10. by the portal (1)
    { x: 4930, y: 340 },
  ],

  goal: { x: 4970, y: 392 },
};
