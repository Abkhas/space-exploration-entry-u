# THE PERSEPHONE BLOOM

![make.fun](https://img.shields.io/badge/make.fun-bounty-blue) ![Node](https://img.shields.io/badge/node-22-green)

A space exploration game for the [make.fun bounty: Best Space Exploration Game ($175 USDC)](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

**Captain Amara Diallo** flies the light-trawler **SV NECTAR** along the bloom front of the dark world **PERSEPHONE**, gathering bloom-light to deliver to **ORPHEUS STATION** — a station in permanent shadow that goes dark without it — before the bloom ends. PERSEPHONE flowers once in 400 years and lasts 5 sols; the front sweeps down its face, and only the front has pollen: behind it the fields are SPENT, ahead of it UNBLOOMED. Bloom-moths ride the front; the ship FOLLOWS them — it never escorts them.

**The loop, in one line: LIGHT is both the fuel and the cargo** — every mile flown burns the light ORPHEUS was hired to receive. The scan finds the moth-road slipstream (−3 LIGHT per leg), the underbloom hides heart-pollen at a hull cost, and BURN THE BLOOM flies for 0 LIGHT by burning the bloom itself.

## Run

```sh
node main.ts
```

Or serve the game and play it in a desktop browser:

```sh
python3 -m http.server 8123 --directory game
# open http://localhost:8123/?shot=1 (or 2, 3, 4 for the staged frames)
```

## Controls

- **WASD** thrust (with drift) · **1–7** select a leg · **ENTER** fly
- **SPACE** scan (finds the moth-road at COROLLA) · **B** burn the bloom
- **U** enter the underbloom from STAMEN · **R** restart after ORPHEUS
- **8 / 9 / 0** detour legs

## Structure

- `game/src/state.js` — one reconciled save state, played forward shot by shot
- `game/src/worlds.js` — fields, legs, pollen, ORPHEUS + DEMETER
- `game/src/bloom.js` — the bloom front: position per shot, spent fields, render
- `game/src/moths.js` — the bloom-moths and the moth-road slipstream
- `game/src/render.js` — canvas renderer: orbital map, underbloom, 4 shots
- `game/src/main.js` — playable loop + deterministic `?shot=` mode
- `main.ts` — hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — make.fun library, byte-identical to the kit starter
