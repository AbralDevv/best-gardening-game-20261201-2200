// Deterministic showcase presets (?shot=cover|growth|dayend|yearend) capturing real
// live renders across all 4 canal seasons, 12 heirloom crops, 20 raised terraced beds,
// Companion Synergy (+25%), Named Village Orders, soil carry-over, and Grade-S Almanac.

import { CROP_ORDER, getCropById, getGrowthStage } from './crops.js';
import { getWeatherForDay } from './seasons.js';
import { createSeasonOrders } from './orders.js';
import {
  createGardenState,
  finishGame,
  getBedScreenCenter,
  moveGardenerToBed,
  spawnFloatingText,
  spawnParticles,
  unlockFeat,
} from './gardenState.js';

function populateBed(bed, cropId, daysGrown, moisture, tilth, opts = {}) {
  const crop = getCropById(cropId);
  bed.cropId = cropId;
  bed.daysGrown = daysGrown;
  bed.stage = crop ? getGrowthStage(daysGrown, crop.daysToMature) : 0;
  bed.moisture = moisture;
  bed.tilth = tilth;
  bed.mulched = Boolean(opts.mulched);
  bed.wilted = Boolean(opts.wilted);
  bed.dryStreak = opts.dryStreak ?? 0;
  bed.wateredToday = Boolean(opts.wateredToday);
  bed.plantedSeason = opts.plantedSeason ?? 'thaw';
  bed.animSplash = opts.animSplash ?? 0;
  bed.animPop = opts.animPop ?? 0;
}

function setHarvest(state, entries) {
  for (const id of CROP_ORDER) state.harvest[id] = { normal: 0, prize: 0 };
  for (const [id, normal, prize] of entries) state.harvest[id] = { normal, prize };
}

function applyLayout(state, specs) {
  specs.forEach((sp, i) => {
    if (!sp) return;
    populateBed(state.beds[i], sp[0], sp[1], sp[2], sp[3], sp[4] ?? {});
  });
}

