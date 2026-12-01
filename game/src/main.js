// Main entry bootstrap and frame loop for Emberbrook Allotments.
// Coordinates simulation state, tactile audio, keyboard/mouse input, and canvas rendering.

import {
  advanceDay,
  buyCompostPack,
  buySeedPacket,
  createGardenState,
  moveGardenerToBed,
  refillCanFromCistern,
  sellHarvestBasket,
  tendBedWithActiveTool,
  tickGardenState,
} from './gardenState.js';
import { renderGardenScene } from './sceneRenderer.js';
import { renderGardenHud } from './hudRenderer.js';
import { attachGardenInput } from './input.js';
import {
  playCoinSound,
  playCompostSound,
  playDayEndChime,
  playHarvestSound,
  playPlantSound,
  playWaterSound,
} from './audio.js';
import { buildShotPresetState } from './shotPresets.js';

const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');

let state = buildShotPresetState(shotParam) ?? createGardenState({ startPlaying: false });

if (!shotParam) {
  // Pre-seed a welcoming starter plot behind the title card so the garden is alive at boot
  state.beds[0].cropId = 'radish';
  state.beds[0].daysGrown = 1;
  state.beds[0].stage = 4;
  state.beds[0].moisture = 72;
  state.beds[0].tilth = 82;

  state.beds[1].cropId = 'leek';
  state.beds[1].daysGrown = 1;
  state.beds[1].stage = 2;
  state.beds[1].moisture = 58;

  state.beds[4].cropId = 'snappea';
  state.beds[4].daysGrown = 2;
  state.beds[4].stage = 3;
  state.beds[4].moisture = 64;

  state.beds[5].cropId = 'tomato';
  state.beds[5].daysGrown = 1;
  state.beds[5].stage = 1;
  state.beds[5].moisture = 24;
  state.beds[5].dryStreak = 1;

  moveGardenerToBed(state, 5, true);
}

const actions = {
  startGame() {
    state.mode = 'playing';
    playDayEndChime(state.soundMuted);
  },
  closeDayEnd() {
    if (state.mode === 'dayend') {
      state.mode = 'playing';
    }
  },
  restartGame() {
    state = createGardenState({ startPlaying: true });
    state.beds[0].cropId = 'radish';
    state.beds[0].daysGrown = 1;
    state.beds[0].stage = 4;
    state.beds[0].moisture = 72;
    state.beds[0].tilth = 82;
    state.beds[4].cropId = 'snappea';
    state.beds[4].daysGrown = 2;
    state.beds[4].stage = 3;
    state.beds[4].moisture = 62;
    moveGardenerToBed(state, 5, true);
    playDayEndChime(state.soundMuted);
  },
  toggleShop(open) {
    if (open && state.mode === 'playing') {
      state.mode = 'shop';
    } else if (!open && state.mode === 'shop') {
      state.mode = 'playing';
    }
  },
  toggleMute() {
    state.soundMuted = !state.soundMuted;
  },
  selectTool(tool) {
    state.activeTool = tool;
  },
  selectSeed(cropId) {
    state.activeTool = 'seed';
    state.selectedSeedId = cropId;
  },
  moveToSelected() {
    moveGardenerToBed(state, state.selectedBed, false);
  },
  tendBed(bedIndex) {
    const res = tendBedWithActiveTool(state, bedIndex);
    if (!res.ok) return;
    if (res.action === 'water') playWaterSound(state.soundMuted);
    else if (res.action === 'plant') playPlantSound(state.soundMuted);
    else if (res.action === 'harvest') playHarvestSound(state.soundMuted, Boolean(res.isPrize));
    else if (res.action === 'compost') playCompostSound(state.soundMuted);
  },
  refillCistern() {
    const res = refillCanFromCistern(state);
    if (res.ok) playWaterSound(state.soundMuted);
  },
  sellBasket() {
    const res = sellHarvestBasket(state);
    if (res.ok) playCoinSound(state.soundMuted);
  },
  buySeed(cropId, qty) {
    const res = buySeedPacket(state, cropId, qty);
    if (res.ok) playCoinSound(state.soundMuted);
  },
  buyCompost() {
    const res = buyCompostPack(state);
    if (res.ok) playCompostSound(state.soundMuted);
  },
  endDay() {
    const res = advanceDay(state);
    if (res.ok) playDayEndChime(state.soundMuted);
  },
};

attachGardenInput(canvas, () => state, actions);

// Expose read-only inspection helper for local playtesting and verification
window.__EMBERBROOK__ = {
  getState: () => state,
  actions,
};

let lastTimestamp = performance.now();

function renderFrame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
  lastTimestamp = now;

  if (!shotParam) {
    tickGardenState(state, dt);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  renderGardenScene(ctx, state);
  renderGardenHud(ctx, state);

  requestAnimationFrame(renderFrame);
}

requestAnimationFrame(renderFrame);
