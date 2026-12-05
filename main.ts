// VOIDCARTOGRAPHER — a best-space-exploration-game-20261204-1200 entry (Node 22,
// standard library only). The game is this directory's game/ folder: plain static
// files a desktop browser loads offline (game/index.html + style.css + main.js,
// no library, no network request). This program hands it in: it copies game/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library.
//
// The game: chart 14 named worlds (ocean, desert, ice, lava, jungle, crystal,
// gas giant, ruin archive, trade stations) before the Void Tide eats the map
// from the west — a world charted before it is eaten pays memorial data, a
// world eaten uncharted is blank forever. Slingshot two gravity wells (Solenne
// Star, The Maw black hole), scan worlds in orbit, land and choose mine / deep
// survey / hail, find 5 anomalies, fulfil 3 rolling contracts, mine and sell
// crystal, dock at stations to buy 8 ship modules (ion engine, big tank, deep
// scanner, aegis shield, crystal drill, cargo hold, void sails, beacon key),
// repair and refuel, earn 16 feats, dodge the Glass Asteroid Field, and light
// the Beacon in the far east with 8 charted worlds to win. Fuel, hull,
// crystal, data and credits are always on the top bar; the captain's log,
// contracts, modules, feats, target card and sector minimap fill both rails.
// Keyboard thrust/boost/brake/scan/land plus mouse autopilot courses, pause,
// mute, WebAudio bleeps, and a ?selftest=1 harness. Screenshots are real
// renders staged through ?shot=title|play|shop|end.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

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

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
