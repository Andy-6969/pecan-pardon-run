# Pecan's Pardon Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Andy-6969/pecan-pardon-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Andy-6969/pecan-pardon-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Pecan's Pardon Run** is a Thanksgiving turkey escape game for keyboard and mouse, built for the [make.fun](https://make.fun) "Make the best turkey escape game" bounty. You are Pecan, a bronze turkey who would rather not be dinner. Farmer Bramble is right behind you with the carving knife, the oven is preheated to 425°F, and the Governor's Pardon Gate is 1,900 m away. Plain canvas 2D, no library, no network: every drawing and every sound is made in code.

![The kitchen: an oven blasts ahead while Farmer Bramble aims the carving knife, warning KNIFE LOW, JUMP](screenshots/1-kitchen-chase.jpg)

- **5 stages, one file each** in `game/stages/`: The Farmyard, The Cornfield, The Barn, The Kitchen (425°F) and Pardon Road. Each strings its own weighted hazard patterns, has its own farmer lines and speed, and three goals.
- **A farmer who chases, searches and corners you** (`game/sim/farmer-ai.js`): CHASING, a telegraphed LUNGE you slip by jumping, sprinting or dashing (miss it and he lands FLAT ON HIS FACE), AIMING THE KNIFE high (duck) or low (jump), SEARCHING a hiding spot, giving up, DISTRACTED by a corn decoy, and GOT YOU.
- **13 hazards**: split-rail fences, mud, rolling pumpkins, crows at head height, low barn beams, a pitchfork, barrels, ovens that glow then blast flame along the floor, knife racks that drop a carving knife, gravy spills, rolling pins, hot pies and the farmer's thrown carving knives.
- **4 hiding spots** (hay bale, corn shock, tablecloth table, woodpile): duck into one while the farmer is far enough not to see, hold your nerve while he searches, and he falls back. Dive in under his nose and he yanks you out.
- **Moves**: run, sprint on stamina, brake, jump and one mid-air flap (hold to glide), duck and slide, feather dash, corn decoy (click).
- **Feel**: close-shave bonuses, a x1-x5 combo, SPOTTED / KNIFE warnings, red vignette when he is in lunging range, screen shake, feather bursts, and WebAudio sound: gobbles, flaps, the knife's shing, the oven's roar, a barn-dance tune that speeds up each stage.
- **A reason to run again**: 15 stage goals and a medal per stage, 3 difficulties (Sprout, Fair Fowl, Harvest Moon x1.5 score), practice starts for every stage you have reached, 4 tail plumes unlocked by best score, best score and the last five runs on the end ledger.
- **End screens**: CAUGHT (dinner is at six) or PARDONED, both with the run ledger and RUN AGAIN.

## Controls

| Key | Action |
| --- | --- |
| Space / W / ↑ | jump; again in the air to flap; hold to glide |
| S / ↓ | duck and slide; at a hiding spot, hide |
| D / → | sprint (stamina) |
| A / ← | brake (wait out an oven) |
| Shift | feather dash |
| Click / E | toss a corn decoy (5 corn) |
| P, M | pause, sound |

## Run it

```
node serve.ts 8080      # then open http://localhost:8080 in desktop Chrome
node tools/simtest.mjs  # course and chase rules, headless
```

`main.ts` hands the entry in (copies `game/` and `screenshots/`, writes `dossier.json` with the kit's `vendor/makefun-game.ts`). The screenshots are real frames of the game, taken by `tools/shots.mjs` in headless Chrome from the `?shot=` scenes in `game/shots/`, where an autopilot plays seeded runs with the same keys a player uses.

## Layout

```
game/main.js            title -> run -> end loop, fixed 120 Hz step
game/stages/*.js        the five stages: patterns, goals, farmer lines
game/sim/               step, course, turkey, farmer-ai, hazards, hiding, scoring
game/render/, game/art/ the world, the turkey, the farmer, hazards, scenes, particles
game/ui/                HUD, title screen, end screen
game/audio/             synthesised sound effects and music
game/shots/             screenshot scenes and the autopilot
```

MIT licensed. Original game: its own name, characters, art and sound.
