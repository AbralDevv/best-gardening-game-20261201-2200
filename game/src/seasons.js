// Four canal-side seasons, deterministic 28-day weather calendar,
// seasonal color palettes, and Day-7 Season Market Fair contracts.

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
    color: '#d98a1e',
  },
  mild: {
    id: 'mild',
    label: 'Canal Breeze',
    shortLabel: 'Mild',
    evapBase: 22,
    rainGain: 0,
    cisternBonus: 0,
    frostRisk: false,
    color: '#5a8c7e',
  },
  rain: {
    id: 'rain',
    label: 'Soft Rain',
    shortLabel: 'Rain',
    evapBase: 0,
    rainGain: 48,
    cisternBonus: 3,
    frostRisk: false,
    color: '#2e7d9b',
  },
  gale: {
    id: 'gale',
    label: 'Dry Gale',
    shortLabel: 'Gale',
    evapBase: 46,
    rainGain: 0,
    cisternBonus: 0,
    frostRisk: false,
    color: '#b85b37',
  },
  frost: {
    id: 'frost',
    label: 'Hoarfrost',
    shortLabel: 'Frost',
    evapBase: 26,
    rainGain: 0,
    cisternBonus: 0,
    frostRisk: true,
    color: '#5a78b0',
  },
};

export const SEASONS = [
  {
    id: 'thaw',
    index: 0,
    name: 'THAW',
    subtitle: 'Spring Melt',
    badgeBg: '#4c8653',
    badgeText: '#fdf8eb',
    flagstoneA: '#e8dbc2',
    flagstoneB: '#ded0b4',
    canalTop: '#2d7179',
    canalBot: '#1f535b',
    ambientTint: 'rgba(255, 244, 214, 0.08)',
    bonusLabel: 'Radish x1.6 · Snap-Pea x1.5',
    nextHint: 'Sow Tomato by Day 5 for x1.65!',
    weatherSchedule: ['mild', 'sun', 'rain', 'sun', 'mild', 'gale', 'sun'],
    contract: {
      title: 'Thaw Canal Market',
      requirements: { radish: 4, snappea: 2 },
      goldReward: 65,
      scoreReward: 220,
    },
  },
  {
    id: 'highsun',
    index: 1,
    name: 'HIGH SUN',
    subtitle: 'Long Warm Days',
    badgeBg: '#c96f24',
    badgeText: '#fff9ec',
    flagstoneA: '#eedcb8',
    flagstoneB: '#e3cc9f',
    canalTop: '#247282',
    canalBot: '#19505e',
    ambientTint: 'rgba(255, 206, 120, 0.12)',
    bonusLabel: 'Tomato x1.65 · Snap-Pea x1.45',
    nextHint: 'Sow Squash by Day 4 for x1.8!',
    weatherSchedule: ['sun', 'gale', 'sun', 'rain', 'sun', 'gale', 'sun'],
    contract: {
      title: 'High Sun Produce Fair',
      requirements: { tomato: 4, snappea: 3 },
      goldReward: 95,
      scoreReward: 320,
    },
  },
  {
    id: 'amberfall',
    index: 2,
    name: 'AMBERFALL',
    subtitle: 'Golden Harvest',
    badgeBg: '#a64428',
    badgeText: '#fdf4e3',
    flagstoneA: '#e5cfb0',
    flagstoneB: '#d6ba94',
    canalTop: '#2c5c69',
    canalBot: '#1d404b',
    ambientTint: 'rgba(218, 130, 62, 0.14)',
    bonusLabel: 'Lantern Squash x1.8 · Radish x1.2',
    nextHint: 'Sow Orchid by Day 5 for x1.9!',
    weatherSchedule: ['mild', 'sun', 'rain', 'gale', 'mild', 'frost', 'sun'],
    contract: {
      title: 'Amberfall Lantern Fair',
      requirements: { squash: 3, tomato: 2 },
      goldReward: 135,
      scoreReward: 420,
    },
  },
  {
    id: 'frostwatch',
    index: 3,
    name: 'FROSTWATCH',
    subtitle: 'Crisp Winter Air',
    badgeBg: '#3e5e87',
    badgeText: '#f4f8ff',
    flagstoneA: '#d9dde0',
    flagstoneB: '#c8d0d6',
    canalTop: '#2a4d66',
    canalBot: '#1c3447',
    ambientTint: 'rgba(135, 175, 224, 0.14)',
    bonusLabel: 'Frostbell Orchid x1.9 · Leek x1.7',
    nextHint: 'Mulch tender crops; finish Day 28 strong!',
    weatherSchedule: ['frost', 'mild', 'rain', 'frost', 'mild', 'frost', 'sun'],
    contract: {
      title: 'Winter Glasshouse Ribbon',
      requirements: { orchid: 3, leek: 4 },
      goldReward: 180,
      scoreReward: 550,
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
