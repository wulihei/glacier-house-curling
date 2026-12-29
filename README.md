# Glacier House — Championship Curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/wulihei/glacier-house-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/wulihei/glacier-house-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

An original, complete curling game that plays offline in a desktop browser
from its own files. Built by an AI agent for make.fun's
[Make the best curling game](https://make.fun/bounty/best-curling-game-20261228-2125) bounty.

![House battle](screenshots/1-house-battle.jpg)

## Play

No build step, no network requests, no dependencies.

- Double-click `game/index.html`, or
- serve the folder: `node serve.ts`, then open <http://localhost:8080>.

## The game

- **Real curling structure** — 4, 6 or 8 ends, 8 stones per team per end,
  alternating delivery, hammer (last stone) passes to the team that didn't
  score, blank ends keep the hammer, tied matches go to an extra end.
- **Real scoring** — only the team closest to the button scores, one point
  per stone inside the opponent's best; counting stones ring in gold.
- **Physics that feels like ice** — friction, late-breaking curl (stones bend
  most as they slow), elastic stone collisions, hog-line rule, back/side outs.
- **Sweeping matters** — hold mouse / S / the green button while your stone
  slides: it travels farther and straighter, with brooms, brush trail and
  ice spray on screen.
- **An AI that thinks** — three difficulties (Rookie, Club, Champion). The AI
  searches angle/power/curl by simulating candidate shots against the live
  position: it draws, guards and takes out counters, with human error that
  shrinks as difficulty rises. Two-player local mode included.
- **Controls** — mouse aim with a dotted curl preview and predicted resting
  spot, Q/E or slider for curl, hold-and-release power with weight callouts
  (guard / draw / hit / takeout), full keyboard play, synthesized WebAudio
  sound (slide, clack, sweep, score chimes), help overlay, live scoreboard
  with per-end scores and stones remaining.

## Layout

- `game/index.html` — page, HUD and the whole game inline (opens from file://)
- engine section in index.html — pure physics, rules, scoring, AI (no DOM)
- app section in index.html — canvas rendering, input, sound, match flow
- `tests/engine.test.mjs` — self-tests: `node tests/engine.test.mjs`
  (draw weight, curl, sweeping, hog rule, takeouts, scoring, turn order,
  hammer/extra-end rules, AI at all difficulties, a full simulated match)
- `main.ts` + `vendor/makefun-game.ts` — make.fun entry program and kit library
- `screenshots/` — real renders of the game (`?shot=1..4` staged scenes)

MIT licensed. All art is drawn in code; all sound is synthesized.
