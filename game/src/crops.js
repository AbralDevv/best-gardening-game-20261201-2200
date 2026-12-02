// Heirloom crop catalog for Emberbrook Allotments (12 species):
// Spans quick 1-2d roots/greens, regrowing vines, companion synergy herbs/flowers
// (+25% value to adjacent beds), and slow high-payoff seasonal jackpot heirlooms.

export const CROP_ORDER = [
  'radish',
  'spinach',
  'leek',
  'basil',
  'snappea',
  'marigold',
  'tomato',
  'berry',
  'aubergine',
  'sunflower',
  'squash',
  'orchid',
];

export const SEED_FILTERS = [
  { id: 'pg1', label: '1-6' },
  { id: 'pg2', label: '7-12' },
  { id: 'quick', label: 'QUICK' },
  { id: 'regrow', label: 'REGROW' },
  { id: 'synergy', label: 'SYNERGY' },
  { id: 'jackpot', label: 'JACKPOT' },
];

export const CROP_CATALOG = {
  radish: {
    id: 'radish',
    name: 'Crimson Radish',
    shortName: 'Radish',
    category: 'quick',
    daysToMature: 1,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 5,
    baseValue: 12,
    waterNeed: 1,
    soilDelta: -6,
    frostHardy: true,
    companionAura: null,
    favoredSeasons: { thaw: 1.6, amberfall: 1.2 },
    accentColor: '#e62e53',
    leafColor: '#369944',
    note: 'Fast 1d heirloom root for quick coins & gap filling.',
  },
  spinach: {
    id: 'spinach',
    name: 'Dew Spinach',
    shortName: 'Spinach',
    category: 'quick',
    daysToMature: 1,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 6,
    baseValue: 14,
    waterNeed: 1,
    soilDelta: -4,
    frostHardy: true,
    companionAura: null,
    favoredSeasons: { thaw: 1.5, frostwatch: 1.45 },
    accentColor: '#2fb858',
    leafColor: '#258742',
    note: 'Crisp 1d frost-hardy rosette; gentle on soil tilth.',
  },
  leek: {
    id: 'leek',
    name: 'Silver Leek',
    shortName: 'Leek',
    category: 'quick',
    daysToMature: 2,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 8,
    baseValue: 20,
    waterNeed: 1,
    soilDelta: -8,
    frostHardy: true,
    companionAura: null,
    favoredSeasons: { frostwatch: 1.75, thaw: 1.3 },
    accentColor: '#e2f0d5',
    leafColor: '#4c9474',
    note: 'Frost-hardy 2d stalk; prized in crisp Frostwatch air.',
  },
  basil: {
    id: 'basil',
    name: 'Sweet Basil',
    shortName: 'Basil',
    category: 'synergy',
    daysToMature: 2,
    regrowDays: 2,
    maxHarvests: 3,
    seedCost: 10,
    baseValue: 22,
    waterNeed: 1,
    soilDelta: 3,
    frostHardy: false,
    companionAura: { bonusPct: 25, label: '+25% BASIL', dryShield: false },
    favoredSeasons: { highsun: 1.55, thaw: 1.35 },
    accentColor: '#33c44b',
    leafColor: '#28a13f',
    note: 'Regrows x3 & grants +25% harvest value to adjacent beds!',
  },
  snappea: {
    id: 'snappea',
    name: 'Saffron Snap-Pea',
    shortName: 'Snap-Pea',
    category: 'regrow',
    daysToMature: 3,
    regrowDays: 2,
    maxHarvests: 3,
    seedCost: 14,
    baseValue: 19,
    waterNeed: 1,
    soilDelta: 7,
    frostHardy: false,
    companionAura: null,
    favoredSeasons: { thaw: 1.55, highsun: 1.45 },
    accentColor: '#f5b82e',
    leafColor: '#46a344',
    note: 'Fixes nitrogen (+7% tilth/day) & regrows every 2d.',
  },
  marigold: {
    id: 'marigold',
    name: 'Sun Marigold',
    shortName: 'Marigold',
    category: 'synergy',
    daysToMature: 2,
    regrowDays: 2,
    maxHarvests: 3,
    seedCost: 11,
    baseValue: 25,
    waterNeed: 1,
    soilDelta: 2,
    frostHardy: false,
    companionAura: { bonusPct: 25, label: '+25% BLOOM', dryShield: true },
    favoredSeasons: { highsun: 1.6, amberfall: 1.45 },
    accentColor: '#ff9c1a',
    leafColor: '#3d9942',
    note: 'Grants +25% value & dry-wilt shield to adjacent beds!',
  },
  tomato: {
    id: 'tomato',
    name: 'Ember Tomato',
    shortName: 'Tomato',
    category: 'regrow',
    daysToMature: 3,
    regrowDays: 2,
    maxHarvests: 2,
    seedCost: 13,
    baseValue: 32,
    waterNeed: 2,
    soilDelta: -12,
    frostHardy: false,
    companionAura: null,
    favoredSeasons: { highsun: 1.65 },
    accentColor: '#f23d24',
    leafColor: '#2f8036',
    note: 'Thirsty sun vine; regrows once, pairs great with Basil!',
  },
  berry: {
    id: 'berry',
    name: 'Ruby Berry',
    shortName: 'Berry',
    category: 'regrow',
    daysToMature: 3,
    regrowDays: 2,
    maxHarvests: 3,
    seedCost: 15,
    baseValue: 30,
    waterNeed: 1,
    soilDelta: -9,
    frostHardy: false,
    companionAura: null,
    favoredSeasons: { thaw: 1.6, highsun: 1.5 },
    accentColor: '#e8244f',
    leafColor: '#308a42',
    note: 'Sweet crimson clusters; regrows x3 across spring & summer.',
  },
  aubergine: {
    id: 'aubergine',
    name: 'Velvet Aubergine',
    shortName: 'Aubergine',
    category: 'regrow',
    daysToMature: 3,
    regrowDays: 2,
    maxHarvests: 2,
    seedCost: 16,
    baseValue: 40,
    waterNeed: 1,
    soilDelta: -11,
    frostHardy: false,
    companionAura: null,
    favoredSeasons: { highsun: 1.55, amberfall: 1.45 },
    accentColor: '#8234c9',
    leafColor: '#367d46',
    note: 'Glossy royal-violet fruit; regrows once, rich autumn value.',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sovereign Sunflower',
    shortName: 'Sunflower',
    category: 'jackpot',
    daysToMature: 4,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 20,
    baseValue: 64,
    waterNeed: 1,
    soilDelta: -14,
    frostHardy: false,
    companionAura: null,
    favoredSeasons: { highsun: 1.75, amberfall: 1.4 },
    accentColor: '#ffbf1f',
    leafColor: '#3e8c3c',
    note: 'Towering 4d golden jackpot; huge High Sun Fair prize!',
  },
  squash: {
    id: 'squash',
    name: 'Lantern Squash',
    shortName: 'Squash',
    category: 'jackpot',
    daysToMature: 5,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 22,
    baseValue: 76,
    waterNeed: 1,
    soilDelta: -16,
    frostHardy: false,
    companionAura: null,
    favoredSeasons: { amberfall: 1.85 },
    accentColor: '#f57c16',
    leafColor: '#337a3d',
    note: 'Slow 5d jackpot gourd; sow late High Sun for Amberfall x1.85!',
  },
  orchid: {
    id: 'orchid',
    name: 'Frostbell Orchid',
    shortName: 'Orchid',
    category: 'jackpot',
    daysToMature: 4,
    regrowDays: 0,
    maxHarvests: 1,
    seedCost: 28,
    baseValue: 94,
    waterNeed: 1,
    soilDelta: -13,
    frostHardy: true,
    companionAura: null,
    favoredSeasons: { frostwatch: 1.95 },
    accentColor: '#7b5cf0',
    leafColor: '#308585',
    note: 'Rare frost-hardy winter jackpot; Frostwatch x1.95!',
  },
};

