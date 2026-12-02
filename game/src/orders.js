// Named Village Order Board & Season Goals tracker for Emberbrook Allotments:
// Deterministic seasonal requests from original Emberbrook canal villagers (Alderman Calloway,
// Granny Tamsin, Miller Finch, Baker Rowan, Lockkeeper Wren, Botanist Vale) paying +45% bonus gold.

import { getCropMarketPrice } from './crops.js';

const SEASON_ORDER_TEMPLATES = {
  thaw: [
    { id: 'thaw_1', customer: 'Alderman Calloway', cropId: 'radish', qty: 3, rewardGold: 88, dueDayInSeason: 6 },
    { id: 'thaw_2', customer: 'Granny Tamsin', cropId: 'berry', qty: 2, rewardGold: 142, dueDayInSeason: 7 },
    { id: 'thaw_3', customer: 'Miller Finch', cropId: 'snappea', qty: 2, rewardGold: 98, dueDayInSeason: 7 },
  ],
  highsun: [
    { id: 'hs_1', customer: 'Alderman Calloway', cropId: 'tomato', qty: 3, rewardGold: 228, dueDayInSeason: 13 },
    { id: 'hs_2', customer: 'Granny Tamsin', cropId: 'sunflower', qty: 2, rewardGold: 320, dueDayInSeason: 14 },
    { id: 'hs_3', customer: 'Baker Rowan', cropId: 'basil', qty: 2, rewardGold: 112, dueDayInSeason: 14 },
  ],
  amberfall: [
    { id: 'af_1', customer: 'Lockkeeper Wren', cropId: 'squash', qty: 2, rewardGold: 410, dueDayInSeason: 21 },
    { id: 'af_2', customer: 'Granny Tamsin', cropId: 'aubergine', qty: 2, rewardGold: 175, dueDayInSeason: 20 },
    { id: 'af_3', customer: 'Miller Finch', cropId: 'marigold', qty: 2, rewardGold: 118, dueDayInSeason: 21 },
  ],
  frostwatch: [
    { id: 'fw_1', customer: 'Botanist Vale', cropId: 'orchid', qty: 2, rewardGold: 525, dueDayInSeason: 28 },
    { id: 'fw_2', customer: 'Alderman Calloway', cropId: 'leek', qty: 3, rewardGold: 162, dueDayInSeason: 27 },
    { id: 'fw_3', customer: 'Baker Rowan', cropId: 'spinach', qty: 3, rewardGold: 105, dueDayInSeason: 28 },
  ],
};

export function createSeasonOrders(seasonId) {
  const templates = SEASON_ORDER_TEMPLATES[seasonId] ?? SEASON_ORDER_TEMPLATES.thaw;
  return templates.map((t) => ({ ...t, filled: false }));
}

export function getBasketCountForCrop(state, cropId) {
  const b = state.harvest[cropId];
  return b ? b.normal + b.prize : 0;
}

export function canFillOrder(state, order) {
  if (!order || order.filled) return false;
  return getBasketCountForCrop(state, order.cropId) >= order.qty;
}

export function consumeCropsForOrder(state, cropId, qty) {
  const b = state.harvest[cropId];
  if (!b || b.normal + b.prize < qty) return false;
  let remaining = qty;
  const takeNormal = Math.min(b.normal, remaining);
  b.normal -= takeNormal;
  remaining -= takeNormal;
  if (remaining > 0) {
    b.prize -= remaining;
  }
  return true;
}

export function computeOrderGold(order, seasonId) {
  if (order.rewardGold) return order.rewardGold;
  return Math.round(getCropMarketPrice(order.cropId, seasonId, false) * order.qty * 1.45);
}

export function getSeasonGoalsProgress(state) {
  const filledThisSeason = state.orders.filter((o) => o.filled).length;
  return [
    {
      label: 'Crops Harvested',
      current: state.totalHarvests,
      target: 40,
      text: `${state.totalHarvests}/40`,
      color: '#43a849',
    },
    {
      label: 'Coins Earned',
      current: state.totalGoldEarned,
      target: 1200,
      text: `${state.totalGoldEarned}/1.2k`,
      color: '#e09a19',
    },
    {
      label: 'Orders Filled',
      current: filledThisSeason,
      target: state.orders.length,
      text: `${filledThisSeason}/${state.orders.length}`,
      color: '#6b56c4',
    },
    {
      label: 'Heirloom Kinds',
      current: state.harvestedSpecies.size,
      target: 12,
      text: `${state.harvestedSpecies.size}/12`,
      color: '#1e8da3',
    },
  ];
}
