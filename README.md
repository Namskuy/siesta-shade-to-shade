[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Namskuy/siesta-shade-to-shade/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Namskuy/siesta-shade-to-shade/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
# PRESSRUN — Steal the Dawn Plates

A newsboy slips into a midnight printing house to steal the printing
plates of the dawn edition. Every few seconds the great press **roars**
— and while it roars, your footsteps are masked. Steam valves slice
lantern vision cones in two. Lantern guards, a scent-tracking press
dog, brass cameras, creaky pallets, ink spills, a locked gate and a
master key stand between you and the green door.

Art: sprite sheets, press-hall background, menu and HUD reference
generated for this game and cut/alpha-keyed by `tools/cut_assets.py`;
each of the 6 levels is a graded/flipped/cropped variation of the hall
with its own cover layout. All sound is procedural Web Audio.

## How to play

Open `game/index.html` in a desktop browser. No network needed.

- **WASD / arrows** — move · **SHIFT** — sneak (slow, quiet, small)
- **CLICK** — throw a gold type-block decoy; guards investigate the clink
- **E / Space** — steam valve, light breaker, gate, vent
- **Q** — ink smoke (breaks detection and the dog's scent)
- **P** pause · **R** restart · **M** mute

Steal every plate, pocket gold type sorts for bonus, exit green.
Detection is gradual (? → !) and drains when you break sight — a
near-miss is recoverable. Caught costs an alarm and sends you back to
the shadows with plates kept. Zero alarms earns the **GHOST** rank.

## What's inside

- 6 handcrafted levels: First Edition, Paper Mountain, Ink & Ivory,
  The Kennel Shift, Camera Row, Dawn Deadline
- Signature press-roar noise masking + steam valves that cut
  raycast vision cones (cones are clipped by cover in real time)
- 3-state guard AI (patrol → suspicious → alert), captain, spotter,
  editor, scent dog that barks guards over, sweeping brass cameras
- Traps & gadgets: creaky pallets, ink spills with footprints,
  locked gate + master key, light breaker, vents, decoys, ink smoke
- Brass HUD: noise gauge with press-cycle bar, plates counter,
  suspicion eye, gadget hotbar; pause modal and Ghost stage-clear card
- Source split by system in `game/src/` (levels, engine, audio,
  render, hud, main); `node harness.js` runs 26 logic checks
