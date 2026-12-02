// Main entry bootstrap and frame loop for Emberbrook Allotments (12 crops, 20 beds, 12 feats).
// Coordinates simulation state, named orders, companion synergy, tactile audio, input & rendering.

import {
  advanceDay,
  buyCompostPack,
  buySeedPacket,
  createGardenState,
  cycleSeedFilter,
  fulfillVillageOrder,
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

function seedWelcomingStarterPlot(s) {
  s.beds[0].cropId = 'radish';
  s.beds[0].daysGrown = 1;
  s.beds[0].stage = 4;
  s.beds[0].moisture = 74;
  s.beds[0].tilth = 84;

  s.beds[1].cropId = 'berry';
  s.beds[1].daysGrown = 2;
  s.beds[1].stage = 3;
  s.beds[1].moisture = 68;
  s.beds[1].tilth = 78;

  s.beds[3].cropId = 'sunflower';
  s.beds[3].daysGrown = 3;
  s.beds[3].stage = 3;
  s.beds[3].moisture = 64;

  s.beds[6].cropId = 'basil';
  s.beds[6].daysGrown = 2;
  s.beds[6].stage = 4;
  s.beds[6].moisture = 72;

  s.beds[7].cropId = 'tomato';
  s.beds[7].daysGrown = 1;
  s.beds[7].stage = 1;
  s.beds[7].moisture = 24;
  s.beds[7].dryStreak = 1;

  moveGardenerToBed(s, 7, true);
}

let state = buildShotPresetState(shotParam) ?? createGardenState({ startPlaying: false });
if (!shotParam) {
  seedWelcomingStarterPlot(state);
}

const actions = {
  startGame() {
    state.mode = 'playing';
    playDayEndChime(state.soundMuted);
  },
  closeDayEnd() {
    if (state.mode === 'dayend') state.mode = 'playing';
  },
  restartGame() {
    state = createGardenState({ startPlaying: true });
    seedWelcomingStarterPlot(state);
    playDayEndChime(state.soundMuted);
  },
  toggleShop(open) {
    if (open && state.mode === 'playing') state.mode = 'shop';
    else if (!open && state.mode === 'shop') state.mode = 'playing';
  },
  toggleMute() {
    state.soundMuted = !state.soundMuted;
  },
  toggleVista() {
    state.vistaMode = !state.vistaMode;
  },
  selectTool(tool) {
    state.activeTool = tool;
  },
  selectSeed(cropId) {
    state.activeTool = 'seed';
    state.selectedSeedId = cropId;
  },
  selectFilter(filterId) {
    state.seedFilter = filterId;
  },
  cycleFilter(step) {
    cycleSeedFilter(state, step);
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
  fillOrder(orderIndex) {
    const res = fulfillVillageOrder(state, orderIndex);
    if (res.ok) playCoinSound(state.soundMuted);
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
