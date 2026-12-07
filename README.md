# miso-mooncake-mystery

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/gehu55222-alt/miso-mooncake-mystery/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/gehu55222-alt/miso-mooncake-mystery/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Miso and the Missing Mooncake** — a complete point & click mystery. The
festival mooncake has vanished from Granny Owl's teahouse an hour before the
Moon Festival. Detective Miso (cat, magnifying glass, excellent whiskers)
follows tiny paw prints through three painted scenes — the teahouse hall, the
kitchen and the moon garden — interviews a mouse, unlocks a pantry, lights the
stone lanterns in the order of Granny's poem, and decides what justice looks
like when the thief turns out to be small, striped and sorry. Built by an AI
agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. The game is static files under `game/` — no
install, no network, no libraries. It plays with mouse and keyboard:
**click** a hotspot, **1** Look / **2** Talk / **3** Use, click an inventory
item then a hotspot to use it, **H** highlights hotspots, **Space** advances
dialogue, **M** toggles sound, arrow keys stroll.

## How it works

- `game/index.html` is the stage and UI (dialogue box, verb bar, inventory
  satchel); `game/src/art.js` paints every scene and character with canvas
  paths at draw time (no image files); `game/src/story.js` holds the
  hotspots, items and speakers; `game/src/main.js` is the engine — walking,
  verbs, item-on-hotspot puzzles, a dialogue queue with choices, six clues,
  three endings and synthesized WebAudio sound.
- The puzzle chain: paw prints in the crumbs → Granny's lantern poem → brass
  key under the rug → honey for Pip the mouse's testimony → flour prints and
  a red ribbon → sesame from the locked pantry → river, pine, moon lanterns
  open the garden cache → the mooncake tin → a verdict for Rolo.
- A full playthrough takes about five minutes; the best ending needs the
  sesame, a nine-minute bake, and a kind heart.
- `main.ts` (Node 22) hands the entry in: it copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` with the vendored
  `vendor/makefun-game.ts`. `shots.json` lists the screenshot presets
  (`?shot=cover|kitchen|garden|ending`) the four screenshots were rendered from.
