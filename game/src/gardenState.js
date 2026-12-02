// Core simulation state for Emberbrook Allotments (12 crops, 20 beds, 12 feats):
// Planting, watering, harvesting, compost/mulch, companion synergy (+25%), named
// village orders, market selling, seasonal fairs, day-end carry-over, and grading.

import {
  CROP_CATALOG,
  CROP_ORDER,
  SEED_FILTERS,
  getCropById,
  getCropMarketPrice,
  getGrowthStage,
  isCropInSeason,
} from './crops.js';
import {
  DAYS_PER_SEASON,
  SEASONS,
  TOTAL_DAYS,
  getSeasonForDay,
  getWeatherForDay,
} from './seasons.js';
import {
  GRID_COLS,
  advanceSoilOvernight,
  applyCompostToBed,
  createGardenBeds,
  getBedCompanionSynergy,
  waterBed,
} from './soil.js';
import {
  canFillOrder,
  computeOrderGold,
  consumeCropsForOrder,
  createSeasonOrders,
} from './orders.js';

export const BASE_CISTERN_WATER = 8;
export const COMPOST_COST = 9;

export const FEAT_DEFS = [
  { id: 'first_harvest', name: 'First Basket', desc: 'Harvest your first heirloom crop' },
  { id: 'deep_soak', name: 'Deep Soak Carry-Over', desc: 'Grow a crop overnight using carried-over moisture' },
  { id: 'nitrogen_fixer', name: 'Nitrogen Steward', desc: 'Restore soil tilth with Saffron Snap-Peas' },
  { id: 'companion_synergy', name: 'Companion Glow', desc: 'Harvest a bed boosted +25% by Basil or Marigold' },
  { id: 'prize_crop', name: 'Prize Loam Bloom', desc: 'Harvest a Prize crop from rich soil (75%+ tilth)' },
  { id: 'village_orders', name: 'Canal Courier', desc: 'Fulfill 3 named Village Order Board requests' },
  { id: 'cross_season', name: 'Season Ahead', desc: 'Sow in one season & harvest in-season the next' },
  { id: 'fair_ribbon', name: 'Fair Ribbon', desc: 'Complete a Day-7 Season Market Fair contract' },
  { id: 'zero_wilt', name: 'No Leaf Lost', desc: 'Finish a 7-day season with zero wilted beds' },
  { id: 'twelve_species', name: 'Heirloom Collector', desc: 'Harvest all 12 heirloom crop species' },
  { id: 'wealth_1000', name: 'Canal Prosperity', desc: 'Earn 1,000g in cumulative market & order sales' },
  { id: 'year_steward', name: 'Full-Year Steward', desc: 'Complete all 4 seasons (28 days) at Emberbrook' },
];

export const BED_GEOMETRY = {
  startX: 118,
  startY: 168,
  width: 144,
  height: 92,
  gapX: 12,
  pathGapX: 32,
  pathAfterCol: 2,
  gapY: 14,
  cols: GRID_COLS,
  rows: 4,
};

export function getBedBounds(bedIndex) {
  const col = bedIndex % BED_GEOMETRY.cols;
  const row = Math.floor(bedIndex / BED_GEOMETRY.cols);
  const extraPath = col > BED_GEOMETRY.pathAfterCol ? BED_GEOMETRY.pathGapX - BED_GEOMETRY.gapX : 0;
  return {
    x: BED_GEOMETRY.startX + col * (BED_GEOMETRY.width + BED_GEOMETRY.gapX) + extraPath,
    y: BED_GEOMETRY.startY + row * (BED_GEOMETRY.height + BED_GEOMETRY.gapY),
    w: BED_GEOMETRY.width,
    h: BED_GEOMETRY.height,
  };
}

