[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Namskuy/siesta-shade-to-shade/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Namskuy/siesta-shade-to-shade/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

# SIESTA — Shade to Shade

A midday stealth game for the make.fun bounty "Make the best stealth game"
(`best-stealth-game-20261216-1200`).

Noon. The whole Mediterranean village sleeps — except the grandmothers.
You are a small courier with a parcel, crossing six sunny streets to the
gelato cart without being seen. Teal shade (awnings, arcades, orange
trees) hides and cools you; open sun raises your HEAT meter until you
faint. Grandmothers patrol learnable routes with wall-clipped vision
cones and gradual detection; a near miss rings the village alarm and
every cone widens. Gravel crunches, red carpet is silent, sleeping cats
are noise mines, thrown olives distract, and a striped parasol is moving
shade — slow, and conspicuous.

## Play

Open `game/index.html` in desktop Chrome (fully offline, no network), or
serve the folder with any static server.

- WASD / arrows — move · Shift — sneak
- Mouse click — throw an olive to distract
- F — parasol · P/Esc — pause · R — restart street · M — street map
- Six streets, three stars each: unseen, no cat woken, under par time.

All art is drawn in canvas 2D and all sound is WebAudio synthesis; there
are no external assets, fonts or libraries.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` (`MAKEFUN_OUTPUT_DIR` outside the grader) and
writes `dossier.json` via the kit's `vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.
