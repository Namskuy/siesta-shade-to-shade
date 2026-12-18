// LAST TRAIN TO DAWN — a sleeping-car stealth game (Node 22, standard
// library only). Pip the fox courier sneaks four carriages of the night
// train before dawn, lifting each treasure and slipping through the dawn
// door unseen. The game is this repository's game/ folder — plain static
// files a desktop browser plays offline, keyboard and mouse, no network.
// This program hands it in: it copies game/ and screenshots/ from beside
// this file to /output (MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the kit's vendored buildDossier, unchanged.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(join(out, 'dossier.json'), buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
}));
// Deterministic by construction: the same repository always copies the
// same bytes and buildDossier derives dossier.json from them alone, so
// the grader's two runs match byte for byte.
console.log('LAST TRAIN TO DAWN handed in: game/, screenshots/ and dossier.json written to ' + out);