export function getBedScreenCenter(bedIndex) {
  const r = getBedBounds(bedIndex);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function createEmptyHarvestMap() {
  const map = {};
  for (const id of CROP_ORDER) {
    map[id] = { normal: 0, prize: 0 };
  }
  return map;
}

export function createGardenState(options = {}) {
  const beds = createGardenBeds();
  return {
    mode: options.startPlaying ? 'playing' : 'title',
    day: 1,
    gold: 56,
    totalGoldEarned: 0,
    score: 0,
    waterLeft: BASE_CISTERN_WATER,
    waterMax: BASE_CISTERN_WATER,
    cisternRefillsLeft: 1,
    compostCount: 3,
    activeTool: 'water',
    selectedSeedId: 'radish',
    seedFilter: 'pg1',
    selectedBed: 7,
    hoveredBed: -1,
    beds,
    seeds: {
      radish: 4,
      spinach: 3,
      leek: 2,
      basil: 2,
      snappea: 2,
      marigold: 2,
      tomato: 2,
      berry: 2,
      aubergine: 1,
      sunflower: 1,
      squash: 1,
      orchid: 0,
    },
    harvest: createEmptyHarvestMap(),
    harvestedSpecies: new Set(),
    orders: createSeasonOrders('thaw'),
    totalOrdersFilled: 0,
    fairDelivered: {},
    fairCompletedSeasons: [],
    seasonWilts: 0,
    totalWilts: 0,
    totalHarvests: 0,
    prizeHarvests: 0,
    synergyHarvests: 0,
    harvestCombo: 0,
    feats: new Set(),
    latestFeat: null,
    lastDaySummary: null,
    seasonHistory: [],
    endReason: '',
    isVictory: false,
    gardener: {
      x: 420,
      y: 310,
      targetX: 420,
      targetY: 310,
      facing: 1,
      pourTimer: 0,
      actionTimer: 0,
      actionKind: 'idle',
    },
    particles: [],
    floatingTexts: [],
    toast: { text: 'Sow [1-6], Tab seed pages, Water [W], Shears [H], Compost [C], End Day [Space]', timer: 4.5 },
    time: 0,
    dayTransition: 0,
    soundMuted: false,
  };
}

export function unlockFeat(state, featId) {
  if (state.feats.has(featId)) return false;
  state.feats.add(featId);
  const def = FEAT_DEFS.find((f) => f.id === featId);
  if (def) {
    state.latestFeat = def;
    state.score += 120;
    pushToast(state, `Feat Unlocked: ${def.name} (+120 pts)`);
  }
  return true;
}

export function pushToast(state, text, duration = 3.2) {
  state.toast = { text, timer: duration };
}

export function spawnFloatingText(state, x, y, text, color = '#2b1b14', bg = '#faf3e3') {
  state.floatingTexts.push({
    x,
    y,
    vy: -34,
    text,
    color,
    bg,
    life: 1.4,
    maxLife: 1.4,
  });
}

export function spawnParticles(state, x, y, kind, count = 12, color = '#5ec4db') {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + ((i * 37) % 10) * 0.05;
    const speed = 35 + ((i * 53) % 75);
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (kind === 'water' ? 28 : 42),
      gravity: kind === 'water' ? 190 : 140,
      size: kind === 'water' ? 4 + (i % 3) : 5 + (i % 4),
      color,
      kind,
      life: 0.55 + (i % 4) * 0.1,
      maxLife: 0.85,
    });
  }
}

export function moveGardenerToBed(state, bedIndex, instant = false) {
  const c = getBedScreenCenter(bedIndex);
  const col = bedIndex % BED_GEOMETRY.cols;
  const sideOffset = col === 3 ? -78 : col === 0 ? 74 : -76;
  const tx = c.x + sideOffset;
  const ty = c.y - 6;
  state.gardener.targetX = Math.max(122, Math.min(896, tx));
  state.gardener.targetY = Math.max(170, Math.min(578, ty));
  state.gardener.facing = c.x >= state.gardener.targetX ? 1 : -1;
  if (instant) {
    state.gardener.x = state.gardener.targetX;
    state.gardener.y = state.gardener.targetY;
  }
}

export function cycleSeedFilter(state, step = 1) {
  const idx = SEED_FILTERS.findIndex((f) => f.id === state.seedFilter);
  const next = (idx + step + SEED_FILTERS.length) % SEED_FILTERS.length;
  state.seedFilter = SEED_FILTERS[next].id;
  return state.seedFilter;
}