export function getCropById(cropId) {
  return CROP_CATALOG[cropId] ?? null;
}

export function getFilteredCropIds(filterId) {
  if (filterId === 'pg2') return CROP_ORDER.slice(6, 12);
  if (filterId === 'quick') return CROP_ORDER.filter((id) => CROP_CATALOG[id].daysToMature <= 2).slice(0, 6);
  if (filterId === 'regrow') return CROP_ORDER.filter((id) => CROP_CATALOG[id].regrowDays > 0).slice(0, 6);
  if (filterId === 'synergy') {
    return ['basil', 'marigold', 'snappea', 'tomato', 'berry', 'sunflower'];
  }
  if (filterId === 'jackpot') {
    return ['sunflower', 'squash', 'orchid', 'aubergine', 'tomato', 'berry'];
  }
  return CROP_ORDER.slice(0, 6);
}

export function getSeasonMultiplier(cropId, seasonId) {
  const crop = CROP_CATALOG[cropId];
  if (!crop) return 1;
  return crop.favoredSeasons[seasonId] ?? 1;
}

export function isCropInSeason(cropId, seasonId) {
  return getSeasonMultiplier(cropId, seasonId) > 1.05;
}

export function getCropMarketPrice(cropId, seasonId, isPrize = false, companionBonusPct = 0) {
  const crop = CROP_CATALOG[cropId];
  if (!crop) return 0;
  const mult = getSeasonMultiplier(cropId, seasonId);
  const prizeMult = isPrize ? 1.25 : 1;
  const compMult = 1 + companionBonusPct / 100;
  return Math.round(crop.baseValue * mult * prizeMult * compMult);
}

export function getGrowthStage(daysGrown, daysToMature) {
  if (daysGrown <= 0) return 0;
  if (daysGrown >= daysToMature) return 4;
  const ratio = daysGrown / daysToMature;
  if (ratio < 0.34) return 1;
  if (ratio < 0.59) return 2;
  return 3;
}

export const STAGE_LABELS = ['Seeded', 'Sprout', 'Leafy', 'Budding', 'Ripe'];
