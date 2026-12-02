// Deterministic 28-day canal weather forecast model & botanical glyph renderer:
// Powers the 7-day forecast strip (rain soak, dry gale evaporation, hoarfrost alerts)
// and overnight soil moisture carry-over across all 4 Emberbrook seasons.

const INK = '#241710';

const RAW_WEATHER = [
  ['sun', 'Bright Sun', 'Sun', '-32% evap', 32, 0, 0, false, '#d99826'],
  ['mild', 'Canal Breeze', 'Mild', '-22% evap', 22, 0, 0, false, '#2e7d6c'],
  ['rain', 'Soft Rain', 'Rain', '+48% soak', 0, 48, 3, false, '#2b7c8a'],
  ['gale', 'Dry Gale', 'Gale', '-46% evap', 46, 0, 0, false, '#c2522d'],
  ['frost', 'Hoarfrost', 'Frost', 'Mulch!', 26, 0, 0, true, '#527c9e'],
];

export const WEATHER_TYPES = Object.fromEntries(
  RAW_WEATHER.map(([id, label, shortLabel, effectTag, evapBase, rainGain, cisternBonus, frostRisk, color]) => [
    id,
    { id, label, shortLabel, effectTag, evapBase, rainGain, cisternBonus, frostRisk, color },
  ]),
);

export function getWeatherType(weatherId) {
  return WEATHER_TYPES[weatherId] ?? WEATHER_TYPES.sun;
}

export function buildSevenDayForecast(season, seasonIdx, daysPerSeason = 7) {
  const schedule = season?.weatherSchedule ?? ['mild', 'sun', 'rain', 'sun', 'mild', 'gale', 'sun'];
  return schedule.map((wId, idx) => ({
    dayNumber: seasonIdx * daysPerSeason + idx + 1,
    dayInSeason: idx + 1,
    weather: getWeatherType(wId),
    isFairDay: idx + 1 === daysPerSeason,
  }));
}

export function describeWeatherImpact(w) {
  if (w.rainGain > 0) return `Free +${w.rainGain}% rain soak & +${w.cisternBonus} fountain refills!`;
  if (w.frostRisk) return 'Hoarfrost night — mulch tender crops or grow frost-hardy Leek, Spinach & Orchid.';
  return `Overnight evaporation -${w.evapBase}% (halved with Compost Mulch · Marigold shields wilt).`;
}

export function drawWeatherGlyph(ctx, weatherId, cx, cy, r = 6.5) {
  ctx.save();
  ctx.translate(cx, cy);
  if (weatherId === 'sun') {
    ctx.fillStyle = '#f2b830'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e09a20'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
      ctx.lineTo(Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16); ctx.stroke();
    }
  } else if (weatherId === 'rain') {
    ctx.fillStyle = '#89adb5'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(-2.6, -2, r * 0.48, 0, Math.PI * 2); ctx.arc(2.8, -2.6, r * 0.52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#3ba6bd'; ctx.lineWidth = 1.5;
    for (const rx of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(rx, 2); ctx.lineTo(rx - 1.4, 6.2); ctx.stroke(); }
  } else if (weatherId === 'gale') {
    ctx.strokeStyle = '#c85a32'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(-r, -2.8); ctx.quadraticCurveTo(0, -5.5, r, -1.8);
    ctx.moveTo(-r + 2, 2.2); ctx.quadraticCurveTo(2, 0, r, 3.8); ctx.stroke();
  } else if (weatherId === 'frost') {
    ctx.strokeStyle = '#7bb0cf'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * i) / 3;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * -r, Math.sin(a) * -r); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#f2bf49'; ctx.beginPath(); ctx.arc(-2.8, -2.6, r * 0.44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f0e4'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(0, 1.2, r * 0.5, 0, Math.PI * 2); ctx.arc(3.8, 1.2, r * 0.42, 0, Math.PI * 2); ctx.arc(-3.8, 2, r * 0.38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