export function plantSeedInBed(state, bedIndex, seedId = state.selectedSeedId) {
  const bed = state.beds[bedIndex];
  const crop = getCropById(seedId);
  if (!bed || !crop) return { ok: false, reason: 'invalid' };

  if (bed.cropId && !bed.wilted) {
    pushToast(state, 'Bed already planted — harvest or choose an open bed.');
    return { ok: false, reason: 'occupied' };
  }
  if (bed.wilted) {
    pushToast(state, 'Clear wilted stalks first with Shears [H].');
    return { ok: false, reason: 'wilted' };
  }
  if ((state.seeds[seedId] ?? 0) <= 0) {
    if (state.gold >= crop.seedCost) {
      state.gold -= crop.seedCost;
      state.seeds[seedId] = (state.seeds[seedId] ?? 0) + 1;
    } else {
      pushToast(state, `Out of ${crop.shortName} seeds (need ${crop.seedCost}g).`);
      return { ok: false, reason: 'no_seeds' };
    }
  }

  const { season } = getSeasonForDay(state.day);
  state.seeds[seedId] -= 1;
  bed.cropId = seedId;
  bed.daysGrown = 0;
  bed.stage = 0;
  bed.harvestsTaken = 0;
  bed.dryStreak = 0;
  bed.wilted = false;
  bed.plantedSeason = season.id;
  bed.animPop = 1;

  moveGardenerToBed(state, bedIndex);
  state.gardener.actionTimer = 0.45;
  state.gardener.actionKind = 'seed';

  const pos = getBedScreenCenter(bedIndex);
  spawnParticles(state, pos.x, pos.y, 'soil', 10, '#6e472c');
  const note = crop.companionAura ? `Planted ${crop.shortName} (${crop.companionAura.label})` : `Planted ${crop.shortName}`;
  spawnFloatingText(state, pos.x, pos.y - 24, note, '#2b1b14', '#f7edd2');
  return { ok: true, crop };
}

export function waterSelectedBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return { ok: false, reason: 'invalid' };
  if (state.waterLeft <= 0) {
    pushToast(state, 'Watering can empty! Refill at Canal Fountain [F] or End Day [Space].');
    return { ok: false, reason: 'no_water' };
  }
  if (bed.moisture >= 98) {
    pushToast(state, 'Soil is already soaked — save water for drier beds!');
    return { ok: false, reason: 'soaked' };
  }

  state.waterLeft -= 1;
  const res = waterBed(bed, 54);
  moveGardenerToBed(state, bedIndex);
  state.gardener.pourTimer = 0.72;
  state.gardener.actionTimer = 0.65;
  state.gardener.actionKind = 'water';

  const pos = getBedScreenCenter(bedIndex);
  spawnParticles(state, pos.x, pos.y - 4, 'water', 14, '#36c9e8');
  spawnFloatingText(state, pos.x, pos.y - 26, `+${res.gained}% Water`, '#0f566e', '#e3f9ff');
  return { ok: true, ...res };
}

export function refillCanFromCistern(state) {
  if (state.waterLeft >= state.waterMax) {
    pushToast(state, 'Copper watering can is already full.');
    return { ok: false, reason: 'full' };
  }
  if (state.cisternRefillsLeft <= 0) {
    pushToast(state, 'Fountain cistern dry for today — tomorrow morning refills it.');
    return { ok: false, reason: 'empty_cistern' };
  }
  state.cisternRefillsLeft -= 1;
  const added = Math.min(4, state.waterMax - state.waterLeft);
  state.waterLeft += added;
  spawnParticles(state, 590, 128, 'water', 16, '#38c7e8');
  spawnFloatingText(state, 590, 114, `Fountain +${added} Water`, '#0f566e', '#e3f9ff');
  pushToast(state, `Refilled +${added} water from Emberbrook Fountain.`);
  return { ok: true, added };
}

