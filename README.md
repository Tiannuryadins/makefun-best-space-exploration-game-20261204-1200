# VOIDCARTOGRAPHER — chart 14 worlds, slingshot gravity wells, scan anomalies, build 8 modules, light the Beacon before the Void eats the map

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Tiannuryadins/makefun-best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Tiannuryadins/makefun-best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

An original space exploration game for the [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty on make.fun.

## The hook

**Chart it before the Void eats it.** The Void Tide rolls in from the west, erasing the star map world by world. A world you charted before it is eaten pays memorial data; a world eaten uncharted is a blank page forever. Chart 8 of 14 named worlds, then light the Beacon ★ in the far east.

## The systems (all visible in the screenshots)

- **14 named worlds, 10 kinds** — Pelluna (ocean), Saffra (desert), Vostok-9 (ice), Cindervale (lava), Mirelle (jungle), Amethyst Reach (crystal), Ondine, Tumbaga (gas giant), The Hollow Archive (ruin), Frostbite, Verdance, Last Ember, plus Kestrel Dock and Port Meridian trade stations. Each kind yields differently: crystal, fuel ice, survey data, archive lore.
- **Scan → land → choose** — hold orbit and press E to scan and chart; press F to land and pick mine/harvest, deep survey (more data, hull risk — lava bites), or hail the locals for trades and gifts.
- **Gravity slingshots** — Solenne Star and The Maw black hole bend your course; a fast close pass pays data and the Slingshot feat, too close burns hull.
- **5 anomalies** — Derelict Ark "Sorrow", Singing Nebula, Glass Asteroid Field (real asteroid strikes), Distress Beacon K-4, Mirror Comet.
- **3 rolling contracts** — chart worlds, deliver crystal, scan, find anomalies, gather data; paid in credits, replaced as you fulfil them.
- **8 ship modules** at stations — Ion Engine, Big Tank, Deep Scanner, Aegis Shield, Crystal Drill, Cargo Hold, Void Sails, Beacon Key — plus refuel, repair and crystal selling.
- **16 feats** — First Chart to All 14 Worlds, Void Grazer, Crystal Baron, Hot Landing, Archive Reader, No-Scratch Run, Speed Charter, Beacon Lighter…
- **Full captain's HUD** — fuel/hull/crystal/data/credits/charted/Tide % on top; contracts, modules and feats on the left rail; target card, sector minimap and captain's log of every discovery on the right.

## Controls

**WASD / arrows** thrust · **SHIFT** boost · **SPACE** brake · **E** scan · **F** land/dock/light Beacon · **Click a world** autopilot course · **P** pause · **M** mute · **R** new voyage.

## Play

Static files only — no network, no libraries, all art canvas-drawn, sounds WebAudio. Open `game/index.html` in a desktop browser, or serve the folder (`node serve.ts`).

## Verification

- Self-test (`?selftest=1`): 14 planets, 5 anomalies, 8 modules, 16 feats, orbit detection, scan charts a planet, landing yields crystal, Tide eats a planet, anomaly discovery.
- Screenshots are real headless-Chrome renders staged via `?shot=title|play|shop|end`.
