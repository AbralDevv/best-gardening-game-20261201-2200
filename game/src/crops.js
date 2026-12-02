// Heirloom crop catalog for Emberbrook Allotments (12 species):
// Quick 1-2d roots/greens, regrowing vines, companion synergy herbs/flowers (+25% adjacent),
// and slow high-payoff seasonal jackpot heirlooms.

export const CROP_ORDER = [
  'radish', 'spinach', 'leek', 'basil', 'snappea', 'marigold',
  'tomato', 'berry', 'aubergine', 'sunflower', 'squash', 'orchid',
];

export const SEED_FILTERS = [
  { id: 'pg1', label: '1-6' },
  { id: 'pg2', label: '7-12' },
  { id: 'quick', label: 'QUICK' },
  { id: 'regrow', label: 'REGROW' },
  { id: 'synergy', label: 'SYNERGY' },
  { id: 'jackpot', label: 'JACKPOT' },
];

const RAW_CROPS = [
  ['radish', 'Crimson Radish', 'Radish', 'quick', 1, 0, 1, 5, 12, 1, -6, true, null, { thaw: 1.6, amberfall: 1.2 }, '#e62e53', '#369944', 'Fast 1d heirloom root for quick coins & gap filling.'],
  ['spinach', 'Dew Spinach', 'Spinach', 'quick', 1, 0, 1, 6, 14, 1, -4, true, null, { thaw: 1.5, frostwatch: 1.45 }, '#2fb858', '#258742', 'Crisp 1d frost-hardy rosette; gentle on soil tilth.'],
  ['leek', 'Silver Leek', 'Leek', 'quick', 2, 0, 1, 8, 20, 1, -8, true, null, { frostwatch: 1.75, thaw: 1.3 }, '#e2f0d5', '#4c9474', 'Frost-hardy 2d stalk; prized in crisp Frostwatch air.'],
  ['basil', 'Sweet Basil', 'Basil', 'synergy', 2, 2, 3, 10, 22, 1, 3, false, { bonusPct: 25, label: '+25% BASIL', dryShield: false }, { highsun: 1.55, thaw: 1.35 }, '#33c44b', '#28a13f', 'Regrows x3 & grants +25% harvest value to adjacent beds!'],
  ['snappea', 'Saffron Snap-Pea', 'Snap-Pea', 'regrow', 3, 2, 3, 14, 19, 1, 7, false, null, { thaw: 1.55, highsun: 1.45 }, '#f5b82e', '#46a344', 'Fixes nitrogen (+7% tilth/day) & regrows every 2d.'],
  ['marigold', 'Sun Marigold', 'Marigold', 'synergy', 2, 2, 3, 11, 25, 1, 2, false, { bonusPct: 25, label: '+25% BLOOM', dryShield: true }, { highsun: 1.6, amberfall: 1.45 }, '#ff9c1a', '#3d9942', 'Grants +25% value & dry-wilt shield to adjacent beds!'],
  ['tomato', 'Ember Tomato', 'Tomato', 'regrow', 3, 2, 2, 13, 32, 2, -12, false, null, { highsun: 1.65 }, '#f23d24', '#2f8036', 'Thirsty sun vine; regrows once, pairs great with Basil!'],
  ['berry', 'Ruby Berry', 'Berry', 'regrow', 3, 2, 3, 15, 30, 1, -9, false, null, { thaw: 1.6, highsun: 1.5 }, '#e8244f', '#308a42', 'Sweet crimson clusters; regrows x3 across spring & summer.'],
  ['aubergine', 'Velvet Aubergine', 'Aubergine', 'regrow', 3, 2, 2, 16, 40, 1, -11, false, null, { highsun: 1.55, amberfall: 1.45 }, '#8234c9', '#367d46', 'Glossy royal-violet fruit; regrows once, rich autumn value.'],
  ['sunflower', 'Sovereign Sunflower', 'Sunflower', 'jackpot', 4, 0, 1, 20, 64, 1, -14, false, null, { highsun: 1.75, amberfall: 1.4 }, '#ffbf1f', '#3e8c3c', 'Towering 4d golden jackpot; huge High Sun Fair prize!'],
  ['squash', 'Lantern Squash', 'Squash', 'jackpot', 5, 0, 1, 22, 76, 1, -16, false, null, { amberfall: 1.85 }, '#f57c16', '#337a3d', 'Slow 5d jackpot gourd; sow late High Sun for Amberfall x1.85!'],
  ['orchid', 'Frostbell Orchid', 'Orchid', 'jackpot', 4, 0, 1, 28, 94, 1, -13, true, null, { frostwatch: 1.95 }, '#7b5cf0', '#308585', 'Rare frost-hardy winter jackpot; Frostwatch x1.95!'],
];

export const CROP_CATALOG = Object.fromEntries(
  RAW_CROPS.map(([id, name, shortName, category, daysToMature, regrowDays, maxHarvests, seedCost, baseValue, waterNeed, soilDelta, frostHardy, companionAura, favoredSeasons, accentColor, leafColor, note]) => [
    id,
    { id, name, shortName, category, daysToMature, regrowDays, maxHarvests, seedCost, baseValue, waterNeed, soilDelta, frostHardy, companionAura, favoredSeasons, accentColor, leafColor, note },
  ]),
);

export function getCropById(cropId) {
  return CROP_CATALOG[cropId] ?? null;
}

export function getFilteredCropIds(filterId) {
  if (filterId === 'pg2') return CROP_ORDER.slice(6, 12);
  if (filterId === 'quick') return CROP_ORDER.filter((id) => CROP_CATALOG[id].daysToMature <= 2).slice(0, 6);
  if (filterId === 'regrow') return CROP_ORDER.filter((id) => CROP_CATALOG[id].regrowDays > 0).slice(0, 6);
  if (filterId === 'synergy') return ['basil', 'marigold', 'snappea', 'tomato', 'berry', 'sunflower'];
  if (filterId === 'jackpot') return ['sunflower', 'squash', 'orchid', 'aubergine', 'tomato', 'berry'];
  return CROP_ORDER.slice(0, 6);
}

export function getSeasonMultiplier(cropId, seasonId) {
  return CROP_CATALOG[cropId]?.favoredSeasons[seasonId] ?? 1;
}

export function isCropInSeason(cropId, seasonId) {
  return getSeasonMultiplier(cropId, seasonId) > 1.05;
}

export function getCropMarketPrice(cropId, seasonId, isPrize = false, companionBonusPct = 0) {
  const crop = CROP_CATALOG[cropId];
  if (!crop) return 0;
  return Math.round(crop.baseValue * getSeasonMultiplier(cropId, seasonId) * (isPrize ? 1.25 : 1) * (1 + companionBonusPct / 100));
}

export function getGrowthStage(daysGrown, daysToMature) {
  if (daysGrown <= 0) return 0;
  if (daysGrown >= daysToMature) return 4;
  const r = daysGrown / daysToMature;
  return r < 0.34 ? 1 : r < 0.59 ? 2 : 3;
}

export const STAGE_LABELS = ['Seeded', 'Sprout', 'Leafy', 'Budding', 'Ripe'];