export function compostSelectedBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return { ok: false, reason: 'invalid' };
  if (state.compostCount <= 0) {
    if (state.gold >= COMPOST_COST) {
      state.gold -= COMPOST_COST;
      state.compostCount += 1;
    } else {
      pushToast(state, `No compost left (buy for ${COMPOST_COST}g or prune wilted stalks).`);
      return { ok: false, reason: 'no_compost' };
    }
  }
  state.compostCount -= 1;
  const res = applyCompostToBed(bed);
  moveGardenerToBed(state, bedIndex);
  state.gardener.actionTimer = 0.5;
  state.gardener.actionKind = 'compost';

  const pos = getBedScreenCenter(bedIndex);
  spawnParticles(state, pos.x, pos.y, 'compost', 12, '#9c7524');
  spawnFloatingText(state, pos.x, pos.y - 26, 'Mulched · +34% Tilth', '#4d3a10', '#fff2c4');
  return { ok: true, ...res };
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.cropId) return { ok: false, reason: 'empty' };

  const pos = getBedScreenCenter(bedIndex);
  moveGardenerToBed(state, bedIndex);
  state.gardener.actionTimer = 0.48;
  state.gardener.actionKind = 'harvest';

  if (bed.wilted) {
    bed.cropId = null;
    bed.daysGrown = 0;
    bed.stage = 0;
    bed.wilted = false;
    bed.dryStreak = 0;
    bed.mulched = false;
    state.compostCount += 1;
    spawnParticles(state, pos.x, pos.y, 'soil', 10, '#806947');
    spawnFloatingText(state, pos.x, pos.y - 24, 'Pruned -> +1 Compost', '#5a4320', '#f4ead2');
    return { ok: true, clearedWilt: true };
  }

  const crop = getCropById(bed.cropId);
  if (!crop || bed.stage < 4) {
    const left = crop ? Math.max(1, crop.daysToMature - bed.daysGrown) : 1;
    pushToast(state, `${crop ? crop.name : 'Crop'} needs ${left} more watered day(s).`);
    return { ok: false, reason: 'unripe' };
  }

  const { season } = getSeasonForDay(state.day);
  const synergy = getBedCompanionSynergy(state.beds, bedIndex);
  const isPrize = bed.tilth >= 75 || synergy.bonusPct > 0;
  const value = getCropMarketPrice(crop.id, season.id, bed.tilth >= 75, synergy.bonusPct);
  const bucket = state.harvest[crop.id];
  if (isPrize) {
    bucket.prize += 1;
    state.prizeHarvests += 1;
  } else {
    bucket.normal += 1;
  }

  state.totalHarvests += 1;
  state.harvestCombo += 1;
  state.harvestedSpecies.add(crop.id);
  if (synergy.bonusPct > 0) {
    state.synergyHarvests += 1;
    unlockFeat(state, 'companion_synergy');
  }
  state.score += value + (isPrize ? 24 : 10) + Math.min(30, state.harvestCombo * 4);

  const fairReq = season.contract.requirements[crop.id] ?? 0;
  if (fairReq > 0) {
    state.fairDelivered[crop.id] = Math.min(fairReq, (state.fairDelivered[crop.id] ?? 0) + 1);
    checkFairCompletion(state, season);
  }

  unlockFeat(state, 'first_harvest');
  if (bed.tilth >= 75) unlockFeat(state, 'prize_crop');
  if (bed.plantedSeason && bed.plantedSeason !== season.id && isCropInSeason(crop.id, season.id)) {
    unlockFeat(state, 'cross_season');
  }
  if (state.harvestedSpecies.size >= CROP_ORDER.length) {
    unlockFeat(state, 'twelve_species');
  }

  // Companion aura helps retain soil tilth
  if (crop.soilDelta < 0) {
    const drain = synergy.bonusPct > 0 ? Math.round(crop.soilDelta * 0.7) : crop.soilDelta;
    bed.tilth = Math.max(12, bed.tilth + drain);
  }
  bed.harvestsTaken += 1;
  bed.animPop = 1;

  if (crop.regrowDays > 0 && bed.harvestsTaken < crop.maxHarvests) {
    bed.daysGrown = Math.max(1, crop.daysToMature - crop.regrowDays);
    bed.stage = getGrowthStage(bed.daysGrown, crop.daysToMature);
  } else {
    bed.cropId = null;
    bed.daysGrown = 0;
    bed.stage = 0;
    bed.harvestsTaken = 0;
    bed.mulched = false;
  }

  spawnParticles(state, pos.x, pos.y - 6, 'harvest', 16, crop.accentColor);
  const tag = isPrize ? `★ PRIZE ${crop.shortName}! +${value}g` : `${crop.shortName} +${value}g`;
  spawnFloatingText(state, pos.x, pos.y - 30, tag, isPrize ? '#854200' : '#1b5723', isPrize ? '#fff0a6' : '#e3f7da');
  return { ok: true, crop, isPrize, value, synergy };
}

