# Red Bounce Adventure

### ▶ [Play it live](https://jithin-varghese-pm.github.io/red-bounce-adventure/)

A cozy, original **bouncing-ball platformer** for the browser, built as a
nostalgic tribute to early mobile-era games. Roll, jump and bounce your red
ball through one hand-crafted level: collect rings for score, flip a switch,
climb, dodge spikes and reach the swirling goal portal.

Built with **Vite + TypeScript + HTML5 Canvas** — no game engine, no physics
library, and **no external art or audio assets**. Every shape is drawn on the
canvas and every sound is synthesised at runtime, so the whole project is 100%
original and free of copyrighted content.

> **Play now:** https://jithin-varghese-pm.github.io/red-bounce-adventure/ —
> just press **Play**, no sign-up or name needed.

---

## Controls

| Action        | Keyboard                     | Touch                          |
| ------------- | ---------------------------- | ------------------------------ |
| Move left     | `←` / `A`                    | on-screen **◄** pad            |
| Move right    | `→` / `D`                    | on-screen **►** pad            |
| Jump          | `Space` / `↑` / `W`          | on-screen **↑** pad            |
| Pause         | `P` / `Esc`                  | pause button (top-right)       |

Jumping is forgiving: it includes **coyote time** (you can still jump just
after leaving a ledge) and **input buffering** (a slightly-early press still
registers), so the game stays easy and frustration-free.

### Goal

Roll to the swirling goal portal to finish the level. Along the way you throw a
switch to open a gate, climb to a checkpoint, and cross a gentle final bounce
challenge. There are **25 rings** to collect for a perfect run, but they are an
**optional score** - the portal is always open, so you can finish the level
whether or not you grab them all. You have 3 lives; touching spikes or falling
out of the world costs one and returns you to your last checkpoint.

---

## Architecture

Rendering is kept strictly separate from game logic, and the code is split into
small, single-responsibility modules. No globals; shared systems are passed
explicitly to the scenes.

```
src/
├─ main.ts                # entry point: boots the Game
├─ styles.css             # page shell + the one HTML overlay (name entry)
├─ game/                  # engine core
│  ├─ Game.ts             # fixed-timestep loop, DOM/pointer wiring
│  ├─ Renderer.ts         # canvas, DPR, letterboxing, world/UI transforms
│  ├─ Camera.ts           # smooth follow + world-bounds clamping
│  ├─ Background.ts       # gradient sky, parallax hills, bubbles
│  ├─ Level.ts            # runtime world: steps physics + interactions
│  ├─ constants.ts        # physics tuning + colour palette
│  └─ types.ts            # shared type vocabulary + level schema
├─ entities/              # self-contained game objects (logic + draw)
│  ├─ Ball.ts             # the hero: momentum, gravity, friction, bounce
│  ├─ Platform.ts         # static / moving / falling platforms
│  ├─ Ring.ts  Spikes.ts  Switch.ts  Gate.ts  Checkpoint.ts  Goal.ts
├─ scenes/                # screen states behind a SceneManager
│  ├─ Scene.ts  SceneManager.ts
│  ├─ LandingScene.ts  GetReadyScene.ts  PlayScene.ts
│  └─ GameOverScene.ts  VictoryScene.ts
├─ ui/                    # canvas-drawn HUD & widgets
│  ├─ HUD.ts  Button.ts  TouchControls.ts  draw.ts
├─ components/            # the single DOM overlay
│  └─ LandingForm.ts      # native <input> so mobile keyboards work
├─ level/
│  └─ level1.ts           # the authored level data (original layout)
├─ utils/                 # Vec2, math, collision, AudioSynth, Input, Storage…
└─ assets/                # (no binaries — see assets/README.md)
```

### How it fits together

- **`Game`** owns a fixed-timestep loop (physics run at 120 Hz via an
  accumulator, so behaviour is frame-rate independent and tunnel-free) and
  routes resize + unified pointer events to the active scene.
- **`SceneManager`** swaps between the five scenes; transitions are deferred to
  a safe point so a scene never tears itself down mid-update.
- **`PlayScene`** drives a **`Level`**, which builds live **entities** from the
  data in `level/level1.ts`, steps the **`Ball`** physics, resolves every
  interaction (rings, spikes, switch/gate, moving/falling platforms,
  checkpoint, goal), and reports per-frame events back for sound + UI.
- **Collision** is circle-vs-AABB with minimum-translation resolution
  (`utils/collision.ts`); the ball carries momentum and gets a springy
  restitution on landing for the signature bounce.
- **Audio** is fully synthesised with the Web Audio API (`utils/AudioSynth.ts`)
  and unlocked on the first user gesture.

---

## Getting started

Requires Node 18+.

```bash
npm install     # install dependencies
npm run dev     # start the dev server (opens the browser)
npm run build   # type-check + production build to dist/
npm run preview # preview the production build locally
```

---

## Deployment (GitHub Pages)

The Vite config uses a **relative base** (`base: './'`), so the built `dist/`
works from any GitHub Pages sub-path without further configuration.

### Option A — one command with the `gh-pages` package (included)

```bash
# once, if this folder isn't its own repo yet:
git init && git add . && git commit -m "Red Bounce Adventure"
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main

# then, any time you want to publish:
npm run deploy   # builds and pushes dist/ to the gh-pages branch
```

Then in the repo: **Settings → Pages → Build and deployment → Source:**
_Deploy from a branch_, branch **`gh-pages`** / root. Your game will be live at
`https://<you>.github.io/<repo>/`.

### Option B — GitHub Actions

Commit the repo, add a workflow that runs `npm ci && npm run build` and
publishes `dist/` with `actions/deploy-pages`. Set Pages source to
_GitHub Actions_.

### Option C — any static host

`npm run build` produces a plain static `dist/` folder — drop it on Netlify,
Vercel, Cloudflare Pages, or any static file server.

---

## License

Released under the [MIT License](./LICENSE).

## Disclaimer

This project is a fan-made original game inspired by classic bouncing-ball
platformers. It is not affiliated with or endorsed by Nokia. All graphics,
sounds, level design, and code are original and created for this project.
