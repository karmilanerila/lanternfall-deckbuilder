# 🏮 Lanternfall — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/karmilanerila/lanternfall-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/karmilanerila/lanternfall-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

The harbor drowned, the fog learned your name, and every card you burn lights
one more room of the road home. **Lanternfall** is a complete roguelike
deckbuilder that plays offline in desktop Chrome from static files — no build
step, no network, no libraries.

## The hook: Ember

Every card you play feeds the **Ember** meter. Ember cards scale with it, and
**Emberfall** spends the whole meter on one enormous hit — so every turn asks:
cash in now, or burn one more card and risk the intent above the enemy's head?

## What's inside

- **24 unique cards** — attacks, skills and powers across starter / common /
  uncommon / rare, every one upgradeable (`+`) at rest sites and events
- **7 fog-born enemies + the Mother of Fog** boss, each with a readable intent
  pattern (attack, multi-hit, block, buff, weaken, telegraphed charge)
- **Status effects**: Burn, Weak, Vulnerable, Strength, Block
- **A branching lantern-road map**: 8 floors of battles, elites, shops, rests,
  events and treasure, every road ending at the boss
- **8 relics, 3 potions, gold, card removal, draft-1-of-3 rewards**
- **Seeded runs** (`?seed=12345`), keyboard (1–5, E, M) + mouse, generated
  WebAudio sound with mute

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server and open `index.html`.

## Structure

- `game/src/cards.js` — card / relic / potion / enemy definitions
- `game/src/combat.js` — pure combat engine (no DOM, headless-testable)
- `game/src/map.js` — branching map generation
- `game/src/render.js` — every screen's DOM
- `game/src/main.js` — boot, input, screen flow, screenshot staging
- `game/src/audio.js` — synthesized sound effects
- `game/src/rng.js` — seeded RNG
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and writes
  `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. Built for the make.fun roguelike deckbuilder bounty:
https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?ref=h379tqrk
