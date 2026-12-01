// Heirloom crop catalog for Emberbrook Allotments:
// Six distinct species with varied growth schedules, water demand, soil tilth impact,
// regrowing vines, and cross-season reward multipliers.

export const CROP_ORDER = [
  'radish',
  'leek',
  'snappea',
  'tomato',
  'squash',
  'orchid',
];

export const CROP_CATALOG = {
  radish: {
    id: 'radish',
    key: '1',
    name: 'Crimson Radish',
    shortName: 'Radish',
    daysToMature: 1,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 5,
    baseValue: 11,
    waterNeed: 1,
    soilDelta: -7,
    frostHardy: true,
    favoredSeasons: { thaw: 1.6, amberfall: 1.2 },
    accentColor: '#c92a49',
    leafColor: '#3f7d44',
    note: 'Fast 1-day root for quick coins & gap filling.',
  },
  leek: {
    id: 'leek',
    key: '2',
    name: 'Silver Leek',
    shortName: 'Leek',
    daysToMature: 2,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 8,
    baseValue: 19,
    waterNeed: 1,
    soilDelta: -9,
    frostHardy: true,
    favoredSeasons: { frostwatch: 1.7, thaw: 1.3 },
    accentColor: '#dce6d5',
    leafColor: '#5c8c72',
    note: 'Frost-hardy 2-day stalk; thrives in cool beds.',
  },
  snappea: {
    id: 'snappea',
    key: '3',
    name: 'Saffron Snap-Pea',
    shortName: 'Snap-Pea',
    daysToMature: 3,
    regrowDays: 2,
    maxHarvests: 3,
    seedCost: 14,
    baseValue: 16,
    waterNeed: 1,
    soilDelta: 6,
    frostHardy: false,
    favoredSeasons: { thaw: 1.5, highsun: 1.45 },
    accentColor: '#e2a829',
    leafColor: '#4c8b4b',
    note: 'Fixes nitrogen (+6% tilth/day) & regrows every 2d.',
  },
  tomato: {
    id: 'tomato',
    key: '4',
    name: 'Ember Tomato',
    shortName: 'Tomato',
    daysToMature: 3,
    regrowDays: 2,
    maxHarvests: 2,
    seedCost: 13,
    baseValue: 30,
    waterNeed: 2,
    soilDelta: -13,
    frostHardy: false,
    favoredSeasons: { highsun: 1.65 },
    accentColor: '#d94526',
    leafColor: '#366b3a',
    note: 'Thirsty sun vine; regrows once, huge High Sun bonus.',
  },
  squash: {
    id: 'squash',
    key: '5',
    name: 'Lantern Squash',
    shortName: 'Squash',
    daysToMature: 5,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 22,
    baseValue: 68,
    waterNeed: 1,
    soilDelta: -18,
    frostHardy: false,
    favoredSeasons: { amberfall: 1.8 },
    accentColor: '#e57b1f',
    leafColor: '#386b42',
    note: 'Slow 5-day heirloom; plant late High Sun for Amberfall x1.8!',
  },
  orchid: {
    id: 'orchid',
    key: '6',
    name: 'Frostbell Orchid',
    shortName: 'Orchid',
    daysToMature: 4,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 28,
    baseValue: 86,
    waterNeed: 1,
    soilDelta: -14,
    frostHardy: true,
    favoredSeasons: { frostwatch: 1.9 },
    accentColor: '#6d5fd4',
    leafColor: '#3d7477',
    note: 'Rare winter bloom; shines in rich soil & Frostwatch x1.9.',
  },
};

export function getCropById(cropId) {
  return CROP_CATALOG[cropId] ?? null;
}

export function getSeasonMultiplier(cropId, seasonId) {
  const crop = CROP_CATALOG[cropId];
  if (!crop) return 1;
  return crop.favoredSeasons[seasonId] ?? 1;
}

export function isCropInSeason(cropId, seasonId) {
  return getSeasonMultiplier(cropId, seasonId) > 1.05;
}

export function getCropMarketPrice(cropId, seasonId, isPrize = false) {
  const crop = CROP_CATALOG[cropId];
  if (!crop) return 0;
  const mult = getSeasonMultiplier(cropId, seasonId);
  const prizeMult = isPrize ? 1.25 : 1;
  return Math.round(crop.baseValue * mult * prizeMult);
}

export function getGrowthStage(daysGrown, daysToMature) {
  if (daysGrown <= 0) return 0; // Fresh seeded furrow
  if (daysGrown >= daysToMature) return 4; // Full ripe harvestable
  const ratio = daysGrown / daysToMature;
  if (ratio < 0.34) return 1; // Sprout
  if (ratio < 0.59) return 2; // Leafy juvenile
  return 3; // Budding / flowering
}

export const STAGE_LABELS = [
  'Seeded',
  'Sprout',
  'Leafy',
  'Budding',
  'Ripe',
];
