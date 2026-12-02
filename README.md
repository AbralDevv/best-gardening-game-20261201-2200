# EMBERBROOK ALLOTMENTS

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/AbralDevv/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/AbralDevv/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original canal-side heirloom gardening game built for the [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on [make.fun](https://make.fun).

**12 heirloom crops · 20 raised terraced beds · 4 canal-side seasons (28 days) · Companion Synergy (+25% Basil/Marigold aura) · soil moisture & tilth carry-over · Named Village Order Board · Season Goals · 4 Day-7 Market Fairs · 12 botanical feats.**

## Gameplay & Mechanics

Tend **Emberbrook Plot No. 7** — a sunlit canal-side meadow garden complete with a stone **Canal Fountain**, **Maren's Market Stall**, **Plot #7 Scarecrow**, **Compost Bin & Wheelbarrow**, white picket rose fence, and terracotta footpath — across four distinct seasons (**Thaw**, **High Sun**, **Amberfall**, **Frostwatch**):

- **12 distinct heirloom crops across 4 archetypes (Quick · Regrow · Synergy · Jackpot):**
  - **Quick (1–2d):** Crimson Radish (1d, Thaw ×1.6), Dew Spinach (1d, frost-hardy, gentle on tilth), Silver Leek (2d, Frostwatch ×1.75).
  - **Companion Synergy (+25% adjacent aura):** Sweet Basil (2d, regrows ×3, grants `+25% BASIL` harvest value to adjacent N/S/E/W beds), Sun Marigold (2d, regrows ×3, grants `+25% BLOOM` value & dry-wilt shield to adjacent beds).
  - **Regrow Vines & Bushes (3d):** Saffron Snap-Pea (fixes nitrogen `+7%` soil tilth/day, regrows ×3), Ember Tomato (thirsty High Sun ×1.65 vine, regrows ×2), Ruby Berry (Thaw ×1.6 / High Sun ×1.5, regrows ×3), Velvet Aubergine (High Sun ×1.55 / Amberfall ×1.45, regrows ×2).
  - **Slow Seasonal Jackpots (4–5d):** Sovereign Sunflower (4d, High Sun ×1.75), Lantern Squash (5d, Amberfall ×1.85), Frostbell Orchid (4d, frost-hardy, Frostwatch ×1.95).
- **Water, soil & companion synergy carry over between days:**
  - Soil moisture (`0–100%`) persists overnight according to the 7-day forecasted weather (Bright Sun, Canal Breeze, Soft Rain, Dry Gale, Hoarfrost) and Compost Mulch (`½` evaporation + frost shield).
  - Soil tilth (`0–100%`) carries across harvests; rich loam (`≥75%`) awards **Prize-grade** crops (`+25%` gold & score) that stack with adjacent Basil/Marigold synergy.
  - Per-bed state labels (`★RIPE!`, `2/3d`, `+25% BASIL`, `+25% BLOOM`, `WATERING 84%`, `DRY!`, `MULCH`, `OPEN`) plus live dual Moisture/Tilth bars make all 20 beds readable at a glance.
- **Named Village Order Board & Season Goals:**
  - Deliver seasonal orders for original Emberbrook villagers (**Alderman Calloway**, **Granny Tamsin**, **Miller Finch**, **Baker Rowan**, **Lockkeeper Wren**, **Botanist Vale**) for `+45%` bonus gold, track 4 Season Goals progress bars, win all 4 Day-7 Season Fairs, and unlock all 12 Botanical Feats.
- **Zero network requests:** 100% vanilla ES modules, Canvas 2D botanical art, and procedural Web Audio sound effects under `game/`.

## Controls

- **Mouse:** Click beds to tend, click Canal Fountain to refill, click Maren's Market Stall or `MARKET [B]`, click Village Order `GIVE` buttons, switch 12-crop Seed Satchel filters (`1-6`, `7-12`, `QUICK`, `REGROW`, `SYNERGY`, `JACKPOT`), sell basket, or end day.
- **Keyboard:** `WASD` or Arrow keys move across all 20 beds · `1–6` select visible seeds · `Tab`/`Q` cycle seed pages/filters · `W` Copper Watering Can · `H` Brass Shears · `C` Compost Mulch · `E`/`Enter` use active tool · `F` Canal Fountain refill · `S` sell harvest basket · `B` Seed Market & Almanac · `Space` End Day · `M` mute · `R` restart.

## Run Locally & Build Dossier

```bash
# Play locally at http://127.0.0.1:8080
node serve.ts

# Generate deterministic /output bundle & dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source Structure (15 Modular Files)

- `game/index.html` & `game/styles.css` — Static offline page shell & styling
- `game/src/crops.js` — 12 heirloom crops, schedules, filter pages, synergy metadata & seasonal pricing
- `game/src/seasons.js` — 4 seasons, vivid meadow/sky palettes, 28-day weather forecast & Day-7 Fair contracts
- `game/src/soil.js` — 20 raised terraced beds, orthogonal Companion Synergy & overnight moisture/tilth carry-over
- `game/src/orders.js` — Named Village Order Board requests & 4-bar Season Goals tracker
- `game/src/gardenState.js` — Core simulation state, actions, 12 botanical feats & Year-End Almanac grading
- `game/src/plantRenderer.js` — Raised cedar beds, per-bed state badges & 12 botanical crops across 5 growth stages
- `game/src/gardenerRenderer.js` — Gardener Maren, copper watering can in hand & tactile particles
- `game/src/sceneRenderer.js` — Sunlit sky/hills, Emberbrook Canal, picket rose fence, Fountain, Stall, Scarecrow & 20 beds
- `game/src/hudRenderer.js` — Season Calendar, Bed Inspector, Order Board, Season Goals, 12-Crop Satchel & ledgers
- `game/src/input.js` — Same-frame keyboard & mouse controls
- `game/src/audio.js` — Procedural Web Audio sound effects
- `game/src/shotPresets.js` — Deterministic showcase states for `shots.json`
- `game/src/main.js` — Main loop & bootstrap

## License

MIT — see [LICENSE](./LICENSE).