export function fulfillVillageOrder(state, orderIndex) {
  const order = state.orders[orderIndex];
  if (!order) return { ok: false, reason: 'invalid' };
  if (order.filled) {
    pushToast(state, `${order.customer}'s order is already delivered!`);
    return { ok: false, reason: 'filled' };
  }
  if (!canFillOrder(state, order)) {
    const crop = getCropById(order.cropId);
    pushToast(state, `Harvest ${order.qty}x ${crop ? crop.shortName : order.cropId} to fill ${order.customer}'s order.`);
    return { ok: false, reason: 'insufficient' };
  }

  const { season } = getSeasonForDay(state.day);
  consumeCropsForOrder(state, order.cropId, order.qty);
  const goldEarned = computeOrderGold(order, season.id);
  order.filled = true;
  state.totalOrdersFilled += 1;
  state.gold += goldEarned;
  state.totalGoldEarned += goldEarned;
  state.score += 140 + Math.round(goldEarned * 0.6);

  if (state.totalOrdersFilled >= 3) unlockFeat(state, 'village_orders');
  if (state.totalGoldEarned >= 1000) unlockFeat(state, 'wealth_1000');

  spawnParticles(state, 1080, 400, 'harvest', 14, '#f0b624');
  spawnFloatingText(state, 820, 390, `${order.customer}: +${goldEarned}g!`, '#6e3d00', '#fff0b3');
  pushToast(state, `Delivered to ${order.customer}! Earned +${goldEarned}g & +140 pts!`);
  return { ok: true, goldEarned, order };
}

function checkFairCompletion(state, season) {
  if (state.fairCompletedSeasons.includes(season.id)) return false;
  const reqs = season.contract.requirements;
  for (const [cropId, needed] of Object.entries(reqs)) {
    if ((state.fairDelivered[cropId] ?? 0) < needed) return false;
  }
  state.fairCompletedSeasons.push(season.id);
  state.gold += season.contract.goldReward;
  state.totalGoldEarned += season.contract.goldReward;
  state.score += season.contract.scoreReward;
  unlockFeat(state, 'fair_ribbon');
  if (state.totalGoldEarned >= 1000) unlockFeat(state, 'wealth_1000');
  pushToast(state, `${season.contract.title} Won! +${season.contract.goldReward}g & Ribbon!`, 4.5);
  return true;
}

export function getHarvestBasketSummary(state) {
  const { season } = getSeasonForDay(state.day);
  let totalItems = 0;
  let totalValue = 0;
  const items = [];
  for (const cropId of CROP_ORDER) {
    const b = state.harvest[cropId];
    const count = b.normal + b.prize;
    if (count > 0) {
      const valNormal = b.normal * getCropMarketPrice(cropId, season.id, false);
      const valPrize = b.prize * getCropMarketPrice(cropId, season.id, true);
      const val = valNormal + valPrize;
      totalItems += count;
      totalValue += val;
      items.push({
        cropId,
        normal: b.normal,
        prize: b.prize,
        count,
        value: val,
        inSeason: isCropInSeason(cropId, season.id),
      });
    }
  }
  return { items, totalItems, totalValue };
}

