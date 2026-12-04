# VOID CARTOGRAPHER — Chart a Star Sector: Scan Worlds, Dodge Pirates, Dock Home Rich

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/xenopatijaya/best-space-exploration-game-20261204-v1/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/xenopatijaya/best-space-exploration-game-20261204-v1/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Entry for [make.fun — "Make the best space exploration game"](https://make.fun/bounty/best-space-exploration-game-20261204-1200) (`best-space-exploration-game-20261204-1200`, $175, top 50 paid).

**VOID CARTOGRAPHER** is a complete space exploration game that runs offline in a desktop browser from its own files — no build step, no network, no external assets. You pilot a survey ship across a star sector bigger than the screen: thrust-and-drift flight through three-layer parallax starfields, nine kinds of large textured worlds to find, and one signature verb — **SCAN**. Hold E beside a world and watch the scan rings travel ship-to-planet while data streams home; the find lands in your discovery log with its temperature, habitability and yield. Between worlds: asteroid fields that bite, radiation storms that drain your hull, and pirate drones that chase and shoot. Dock at the home station to repair, refuel and buy five upgrade tracks, work a five-mission chain, and finish with the Grand Survey — every world charted, home again, ranked S/A/B/C.

## The survey

- **Three ships that fly differently.** KESTREL (balanced surveyor), DART (fast, fragile, quick scanner) and HAULER (slow, armoured, +50% yields), each with its own silhouette, cargo pods or scanner dish, stat bars and blinking nav lights.
- **Three sectors, 27 worlds.** *Kepler Verge* (8 worlds, gentle), *The Ember Reach* (9, hazard belt) and *Void Marsh* (10, deep survey with a gravity anomaly). Ringed gas giants with storm spots, ocean and terran worlds with continents and clouds, cratered deserts, ice worlds with polar caps, volcanic worlds with glowing cracks, crystal worlds, a derelict station with one stubborn beacon, comets with tails — every world named, labelled with distance and survey state.
- **Scanning is the game.** Fly inside scanner range and hold E (or Space, or mouse): expanding rings, a progress arc with percentage, data particles streaming from the planet's limb into your ship. Completion bursts, logs the find, and pays Survey Data, Ore and Credits (comets and ice worlds top up your fuel too).
- **Survival economics.** Thrust and boost burn fuel; asteroids, pirate bolts and storms chew hull. Salvage crates drift near worlds. Run dry and drift for six seconds and a rescue tow drags you home for 15% of your credits — nobody soft-locks.
- **Dock, repair, upgrade.** The home station's bay sells repairs and fuel by the point, plus five three-tier tracks: Engine, Scanner, Plating, Fuel Tanks and Cargo Bay. Every tier is visible on the bay screen.
- **Hazards with teeth.** Asteroid fields bounce and damage by impact speed; storms drift across lanes draining hull under a warning banner; pirate drones patrol home worlds, chase inside 720 units, fire led bolts, and can be stunned with an EMP pulse (F) that also clears their fire.
- **Five missions, one finale.** Chart 3 worlds → recover 120 ore → survey the far giant → weather a storm for 15 seconds → Grand Survey: chart every world and dock home. Victory ranks S/A/B/C on completeness, hull preserved, data hauled and time; a wreck shows exactly what was found before the end.
- **Navigation that reads.** A live sector minimap, a full map (M) you can click to set a nav target, Q to cycle targets, bracket markers and an edge arrow with distance — you always know where the next world is.

## Controls

| Input | Action |
| --- | --- |
| W A S D / arrows | Fly (thrust + drift) |
| SHIFT / N | Boost |
| B / CTRL | Brake |
| E / SPACE (hold) | Scan a world · dock at home |
| Mouse hold | Scan |
| F | EMP pulse (stuns pirates) |
| Q | Cycle nav target |
| Click a world | Set nav target |
| M / TAB | Sector map |
| U | Undock |
| P / ESC | Pause |
| R | Restart after victory/wreck |
| V | Mute |
| ← → / ↑ ↓ | Menu: choose ship / sector |
| ENTER / click | Launch, confirm |

## Screens and HUD

The menu shows its scope in the first frame: three ship cards with live previews and stat bars, three sector cards with mini-maps, and a how-to-survey rail over a drifting live sector. In flight the HUD keeps to the edges so space fills the middle: sector banner and objective tracker top-left, the SURVEY DATA resource figure in 52px editorial type top-right with credits and ore, sector minimap top-centre, hull/fuel bars with numbers and velocity bottom-left, and the **discovery log** bottom-right — your last four finds with yields, always on screen. Speed reads in a still: engine flames, thrust particles, velocity streaks. The dock bay, full map, pause, Grand Survey results (rank medallion, stats table, complete discovery log) and wreck screens are all real game states. Sound is fully synthesised WebAudio — engine hum, rising scan pings, discovery chimes, alarms, dock clunks, victory jingle — with a mute toggle.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand-in check:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` — the playable game: `index.html` plus ES modules in `game/src/`, hand-written canvas 2D, no library. One job per file: `config` (ships, sectors, planets, upgrades, missions), `random` (seeded RNG), `input`, `audio` (synthesised WebAudio), `sector` (world generation), `ship` (flight model, EMP, rescue tow), `planets` (scan maths and yields), `hazards` (asteroids, storms, pirates, salvage), `missions` (the five-mission chain and victory rank), `render` (nebula, planets, station, ship, scan effect), `hud` (editorial HUD, minimap, discovery log), `ui` (menu, dock bay, map, pause, results, wreck), `shots` (screenshot staging), `main` (state, loop, wiring).
- `screenshots/` — four real 1280×720 renders of the game (mid-scan cover at the ringed giant with a pirate closing in, ship/sector menu, station upgrade bay, Grand Survey results).
- `main.ts` — copies `game/` and `screenshots/` to the output and writes `dossier.json` via `vendor/makefun-game.ts` (kit copy, unchanged).
- `serve.ts` — local static server for `game/`.

Original idea, art, sounds and names. MIT licensed — see `LICENSE`.
