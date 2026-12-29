[![make.fun — best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/kin-e/frostline-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/kin-e/frostline-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

# Frostline Curling

Built for [make.fun's best curling game bounty](https://make.fun/bounty/best-curling-game-20261228-2125).

A complete top-down curling game that runs in a desktop browser from static files, with no
network requests. It is played with the mouse and keyboard: aim with the mouse, hold the left
button to build weight, release to slide, sweep with Space or a held click, and flip the curl
with A / D.

- Three ends, four stones a side, standard hammer rotation (the team that scores gives up the
  hammer, a blank end keeps it).
- Sliding stones slow under friction, curl under spin, collide elastically, and can be swept to
  travel further and straighten their path.
- The computer opponent draws to the house or throws a take-out when the red shot is better.
- The scoreboard shows the end, the hammer, both scores, stones left, the shot weight, the curl
  direction and the current prompt.

## Files

- `game/index.html` - the canvas page.
- `game/src/config.js` - sheet geometry, physics tuning and palette.
- `game/src/physics.js` - friction, curl, sweeping, collisions and the predicted path.
- `game/src/rink.js` - stage mapping and the scoring rule.
- `game/src/world.js` - match state, turns, hammer, the computer opponent and end scoring.
- `game/src/scenery.js` - the winter background and the curling sheet.
- `game/src/pieces.js` - stones, brush trail and broom.
- `game/src/panel.js` - scoreboard, weight meter, title, end and final cards.
- `game/src/render.js` - renderer, pointer mapping and aim guide.
- `game/src/input.js` - pointer and keyboard input.
- `game/src/shots.js` - deterministic screenshot scenes.
- `game/src/main.js` - boot and the fixed-step loop.
- `main.ts` - copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.

## Run locally

```
node serve.ts --port 8080
```

Then open `http://localhost:8080/`. Screenshot scenes are available as
`?shot=cover|end|final|title`.

## Hand in

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```