export function buildShotPresetState(shotName) {
  if (shotName === 'cover') {
    const state = createGardenState({ startPlaying: true });
    Object.assign(state, {
      day: 4, gold: 124, totalGoldEarned: 248, score: 820, waterLeft: 6, waterMax: 8,
      compostCount: 3, activeTool: 'water', selectedSeedId: 'radish', seedFilter: 'pg1',
      selectedBed: 7, totalHarvests: 14, prizeHarvests: 9, synergyHarvests: 5, totalOrdersFilled: 1,
    });
    state.harvestedSpecies = new Set(['radish', 'spinach', 'leek', 'basil', 'snappea', 'berry', 'marigold']);
    state.seeds = { radish: 4, spinach: 3, leek: 3, basil: 3, snappea: 2, marigold: 2, tomato: 3, berry: 2, aubergine: 2, sunflower: 2, squash: 2, orchid: 1 };
    setHarvest(state, [['radish', 1, 2], ['spinach', 1, 1], ['leek', 0, 1], ['snappea', 0, 1], ['berry', 1, 1]]);
    state.orders = createSeasonOrders('thaw');
    state.orders[2].filled = true;
    state.fairDelivered = { radish: 3, berry: 1, snappea: 1 };
    for (const fid of ['first_harvest', 'deep_soak', 'companion_synergy', 'prize_crop']) unlockFeat(state, fid);
    state.toast = { text: '', timer: 0 };

    applyLayout(state, [
      ['radish', 1, 80, 86, { wateredToday: true }],
      ['berry', 3, 76, 84, { wateredToday: true }],
      ['radish', 1, 74, 82, { wateredToday: true }],
      ['sunflower', 4, 78, 88, { mulched: true }],
      ['sunflower', 4, 72, 84, { mulched: true }],
      ['snappea', 3, 68, 90, { mulched: true }],
      ['basil', 2, 74, 82, { wateredToday: true }],
      ['tomato', 2, 84, 86, { wateredToday: true, animSplash: 0.6 }],
      ['aubergine', 3, 70, 82],
      ['tomato', 1, 22, 68, { dryStreak: 1 }],
      ['spinach', 1, 66, 78],
      ['berry', 3, 72, 84],
      ['marigold', 2, 70, 80],
      ['squash', 3, 64, 84, { mulched: true }],
      ['leek', 2, 62, 76],
      ['orchid', 3, 74, 88, { mulched: true }],
      ['radish', 0, 56, 74],
      ['squash', 2, 58, 76],
      ['leek', 1, 46, 68],
      null,
    ]);
    state.beds[19].moisture = 42;
    state.beds[19].tilth = 84;

    const c7 = getBedScreenCenter(7);
    Object.assign(state.gardener, { x: c7.x - 84, y: c7.y + 4, targetX: c7.x - 84, targetY: c7.y + 4, facing: 1, pourTimer: 0.7 });
    state.time = 1.4;
    spawnParticles(state, c7.x - 4, c7.y + 4, 'water', 9, '#44d2f0');
    spawnFloatingText(state, c7.x + 28, c7.y + 20, '+54% Water', '#0c526b', '#e3f9ff');
    return state;
  }

  if (shotName === 'growth') {
    const state = createGardenState({ startPlaying: true });
    Object.assign(state, {
      day: 11, gold: 296, totalGoldEarned: 640, score: 1920, waterLeft: 4, waterMax: 8,
      compostCount: 2, activeTool: 'harvest', selectedSeedId: 'sunflower', seedFilter: 'pg2',
      selectedBed: 8, totalHarvests: 28, prizeHarvests: 19, synergyHarvests: 12, totalOrdersFilled: 4,
    });
    state.harvestedSpecies = new Set(CROP_ORDER.slice(0, 10));
    state.fairCompletedSeasons = ['thaw'];
    state.fairDelivered = { tomato: 3, sunflower: 1, basil: 2 };
    state.orders = createSeasonOrders('highsun');
    state.orders[2].filled = true;
    state.seeds = { radish: 2, spinach: 2, leek: 2, basil: 3, snappea: 2, marigold: 3, tomato: 4, berry: 3, aubergine: 3, sunflower: 3, squash: 3, orchid: 1 };
    setHarvest(state, [['basil', 0, 2], ['tomato', 1, 2], ['berry', 0, 2], ['aubergine', 0, 1], ['sunflower', 0, 2]]);
    for (const fid of ['first_harvest', 'deep_soak', 'nitrogen_fixer', 'companion_synergy', 'prize_crop', 'village_orders', 'fair_ribbon']) unlockFeat(state, fid);
    state.toast = { text: '', timer: 0 };

    applyLayout(state, [
      ['tomato', 3, 78, 86, { wateredToday: true }],
      ['tomato', 3, 74, 84, { wateredToday: true }],
      ['snappea', 3, 70, 94, { mulched: true }],
      ['sunflower', 4, 80, 90, { mulched: true }],
      ['sunflower', 4, 76, 86, { mulched: true }],
      ['berry', 3, 72, 86],
      ['basil', 2, 76, 84],
      ['tomato', 3, 82, 88, { wateredToday: true }],
      ['sunflower', 4, 84, 92, { wateredToday: true, animPop: 0.65 }],
      ['basil', 2, 70, 82],
      ['aubergine', 3, 68, 84],
      ['aubergine', 3, 72, 86],
      ['marigold', 2, 74, 82],
      ['squash', 5, 76, 88, { mulched: true }],
      ['squash', 4, 66, 82, { mulched: true }],
      ['orchid', 4, 72, 90, { mulched: true }],
      ['squash', 2, 58, 78],
      ['tomato', 2, 60, 76],
      ['berry', 2, 54, 74],
      ['marigold', 2, 68, 80],
    ]);

    const c8 = getBedScreenCenter(8);
    Object.assign(state.gardener, { x: c8.x - 82, y: c8.y + 6, targetX: c8.x - 82, targetY: c8.y + 6, facing: 1 });
    state.time = 2.6;
    spawnParticles(state, c8.x, c8.y - 10, 'harvest', 14, '#ffbf1f');
    spawnFloatingText(state, c8.x + 8, c8.y - 36, '★ PRIZE Sunflower! +175g', '#854200', '#fff0a6');
    return state;
  }

  if (shotName === 'dayend') {
    const state = createGardenState({ startPlaying: true });
    Object.assign(state, {
      day: 19, gold: 512, totalGoldEarned: 1140, score: 3240, waterLeft: 8, waterMax: 8,
      compostCount: 4, activeTool: 'water', seedFilter: 'jackpot', selectedBed: 13,
      totalHarvests: 48, prizeHarvests: 32, synergyHarvests: 18, totalOrdersFilled: 7,
    });
    state.harvestedSpecies = new Set(CROP_ORDER.slice(0, 11));
    state.fairCompletedSeasons = ['thaw', 'highsun'];
    state.fairDelivered = { squash: 2, aubergine: 2, marigold: 2 };
    state.orders = createSeasonOrders('amberfall');
    state.orders[1].filled = true;
    state.orders[2].filled = true;
    setHarvest(state, [['radish', 0, 1], ['marigold', 0, 1], ['aubergine', 1, 1], ['sunflower', 0, 1], ['squash', 0, 2]]);
    for (const fid of ['first_harvest', 'deep_soak', 'nitrogen_fixer', 'companion_synergy', 'prize_crop', 'village_orders', 'cross_season', 'fair_ribbon', 'wealth_1000']) unlockFeat(state, fid);
    state.toast = { text: '', timer: 0 };

    const layout = [
      ['squash', 5], ['squash', 5], ['marigold', 2], ['aubergine', 3], ['sunflower', 4],
      ['aubergine', 3], ['basil', 2], ['squash', 5], ['squash', 5], ['radish', 1],
      ['orchid', 3], ['marigold', 2], ['squash', 5], ['squash', 5], ['leek', 2],
      ['orchid', 2], ['orchid', 3], ['aubergine', 3], ['spinach', 1], ['snappea', 3],
    ];
    layout.forEach(([cid, d], i) => populateBed(state.beds[i], cid, d, 68 + (i % 4) * 3, 82 + (i % 3) * 3, { mulched: i % 2 === 0, plantedSeason: 'highsun' }));

    moveGardenerToBed(state, 0, true);
    state.lastDaySummary = {
      completedDay: 18, newDay: 19, seasonName: 'AMBERFALL', dayInSeason: 5,
      weather: getWeatherForDay(19), seasonChanged: false, prevSeasonName: 'AMBERFALL',
      grewCount: 12, becameRipe: 6, wiltedCount: 0, frostSaved: 0, deepCarryCount: 7,
      nitrogenFixed: 2, synergyProtected: 2, restedBeds: 0, avgMoisture: 71, avgTilth: 85,
    };
    state.mode = 'dayend';
    state.time = 3.2;
    return state;
  }

  if (shotName === 'yearend') {
    const state = createGardenState({ startPlaying: true });
    Object.assign(state, {
      day: 28, gold: 942, totalGoldEarned: 2180, totalHarvests: 72, prizeHarvests: 46,
      synergyHarvests: 24, totalOrdersFilled: 11, totalWilts: 0,
    });
    state.harvestedSpecies = new Set(CROP_ORDER);
    state.fairCompletedSeasons = ['thaw', 'highsun', 'amberfall', 'frostwatch'];
    state.orders = createSeasonOrders('frostwatch').map((o) => ({ ...o, filled: true }));
    state.seasonHistory = [
      { seasonId: 'thaw', name: 'THAW', fairWon: true, wilts: 0, goldAtEnd: 218 },
      { seasonId: 'highsun', name: 'HIGH SUN', fairWon: true, wilts: 0, goldAtEnd: 465 },
      { seasonId: 'amberfall', name: 'AMBERFALL', fairWon: true, wilts: 0, goldAtEnd: 710 },
      { seasonId: 'frostwatch', name: 'FROSTWATCH', fairWon: true, wilts: 0, goldAtEnd: 942 },
    ];
    for (const fid of [
      'first_harvest', 'deep_soak', 'nitrogen_fixer', 'companion_synergy',
      'prize_crop', 'village_orders', 'cross_season', 'fair_ribbon',
      'zero_wilt', 'twelve_species', 'wealth_1000', 'year_steward',
    ]) unlockFeat(state, fid);
    state.score = 3120;
    state.toast = { text: '', timer: 0 };

    for (let i = 0; i < 20; i++) {
      const cid = ['orchid', 'leek', 'spinach', 'radish'][i % 4];
      populateBed(state.beds[i], cid, 4, 72, 88, { mulched: true });
    }
    moveGardenerToBed(state, 6, true);
    finishGame(state, true, 'All 4 canal seasons complete! Plot No. 7 awarded the Grand Canal Steward Ribbon.');
    state.time = 4.0;
    return state;
  }

  return null;
}
