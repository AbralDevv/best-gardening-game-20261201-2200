// Four canal-side seasons with cohesive deep-canal-green, terracotta & gold palettes,
// seasonal market multipliers, and Day-7 Season Fair contracts.

import { WEATHER_TYPES, buildSevenDayForecast, getWeatherType } from './weather.js';

export { WEATHER_TYPES };
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

export const SEASONS = [
  {
    id: 'thaw', index: 0, name: 'THAW', subtitle: 'Spring Melt', badgeBg: '#1e5245', badgeText: '#f7efdc',
    skyTop: '#6aaec2', skyBot: '#f5e8c8', hillFar: '#548262', hillNear: '#3b6b4c', lawnA: '#649e49', lawnB: '#72ad55',
    pathBrick: '#c2603c', pathGrout: '#ebd9bc', canalTop: '#267873', canalBot: '#184e4e', ambientTint: 'rgba(255,238,190,0.06)',
    bonusLabel: 'Radish x1.6 · Berry x1.6 · Pea x1.55', nextHint: 'Sow Tomato & Sunflower by D5 for x1.75!',
    weatherSchedule: ['mild', 'sun', 'rain', 'sun', 'mild', 'gale', 'sun'],
    contract: { title: 'Thaw Canal Market', requirements: { radish: 4, berry: 2, snappea: 2 }, goldReward: 85, scoreReward: 260 },
  },
  {
    id: 'highsun', index: 1, name: 'HIGH SUN', subtitle: 'Sunlit Summer', badgeBg: '#b85c24', badgeText: '#fff6e0',
    skyTop: '#569ec2', skyBot: '#fce5b3', hillFar: '#4c7d50', hillNear: '#34633c', lawnA: '#5a9440', lawnB: '#6aa44c',
    pathBrick: '#c96238', pathGrout: '#f0dec0', canalTop: '#227275', canalBot: '#15494d', ambientTint: 'rgba(255,210,120,0.08)',
    bonusLabel: 'Sunflower x1.75 · Tomato x1.65 · Basil x1.55', nextHint: 'Sow Lantern Squash by D4 for x1.85!',
    weatherSchedule: ['sun', 'gale', 'sun', 'rain', 'sun', 'gale', 'sun'],
    contract: { title: 'Midsummer Sun Fair', requirements: { tomato: 4, sunflower: 2, basil: 2 }, goldReward: 120, scoreReward: 360 },
  },
  {
    id: 'amberfall', index: 2, name: 'AMBERFALL', subtitle: 'Golden Harvest', badgeBg: '#a64726', badgeText: '#fff5e0',
    skyTop: '#c97b42', skyBot: '#fae0ae', hillFar: '#947438', hillNear: '#735728', lawnA: '#8e9643', lawnB: '#9da54f',
    pathBrick: '#b85a35', pathGrout: '#e6cfa8', canalTop: '#246669', canalBot: '#154145', ambientTint: 'rgba(235,150,68,0.09)',
    bonusLabel: 'Squash x1.85 · Aubergine x1.45 · Marigold x1.45', nextHint: 'Sow Frostbell Orchid by D5 for x1.95!',
    weatherSchedule: ['mild', 'sun', 'rain', 'gale', 'mild', 'frost', 'sun'],
    contract: { title: 'Amberfall Lantern Fair', requirements: { squash: 3, aubergine: 2, marigold: 2 }, goldReward: 160, scoreReward: 460 },
  },
  {
    id: 'frostwatch', index: 3, name: 'FROSTWATCH', subtitle: 'Crisp Winter Air', badgeBg: '#274f5c', badgeText: '#f2f7f5',
    skyTop: '#567c96', skyBot: '#dae8ed', hillFar: '#627f85', hillNear: '#476369', lawnA: '#6c9487', lawnB: '#7ba396',
    pathBrick: '#a66b51', pathGrout: '#e2e8e6', canalTop: '#245d6e', canalBot: '#163c4a', ambientTint: 'rgba(155,198,224,0.09)',
    bonusLabel: 'Orchid x1.95 · Leek x1.75 · Spinach x1.45', nextHint: 'Mulch tender beds & finish Day 28 strong!',
    weatherSchedule: ['frost', 'mild', 'rain', 'frost', 'mild', 'frost', 'sun'],
    contract: { title: 'Winter Glasshouse Ribbon', requirements: { orchid: 3, leek: 4, spinach: 3 }, goldReward: 210, scoreReward: 580 },
  },
];

export function getSeasonForDay(dayNumber) {
  const clamped = Math.max(1, Math.min(TOTAL_DAYS, dayNumber));
  const seasonIdx = Math.floor((clamped - 1) / DAYS_PER_SEASON);
  const dayInSeason = ((clamped - 1) % DAYS_PER_SEASON) + 1;
  return { season: SEASONS[seasonIdx], nextSeason: SEASONS[(seasonIdx + 1) % SEASONS.length], seasonIdx, dayInSeason };
}

export function getWeatherForDay(dayNumber) {
  const { season, dayInSeason } = getSeasonForDay(dayNumber);
  return getWeatherType(season.weatherSchedule[dayInSeason - 1] ?? 'sun');
}

export function getSeasonForecast(seasonIdx) {
  return buildSevenDayForecast(SEASONS[seasonIdx] ?? SEASONS[0], seasonIdx, DAYS_PER_SEASON);
}
