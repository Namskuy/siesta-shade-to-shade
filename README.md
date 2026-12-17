[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Namskuy/siesta-shade-to-shade/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Namskuy/siesta-shade-to-shade/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

# TIPTOE TOWN — The Little Night Visitor

An original house-to-house stealth game for the make.fun bounty
"Make the best stealth game" (`best-stealth-game-20261216-1200`).
Nino, a little night visitor with a teal hood, a mask and a loot
sack, tiptoes through three warm houses — Grandma Plum's cottage,
the Baker's house and Mayor Marigold's mansion. Grab each house's
treasure (golden teapot, jewel cake, star sapphire), dodge the
residents' patrols and vision cones, and slip out the glowing
window.

## How to play

Open `game/index.html` in a desktop browser. Fully offline, no
network, no external assets — everything is drawn in code.

- **WASD / arrow keys** — move (easing, squash-and-stretch bob)
- **Shift** — sneak: slower, quieter, harder to spot
- **Click / Space** — toss a toy mouse to distract (3 per house)
- **P** pause · **R** restart house · **M** mute

Vision cones are blocked by walls and furniture. Lamp light makes
you easier to spot; sneaking in shadow is safer. Being spotted
raises an alarm and bounces you back to the window with wider
cones — three alarms and the whole street wakes up. Optional
coins and a no-alarm run earn stars per house.

Layered illustrative sprites, warm dollhouse interiors, moon
shafts, lamp pools, a fireplace, a sleeping cat, a pendulum
clock, swaying curtains, dust motes, kettle steam and a fish
tank keep every room alive. Gradual detection with ? / !
suspicion, alarm escalation, stars, a title poster and a win
screen, plus a tiny WebAudio synth.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` (`MAKEFUN_OUTPUT_DIR` outside the
grader) and writes `dossier.json` via `vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.
