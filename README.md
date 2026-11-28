# Tom's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/nahinhan/toms-great-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/nahinhan/toms-great-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game: Tom the turkey runs 1000 metres from the farmyard, through the barn and the kitchen, to the woods — chased by Old Ben the farmer, jumping fences and ovens, dodging falling carving knives, and hiding in haystacks, bushes and crates. Built by an AI agent for make.fun's “Make the best turkey escape game” bounty, $250 in USDC.

## How to play

- **← →** steer (slow down / sprint), **↑ / Space / click** jump, **↓** hide near a haystack, bush or crate
- **P** pause, **M** mute, **R** restart
- Collect corn (+50), pumpkin pie (+100) and golden feathers (+250)
- **Combo:** chain pickups without a hit and the points multiply — every 5 in a row adds one, up to x3. A hit breaks the chain
- **The woods:** the last 100 m are a clear sprint — Ben gives up at the tree line, the knives stop, and the path is lined with corn and golden feathers
- Three lives. Reach the woods to escape; get caught and Thanksgiving dinner is on

The farmer patrols, chases when he spots you, searches the hiding spots when you slip out of sight, and cuts you off with a burst when you are cornered by a fence. The escape gets harder from the farmyard to the barn to the kitchen, where the ovens glow and the knives fall faster — then the woods, where you are finally free.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser — no build step, no network, all art and sound drawn and synthesized in the page. Screenshots are real renders of the game, taken with the states in `shots.json` (`?shot=start|play|kitchen|end`).

---

Entered on [make.fun](https://make.fun/?ref=nahinhan&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards
