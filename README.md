# EMBERBROOK ALLOTMENTS

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/AbralDevv/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/AbralDevv/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original canal-side heirloom gardening game built for the [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on [make.fun](https://make.fun).

**12 heirloom crops · 20 raised terraced beds · 4 canal seasons (28 days) · 7-day weather forecast · Companion Synergy (+25% Basil/Marigold) · living pollinators & robin · Poster Vista mode (`[V]`) · soil moisture & tilth carry-over · Named Village Order Board · 4 Day-7 Fairs · 12 botanical feats.**

## Gameplay & Mechanics

Tend **Emberbrook Plot No. 7** — a sunlit canal-side botanical garden rendered in a cohesive **deep canal-green, warm terracotta, and burnished gold** palette complete with rolling valley hills, distant timber canal mill, shimmering lotus canal, rose-draped white picket fence, stone **Canal Fountain** (`[F] REFILL`), **Plot #7 Scarecrow**, **Maren's Market Stall** (`[B]`), **Compost Bin & Wheelbarrow**, and living honeybees, butterflies, and canal robin — across four seasons (**Thaw**, **High Sun**, **Amberfall**, **Frostwatch**):

- **12 distinct heirloom crops across 4 archetypes (Quick · Regrow · Synergy · Jackpot):**
  - **Quick (1–2d):** Crimson Radish (1d, Thaw ×1.6), Dew Spinach (1d, frost-hardy, gentle on tilth), Silver Leek (2d, Frostwatch ×1.75).
  - **Companion Synergy (+25% adjacent aura):** Sweet Basil (2d, regrows ×3, grants `+25% BASIL` harvest value to orthogonal N/S/E/W beds), Sun Marigold (2d, regrows ×3, grants `+25% BLOOM` value & dry-wilt shield).
  - **Regrow Vines & Bushes (3d):** Saffron Snap-Pea (fixes `+7%` soil tilth/day, regrows ×3), Ember Tomato (thirsty High Sun ×1.65 vine, regrows ×2), Ruby Berry (Thaw ×1.6 / High Sun ×1.5, regrows ×3), Velvet Aubergine (High Sun ×1.55 / Amberfall ×1.45, regrows ×2).
  - **Slow Seasonal Jackpots (4–5d):** Sovereign Sunflower (4d, High Sun ×1.75), Lantern Squash (5d, Amberfall ×1.85), Frostbell Orchid (4d, frost-hardy, Frostwatch ×1.95).
- **7-Day Weather Forecast & Soil Carry-Over:**
  - Soil moisture (`0–100%`) persists overnight according to the deterministic 7-day weather forecast (Bright Sun, Canal Breeze, Soft Rain `+48%` soak & `+3` refills, Dry Gale `-46%`, Hoarfrost) with Compost Mulch halving evaporation & shielding tender beds from frost.
  - Soil tilth (`0–100%`) carries across harvests; rich loam (`≥75%`) awards **Prize-grade** crops (`+25%`) that stack with adjacent Basil/Marigold synergy.
- **Poster Vista (`[V]`) & Full Ledger Mode:**
  - Toggle `[V]` anytime between close-up **Poster Vista** (zoomed hero beds, diegetic wooden Seed Crate, braided wicker Harvest Basket, and wooden Season Calendar signboard) and **Full Ledger Mode** (7-day weather strip, Bed Inspector carry-over, Named Village Order Board for 6 original villagers, and Season Goals 4-bar tracker).
- **Zero network requests:** 100% vanilla ES modules, Canvas 2D botanical art, and procedural Web Audio sound effects under `game/`.

## Controls

- **Mouse:** Click beds to tend, click Canal Fountain to refill, click Maren's Market Stall or `MARKET [B]`, click Village Order `GIVE` buttons, click the wooden Seed Crate / Harvest Basket in Vista mode, or switch 12-crop filters (`1-6`, `7-12`, `QUICK`, `REGROW`, `SYNERGY`, `JACKPOT`).
- **Keyboard:** `WASD` or Arrow keys across 20 beds · `1–6` seeds · `Tab`/`Q` seed filter pages · `W` Copper Watering Can · `H` Brass Shears · `C` Compost Mulch · `E`/`Enter` tend bed · `V` toggle Poster Vista · `F` Canal Fountain refill · `S` sell basket · `B` Market & Almanac · `Space` End Day · `M` mute · `R` restart.

## Run Locally & Build Dossier

```bash
# Play locally at http://127.0.0.1:8080
node serve.ts

# Generate deterministic /output bundle & dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source Structure (17 Modular Files — 0 Bytes Truncated in Dossier)

- `game/index.html` & `game/styles.css` — Static offline shell & responsive viewport styling
- `game/src/crops.js` — 12 heirloom crops, schedules, filter pages, synergy metadata & seasonal pricing
- `game/src/weather.js` — Deterministic 7-day weather forecast model, impact rules & botanical weather glyphs
- `game/src/seasons.js` — 4 canal seasons, cohesive deep-canal-green/terracotta/gold palettes & Day-7 Fair contracts
- `game/src/soil.js` — 20 raised terraced beds, orthogonal Companion Synergy (+25%) & overnight moisture/tilth carry-over
- `game/src/orders.js` — Named Village Order Board (6 original villagers) & 4-bar Season Goals tracker
- `game/src/pollinators.js` — Living ambient honeybees with dotted flight loops, butterflies & canal robin
- `game/src/gardenState.js` — Core simulation state, Poster Vista camera transform, actions, 12 feats & Grade-S Almanac
- `game/src/plantRenderer.js` — Raised cedar beds, Poster vs Management badges & 12 botanical crops across 5 stages
- `game/src/gardenerRenderer.js` — Gardener Maren, hammered-copper watering can, shimmering pour streams & particles
- `game/src/sceneRenderer.js` — Emberbrook Canal panorama, timber mill, fountain, stall, 20 beds & diegetic Seed Crate/Basket
- `game/src/hudRenderer.js` — Poster Vista signboard (≤3 chrome) & cohesive canal-green Management HUD/overlays
- `game/src/input.js` — Same-frame camera-aware mouse & keyboard controls
- `game/src/audio.js` — Procedural Web Audio sound effects
- `game/src/shotPresets.js` — Deterministic 4-shot presets with visible hero-bed growth across seasons
- `game/src/main.js` — Main loop & bootstrap

## License

MIT — see [LICENSE](./LICENSE).