export function sellHarvestBasket(state) {
  const summary = getHarvestBasketSummary(state);
  if (summary.totalItems === 0) {
    pushToast(state, 'Harvest basket is empty — pick ripe crops first.');
    return { ok: false, earned: 0 };
  }
  state.gold += summary.totalValue;
  state.totalGoldEarned += summary.totalValue;
  state.score += Math.round(summary.totalValue * 0.5);
  state.harvest = createEmptyHarvestMap();
  if (state.totalGoldEarned >= 1000) {
    unlockFeat(state, 'wealth_1000');
  }
  spawnParticles(state, 1080, 655, 'harvest', 14, '#f0b624');
  spawnFloatingText(state, 1080, 620, `Sold Basket · +${summary.totalValue}g`, '#7a4b00', '#fff4cc');
  pushToast(state, `Sold ${summary.totalItems} crops at Maren's Stall for ${summary.totalValue}g!`);
  return { ok: true, earned: summary.totalValue, count: summary.totalItems };
}

export function buySeedPacket(state, cropId, qty = 1) {
  const crop = getCropById(cropId);
  if (!crop) return { ok: false };
  const cost = crop.seedCost * qty;
  if (state.gold < cost) {
    pushToast(state, `Need ${cost}g to buy ${crop.shortName} seed.`);
    return { ok: false };
  }
  state.gold -= cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + qty;
  pushToast(state, `Bought ${qty}x ${crop.name} seed (-${cost}g).`);
  return { ok: true, cost };
}

export function buyCompostPack(state) {
  if (state.gold < COMPOST_COST) {
    pushToast(state, `Need ${COMPOST_COST}g for Compost Mulch.`);
    return { ok: false };
  }
  state.gold -= COMPOST_COST;
  state.compostCount += 1;
  pushToast(state, `Bought +1 Compost Mulch (-${COMPOST_COST}g).`);
  return { ok: true };
}

export function tendBedWithActiveTool(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return { ok: false, action: 'none' };
  state.selectedBed = bedIndex;

  if (state.activeTool === 'water') return { action: 'water', ...waterSelectedBed(state, bedIndex) };
  if (state.activeTool === 'harvest') return { action: 'harvest', ...harvestBed(state, bedIndex) };
  if (state.activeTool === 'compost') return { action: 'compost', ...compostSelectedBed(state, bedIndex) };
  if (state.activeTool === 'seed') return { action: 'plant', ...plantSeedInBed(state, bedIndex, state.selectedSeedId) };
  return { ok: false, action: 'none' };
}

export function advanceDay(state) {
  if (state.mode === 'gameover') return { ok: false };
  const currentInfo = getSeasonForDay(state.day);
  const endingSeason = currentInfo.dayInSeason === DAYS_PER_SEASON;

  if (state.day >= TOTAL_DAYS) {
    const basket = getHarvestBasketSummary(state);
    if (basket.totalItems > 0) {
      state.gold += basket.totalValue;
      state.totalGoldEarned += basket.totalValue;
      state.harvest = createEmptyHarvestMap();
    }
    if (state.seasonWilts === 0) unlockFeat(state, 'zero_wilt');
    if (state.totalGoldEarned >= 1000) unlockFeat(state, 'wealth_1000');
    unlockFeat(state, 'year_steward');
    recordSeasonSnapshot(state, currentInfo.season);
    finishGame(state, true, 'All 4 canal seasons complete! Plot No. 7 awarded the Grand Canal Steward Ribbon.');
    return { ok: true, finished: true };
  }

  const nextDay = state.day + 1;
  const nextWeather = getWeatherForDay(nextDay);
  const nextInfo = getSeasonForDay(nextDay);

  const soilReport = advanceSoilOvernight(state.beds, nextWeather);
  state.seasonWilts += soilReport.wiltedCount;
  state.totalWilts += soilReport.wiltedCount;

  if (soilReport.deepCarryCount > 0) unlockFeat(state, 'deep_soak');
  if (soilReport.nitrogenFixed > 0) unlockFeat(state, 'nitrogen_fixer');

  let seasonChanged = false;
  if (endingSeason) {
    seasonChanged = true;
    if (state.seasonWilts === 0) unlockFeat(state, 'zero_wilt');
    recordSeasonSnapshot(state, currentInfo.season);
    state.seasonWilts = 0;
    state.fairDelivered = {};
    state.orders = createSeasonOrders(nextInfo.season.id);
  }

  state.day = nextDay;
  state.harvestCombo = 0;
  state.waterMax = BASE_CISTERN_WATER + nextWeather.cisternBonus;
  state.waterLeft = state.waterMax;
  state.cisternRefillsLeft = nextWeather.id === 'rain' ? 2 : 1;
  state.dayTransition = 1;

  state.lastDaySummary = {
    completedDay: nextDay - 1,
    newDay: nextDay,
    seasonName: nextInfo.season.name,
    dayInSeason: nextInfo.dayInSeason,
    weather: nextWeather,
    seasonChanged,
    prevSeasonName: currentInfo.season.name,
    ...soilReport,
  };

  const hasCrops = state.beds.some((b) => b.cropId && !b.wilted);
  const hasSeeds = CROP_ORDER.some((id) => (state.seeds[id] ?? 0) > 0);
  const basketVal = getHarvestBasketSummary(state).totalValue;
  if (!hasCrops && !hasSeeds && basketVal === 0 && state.gold < CROP_CATALOG.radish.seedCost) {
    finishGame(state, false, 'Allotment treasury depleted with no seeds or standing crops to sow.');
    return { ok: true, finished: true };
  }

  state.mode = 'dayend';
  return { ok: true, finished: false, summary: state.lastDaySummary };
}

