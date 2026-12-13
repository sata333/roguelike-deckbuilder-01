# 🌊 The Ninth Tide

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sata333/roguelike-deckbuilder-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sata333/roguelike-deckbuilder-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder in the browser. You are the tide-priest, sailing a
drowned clockwork archipelago island by island. Chart a path through battles,
elites, markets, shrines and sunken vaults, build your deck from 34 cards and
10 relics, and face **the Drowned Chronarch** before the ninth tide takes all.

![Combat](screenshots/1-combat.jpg)

## How to play

- **Chart your course** — each run is a branching map of 13 rows. Pick the next
  reachable island: ⚔️ battle, 💀 elite, 🔥 rest cove, 🛒 lantern market,
  ❓ event, 💎 treasure vault, and the 👑 boss at the top.
- **Fight** — you have 3 energy per turn and draw 5 cards. Click a card to
  play it; targeted cards then ask you to click an enemy. Enemy intent
  bubbles telegraph exactly what they will do next turn, so plan your Block.
- **Build** — after each battle choose 1 of 3 cards (or skip). Elites and
  vaults grant relics with permanent passive effects. Rest coves heal you or
  upgrade a card; markets sell cards and relics and can remove a card from
  your deck.
- **Statuses** — Vulnerable (takes 50% more damage), Weak (deals 25% less),
  Burn (damage over time), Strength (bonus attack damage), plus Block,
  Exhaust and Retain card keywords.
- **Win or drown** — beat the boss for victory; either way you get a score
  breakdown and can sail again with a fresh map. A full run takes about
  15–25 minutes; death is permanent, but every seed sails differently.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Choose islands, play cards, pick targets and rewards |
| `1`–`9` | Select / play the card in that hand slot |
| `E` or `Space` | End turn |
| `Esc` | Cancel targeting / close overlay |
| `D` | Deck viewer |
| `M` | Map viewer |

Add `?seed=N` to the URL for a reproducible run (same map, same shuffles).
Screenshot staging: `?shot=combat|map|reward|boss&seed=9`.

## Features

- 34 distinct cards across starter/common/uncommon/rare, every one upgradeable
  (draw, energy, multi-hit, scaling, exhaust, retain, gold, healing…)
- 9 enemy types with telegraphed intents, elites, and a 150-HP boss
- Branching 13-row map with path history, shops, rest sites, 5 story events,
  treasure vaults, 10 relics, gold economy
- Damage numbers, hit flash, particles, turn banners, generated WebAudio
  sound effects with mute — zero image/audio files, all art is SVG/CSS in code
- Fully static and offline: no network requests, no external fonts or assets

## Run locally

```sh
node serve.ts        # then open http://localhost:8077/
node main.ts         # build the make.fun bundle into $MAKEFUN_OUTPUT_DIR (or /output)
```

Requires Node 22+. The game itself is plain HTML/CSS/ES modules under `game/`.

## License

MIT — see [LICENSE](LICENSE).
