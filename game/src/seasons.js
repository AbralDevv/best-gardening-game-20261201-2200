// Four vibrant canal-side seasons, deterministic 28-day weather forecast,
// lush meadow & sky palettes, and Day-7 Season Market Fair contracts.

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

export const WEATHER_TYPES = {
  sun: {
    id: 'sun',
    label: 'Bright Sun',
    shortLabel: 'Sun',
    evapBase: 32,
    rainGain: 0,
    cisternBonus: 0,
    frostRisk: false,
    color: '#e89515',
  },
  mild: {
    id: 'mild',
    label: 'Canal Breeze',
    shortLabel: 'Mild',
    evapBase: 22,
    rainGain: 0,
    cisternBonus: 0,
    frostRisk: false,
    color: '#41967e',
  },
  rain: {
    id: 'rain',
    label: 'Soft Rain',
    shortLabel: 'Rain',
    evapBase: 0,
    rainGain: 48,
    cisternBonus: 3,
    frostRisk: false,
    color: '#1d86b0',
  },
  gale: {
    id: 'gale',
    label: 'Dry Gale',
    shortLabel: 'Gale',
    evapBase: 46,
    rainGain: 0,
    cisternBonus: 0,
    frostRisk: false,
    color: '#cc542b',
  },
  frost: {
    id: 'frost',
    label: 'Hoarfrost',
    shortLabel: 'Frost',
    evapBase: 26,
    rainGain: 0,
    cisternBonus: 0,
    frostRisk: true,
    color: '#4c7ad6',
  },
};

export const SEASONS = [
  {
    id: 'thaw',
    index: 0,
    name: 'THAW',
    subtitle: 'Spring Melt',
    badgeBg: '#2e9447',
    badgeText: '#ffffff',
    skyTop: '#5ec4f2',
    skyBot: '#d9f5ff',
    hillFar: '#66bd6a',
    hillNear: '#47a34f',
    lawnA: '#8bd448',
    lawnB: '#9ce058',
    pathBrick: '#d98a5b',
    pathGrout: '#f2d9b8',
    canalTop: '#24a5bd',
    canalBot: '#15728a',
    ambientTint: 'rgba(255, 250, 210, 0.05)',
    bonusLabel: 'Radish x1.6 · Berry x1.6 · Pea x1.55',
    nextHint: 'Sow Tomato & Sunflower by D5 for x1.75!',
    weatherSchedule: ['mild', 'sun', 'rain', 'sun', 'mild', 'gale', 'sun'],
    contract: {
      title: 'Thaw Canal Market',
      requirements: { radish: 4, berry: 2, snappea: 2 },
      goldReward: 85,
      scoreReward: 260,
    },
  },
  {
    id: 'highsun',
    index: 1,
    name: 'HIGH SUN',
    subtitle: 'Sunlit Summer',
    badgeBg: '#de6b18',
    badgeText: '#ffffff',
    skyTop: '#3da8f0',
    skyBot: '#fff0bd',
    hillFar: '#59b555',
    hillNear: '#3d993e',
    lawnA: '#78c93c',
    lawnB: '#89d64d',
    pathBrick: '#e0844f',
    pathGrout: '#f5ddb5',
    canalTop: '#1da1c4',
    canalBot: '#136b8c',
    ambientTint: 'rgba(255, 212, 110, 0.08)',
    bonusLabel: 'Sunflower x1.75 · Tomato x1.65 · Basil x1.55',
    nextHint: 'Sow Lantern Squash by D4 for x1.85!',
    weatherSchedule: ['sun', 'gale', 'sun', 'rain', 'sun', 'gale', 'sun'],
    contract: {
      title: 'Midsummer Sun Fair',
      requirements: { tomato: 4, sunflower: 2, basil: 2 },
      goldReward: 120,
      scoreReward: 360,
    },
  },
  {
    id: 'amberfall',
    index: 2,
    name: 'AMBERFALL',
    subtitle: 'Golden Harvest',
    badgeBg: '#b84220',
    badgeText: '#fff8eb',
    skyTop: '#eb8f46',
    skyBot: '#ffe2ad',
    hillFar: '#b88b3b',
    hillNear: '#946e2b',
    lawnA: '#b5be47',
    lawnB: '#c4cc56',
    pathBrick: '#c97144',
    pathGrout: '#ebd1aa',
    canalTop: '#267c94',
    canalBot: '#175469',
    ambientTint: 'rgba(240, 145, 58, 0.1)',
    bonusLabel: 'Squash x1.85 · Aubergine x1.45 · Marigold x1.45',
    nextHint: 'Sow Frostbell Orchid by D5 for x1.95!',
    weatherSchedule: ['mild', 'sun', 'rain', 'gale', 'mild', 'frost', 'sun'],
    contract: {
      title: 'Amberfall Lantern Fair',
      requirements: { squash: 3, aubergine: 2, marigold: 2 },
      goldReward: 160,
      scoreReward: 460,
    },
  },
  {
    id: 'frostwatch',
    index: 3,
    name: 'FROSTWATCH',
    subtitle: 'Crisp Winter Air',
    badgeBg: '#325fa8',
    badgeText: '#f5faff',
    skyTop: '#5685c4',
    skyBot: '#d9ecfc',
    hillFar: '#79a1b8',
    hillNear: '#588299',
    lawnA: '#86bfa8',
    lawnB: '#98cfb9',
    pathBrick: '#b88369',
    pathGrout: '#e6edf2',
    canalTop: '#2a6f9c',
    canalBot: '#1a4a6e',
    ambientTint: 'rgba(130, 185, 245, 0.1)',
    bonusLabel: 'Orchid x1.95 · Leek x1.75 · Spinach x1.45',
    nextHint: 'Mulch tender beds & finish Day 28 strong!',
    weatherSchedule: ['frost', 'mild', 'rain', 'frost', 'mild', 'frost', 'sun'],
    contract: {
      title: 'Winter Glasshouse Ribbon',
      requirements: { orchid: 3, leek: 4, spinach: 3 },
      goldReward: 210,
      scoreReward: 580,
    },
  },
];

export function getSeasonForDay(dayNumber) {
  const clamped = Math.max(1, Math.min(TOTAL_DAYS, dayNumber));
  const seasonIdx = Math.floor((clamped - 1) / DAYS_PER_SEASON);
  const dayInSeason = ((clamped - 1) % DAYS_PER_SEASON) + 1;
  const season = SEASONS[seasonIdx];
  const nextSeason = SEASONS[(seasonIdx + 1) % SEASONS.length];
  return { season, nextSeason, seasonIdx, dayInSeason };
}

export function getWeatherForDay(dayNumber) {
  const { season, dayInSeason } = getSeasonForDay(dayNumber);
  const weatherId = season.weatherSchedule[dayInSeason - 1] ?? 'sun';
  return WEATHER_TYPES[weatherId] ?? WEATHER_TYPES.sun;
}

export function getSeasonForecast(seasonIdx) {
  const season = SEASONS[seasonIdx] ?? SEASONS[0];
  return season.weatherSchedule.map((wId, idx) => ({
    dayInSeason: idx + 1,
    weather: WEATHER_TYPES[wId] ?? WEATHER_TYPES.sun,
    isFairDay: idx + 1 === DAYS_PER_SEASON,
  }));
}