function recordSeasonSnapshot(state, season) {
  state.seasonHistory.push({
    seasonId: season.id,
    name: season.name,
    fairWon: state.fairCompletedSeasons.includes(season.id),
    wilts: state.seasonWilts,
    goldAtEnd: state.gold,
  });
}

export function computeFinalGrade(state) {
  const avgTilth = Math.round(state.beds.reduce((s, b) => s + b.tilth, 0) / state.beds.length);
  const totalScore =
    state.score +
    state.gold * 2 +
    state.feats.size * 90 +
    state.fairCompletedSeasons.length * 200 +
    state.totalOrdersFilled * 60 +
    avgTilth * 4;
  let grade = 'C';
  let ribbon = 'Apprentice Plotter';
  if (totalScore >= 3200) {
    grade = 'S';
    ribbon = 'Grand Canal Steward';
  } else if (totalScore >= 2100) {
    grade = 'A';
    ribbon = 'Master Botanist';
  } else if (totalScore >= 1300) {
    grade = 'B';
    ribbon = 'Seasoned Grower';
  }
  return { totalScore, grade, ribbon, avgTilth };
}

export function finishGame(state, isVictory, reason) {
  state.isVictory = isVictory;
  state.endReason = reason;
  state.mode = 'gameover';
}

export function tickGardenState(state, dt) {
  state.time += dt;
  if (state.dayTransition > 0) {
    state.dayTransition = Math.max(0, state.dayTransition - dt * 1.9);
  }
  if (state.toast && state.toast.timer > 0) {
    state.toast.timer = Math.max(0, state.toast.timer - dt);
  }

  const g = state.gardener;
  const lerp = Math.min(1, dt * 10);
  g.x += (g.targetX - g.x) * lerp;
  g.y += (g.targetY - g.y) * lerp;
  if (g.pourTimer > 0) g.pourTimer = Math.max(0, g.pourTimer - dt);
  if (g.actionTimer > 0) g.actionTimer = Math.max(0, g.actionTimer - dt);

  for (const bed of state.beds) {
    if (bed.animSplash > 0) bed.animSplash = Math.max(0, bed.animSplash - dt * 1.8);
    if (bed.animPop > 0) bed.animPop = Math.max(0, bed.animPop - dt * 2.6);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const f = state.floatingTexts[i];
    f.life -= dt;
    if (f.life <= 0) {
      state.floatingTexts.splice(i, 1);
      continue;
    }
    f.y += f.vy * dt;
    f.vy *= 0.94;
  }
}
