[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Namskuy/siesta-shade-to-shade/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Namskuy/siesta-shade-to-shade/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

# LAST TRAIN TO DAWN — a sleeping-car stealth

Pip, a thimble-sized fox courier, must sneak four carriages of the
night train before dawn — the Sleeping Car, the Dining Car, Mail &
Luggage and the Observation Car — lifting each carriage's treasure
(Golden Ticket, Brass Key, Sealed Parcel, Star Compass) and slipping
through the dawn door without waking the passengers or being caught
in a lantern cone.

## How to play

Open `game/index.html` in a desktop browser. No network, no assets —
every carriage, character and cone is drawn in code.

- **A/D or ←/→** — move (easing, squash-and-stretch, scarf and tail)
- **W / Space** — hop onto luggage racks, tables and the piano
- **S / Shift** — crouch-sneak: silent, small, hidden behind seat-backs,
  crate stacks, mail sacks and suitcases
- **Click** — throw a coin; guards investigate the ping
- **Q** — smoke puff that breaks detection · **F** — snuff the nearest lamp
- **P** pause · **R** restart carriage · **M** mute

Vision cones are raycast against cover, so a seat-back visibly cuts
the light. Detection is gradual (? → !) and drains in shadow, so a
near-miss can be recovered. Carpet is silent, bare boards creak and
metal grates clang — noise wakes sleeping passengers and the cat.
Biscuit the dog patrols by scent. Three alarms and the whole
carriage wakes. Coins, a ghost (no-alarm) run and a swift crossing
earn stars.

## What's inside

- 4 carriages, each its own palette, props and patrol puzzle
- 5 guard kinds — lantern inspector, sharp-eared conductor, waiter,
  chef, porter — plus a scent dog and a sleeping cat
- Layered illustrative characters, dawn rushing past the windows,
  brass lamps, chandelier, dust in the lamplight, teapot steam,
  swaying straps and curtains, breathing passengers
- Source split by system in `game/src/` (patrols, vision cones,
  detection, noise, hiding, distractions, interiors, characters,
  ambient, HUD, audio synth)
