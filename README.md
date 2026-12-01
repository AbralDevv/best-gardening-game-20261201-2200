# EMBERBROOK ALLOTMENTS

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/AbralDevv/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/AbralDevv/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original canal-side heirloom gardening game built for the [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on [make.fun](https://make.fun).

**6 heirloom crops · 4 canal-side seasons (28 days) · 16 raised terraced beds · soil moisture & tilth carry-over · limited daily rainwater cistern · 4 Day-7 Season Market Fairs · 10 botanical feats.**

## Gameplay & Mechanics

Tend **Emberbrook Plot No. 7** across four named seasons (**Thaw**, **High Sun**, **Amberfall**, **Frostwatch**):

- **Six distinct heirloom crops with different schedules & payoffs:**
  - **Crimson Radish** (1 day · fast cash · Thaw ×1.6)
  - **Silver Leek** (2 days · frost-hardy · Frostwatch ×1.7, Thaw ×1.3)
  - **Saffron Snap-Pea** (3 days · regrows every 2d · fixes nitrogen `+6%` soil tilth/day · Thaw/High Sun ×1.5)
  - **Ember Tomato** (3 days · thirsty vine · regrows once · High Sun ×1.65)
  - **Lantern Squash** (5 days · slow heirloom · Amberfall ×1.8 — sow late in High Sun to catch the Autumn surge!)
  - **Frostbell Orchid** (4 days · frost-hardy rare bloom · Frostwatch ×1.9 + `+25%` Prize Loam bonus)
- **Water & soil carry-over between days:**
  - Soil moisture (`0–100%`) persists overnight according to forecasted weather (Bright Sun, Canal Breeze, Soft Rain, Dry Gale, Hoarfrost) and mulch protection (`½` evaporation + frost shield).
  - Soil tilth (`0–100%`) carries across harvests; rich loam (`≥75%`) awards **Prize-grade** crops (`+25%` gold & score), while Snap-Peas, resting beds, and Compost Mulch restore fertility.
  - Daily copper watering can capacity (`8` pours + `1` canal cistern pump) forces real watering priorities.
- **Zero network requests:** 100% vanilla ES modules, Canvas 2D botanical art, and procedural Web Audio sound effects under `game/`.

## Controls

- **Mouse:** Click beds to tend, click tools/seeds/harvest sell/cistern pump/market/end day directly.
- **Keyboard:** `WASD` or Arrow keys move bed cursor · `1–6` select seed packets · `W` Copper Watering Can · `H` Brass Shears · `C` Compost Mulch · `E`/`Enter` use active tool · `F` pump cistern · `S` sell harvest basket · `B` Seed Market & Almanac · `Space` End Day · `M` mute · `R` restart.

## Run Locally & Build Dossier

```bash
# Play locally at http://127.0.0.1:8080
node serve.ts

# Generate deterministic /output bundle & dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source Structure

- `game/index.html` & `game/styles.css` — Static offline page shell & styling
- `game/src/crops.js` — 6 heirloom crops, schedules, seasonal pricing & growth stages
- `game/src/seasons.js` — 4 seasons, 28-day weather forecast & Day-7 Market Fair contracts
- `game/src/soil.js` — Overnight soil moisture & fertility carry-over simulation
- `game/src/gardenState.js` — Core game state, actions, feats & year-end grading
- `game/src/plantRenderer.js` — Raised beds & botanical artwork across 5 growth stages + wilted state
- `game/src/gardenerRenderer.js` — Gardener Maren, copper watering can in hand & particles
- `game/src/sceneRenderer.js` — Emberbrook Canal, cistern pump, courtyard & depth-sorted beds
- `game/src/hudRenderer.js` — Season Calendar, Bed Inspector, Seed Inventory, Harvest Basket & ledgers
- `game/src/input.js` — Keyboard & mouse bindings
- `game/src/audio.js` — Procedural Web Audio tactile sound synthesis
- `game/src/shotPresets.js` — Deterministic showcase states for `shots.json`
- `game/src/main.js` — Main loop & bootstrap

## License

MIT — see [LICENSE](./LICENSE).
