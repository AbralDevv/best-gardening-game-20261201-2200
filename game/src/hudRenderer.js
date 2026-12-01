// Tidy warm botanical parchment HUD for Emberbrook Allotments:
// Leaves the 16 raised beds as the hero while presenting the Season Calendar,
// Watering Can gauge, Seed Inventory, Harvest Basket, Bed Inspector, Day-End Ledger,
// Market/Almanac drawer, Title screen, and Year-End / Game-Over summary.

import {
  CROP_CATALOG,
  CROP_ORDER,
  STAGE_LABELS,
  getCropById,
  getCropMarketPrice,
  getSeasonMultiplier,
  isCropInSeason,
} from './crops.js';
import {
  SEASONS,
  TOTAL_DAYS,
  getSeasonForDay,
  getSeasonForecast,
  getWeatherForDay,
} from './seasons.js';
import { predictTomorrowMoisture } from './soil.js';
import {
  COMPOST_COST,
  FEAT_DEFS,
  computeFinalGrade,
  getHarvestBasketSummary,
} from './gardenState.js';
import { drawCropAtStage, drawCropIcon } from './plantRenderer.js';
import { drawCompostIcon, drawShearsIcon, drawWateringCan } from './gardenerRenderer.js';
import { CISTERN_RECT, getBedRect } from './sceneRenderer.js';

const INK = '#2b1b14';
const PARCHMENT = '#faf3e3';
const PARCHMENT_DEEP = '#efe3c6';
const ACCENT_TERRA = '#b94e2c';
const ACCENT_TEAL = '#236e7a';
const ACCENT_GOLD = '#c98816';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const SERIF = 'Georgia, "Palatino Linotype", serif';

export const HUD_RECTS = {
  endDayBtn: { x: 742, y: 10, w: 150, h: 36 },
  muteBtn: { x: 702, y: 10, w: 34, h: 36 },
  shopBtn: { x: 922, y: 544, w: 326, h: 32 },
  sellBtn: { x: 1142, y: 630, w: 110, h: 62 },
  tools: {
    water: { x: 24, y: 618, w: 80, h: 86 },
    harvest: { x: 110, y: 618, w: 74, h: 86 },
    compost: { x: 190, y: 618, w: 74, h: 86 },
  },
  seedSlotStart: { x: 288, y: 618, w: 91, h: 86, gap: 6 },
  titleStartBtn: { x: 486, y: 472, w: 308, h: 52 },
  dayEndNextBtn: { x: 274, y: 492, w: 344, h: 46 },
  gameOverRestartBtn: { x: 478, y: 560, w: 324, h: 48 },
  shopCloseBtn: { x: 954, y: 98, w: 86, h: 30 },
};

function drawCard(ctx, x, y, w, h, fill = PARCHMENT, radius = 9, borderWidth = 2) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 27, 20, 0.16)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 3, w, h, radius);
  ctx.fill();

  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = borderWidth;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawButton(ctx, rect, label, bg, fg = '#fffaf0', fontSize = 13) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 27, 20, 0.2)';
  ctx.beginPath();
  ctx.roundRect(rect.x + 1, rect.y + 2, rect.w, rect.h, 7);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = `bold ${fontSize}px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
  ctx.restore();
}

function drawWeatherGlyph(ctx, weatherId, cx, cy, r = 7) {
  ctx.save();
  ctx.translate(cx, cy);
  if (weatherId === 'sun') {
    ctx.fillStyle = '#eb9f26';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#d98a1e';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.8), Math.sin(a) * (r * 0.8));
      ctx.lineTo(Math.cos(a) * (r * 1.18), Math.sin(a) * (r * 1.18));
      ctx.stroke();
    }
  } else if (weatherId === 'rain') {
    ctx.fillStyle = '#7b9aa8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(-3, -2, r * 0.5, 0, Math.PI * 2);
    ctx.arc(3, -3, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#2587ad';
    ctx.lineWidth = 1.6;
    for (const rx of [-3, 0, 3]) {
      ctx.beginPath();
      ctx.moveTo(rx, 2);
      ctx.lineTo(rx - 1.5, 7);
      ctx.stroke();
    }
  } else if (weatherId === 'gale') {
    ctx.strokeStyle = '#b55733';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r, -3);
    ctx.quadraticCurveTo(0, -6, r, -2);
    ctx.moveTo(-r + 2, 2);
    ctx.quadraticCurveTo(2, 0, r, 4);
    ctx.stroke();
  } else if (weatherId === 'frost') {
    ctx.strokeStyle = '#4874b8';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * i) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -r, Math.sin(a) * -r);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
  } else {
    // Mild cloud + warm peek
    ctx.fillStyle = '#f2be49';
    ctx.beginPath();
    ctx.arc(-3, -3, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8efe9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 1, r * 0.52, 0, Math.PI * 2);
    ctx.arc(4, 1, r * 0.44, 0, Math.PI * 2);
    ctx.arc(-4, 2, r * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function renderGardenHud(ctx, state) {
  drawTopHeader(ctx, state);
  drawSeasonCalendarCard(ctx, state);
  drawBedInspectorCard(ctx, state);
  drawFairAndFeatsCard(ctx, state);
  drawBottomInventoryDock(ctx, state);
  drawToastBanner(ctx, state);

  if (state.mode === 'title') {
    drawTitleOverlay(ctx, state);
  } else if (state.mode === 'dayend') {
    drawDayEndOverlay(ctx, state);
  } else if (state.mode === 'shop') {
    drawShopAlmanacOverlay(ctx, state);
  } else if (state.mode === 'gameover') {
    drawGameOverOverlay(ctx, state);
  }
}

function drawTopHeader(ctx, state) {
  const weather = getWeatherForDay(state.day);
  // Warm parchment top bar spanning left-to-calendar edge
  ctx.save();
  ctx.fillStyle = PARCHMENT;
  ctx.fillRect(0, 0, 1280, 54);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 54);
  ctx.lineTo(1280, 54);
  ctx.stroke();

  // Brand crest left
  ctx.fillStyle = INK;
  ctx.font = `bold 15.5px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('EMBERBROOK ALLOTMENTS', 14, 20);
  ctx.fillStyle = '#6b4c38';
  ctx.font = `bold 9.8px ${SANS}`;
  ctx.fillText('PLOT NO. 7  ·  6 HEIRLOOM CROPS  ·  4 SEASONS', 14, 39);

  // Gold, Score, Feats compact pill cluster
  const pills = [
    { x: 268, w: 70, label: `${state.gold}g`, sub: 'GOLD', col: '#9e6208', bg: '#fff3cf' },
    { x: 344, w: 76, label: `${state.score}`, sub: 'SCORE', col: '#2f5d32', bg: '#e8f4e2' },
    { x: 426, w: 64, label: `${state.feats.size}/10`, sub: 'FEATS', col: '#693d7a', bg: '#f3e8fa' },
  ];
  for (const p of pills) {
    drawCard(ctx, p.x, 9, p.w, 36, p.bg, 7, 1.6);
    ctx.fillStyle = '#6c5848';
    ctx.font = `bold 8.5px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(p.sub, p.x + p.w / 2, 18);
    ctx.fillStyle = p.col;
    ctx.font = `bold 14px ${SANS}`;
    ctx.fillText(p.label, p.x + p.w / 2, 34);
  }

  // Watering Can Cistern Gauge pill
  drawCard(ctx, 496, 9, 134, 36, '#e7f6fa', 7, 1.6);
  drawWateringCan(ctx, 513, 28, 0.5, 0.1, false, 0);
  ctx.fillStyle = '#155569';
  ctx.font = `bold 10.5px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(`CAN ${state.waterLeft}/${state.waterMax}`, 536, 20);
  for (let i = 0; i < Math.min(10, state.waterMax); i++) {
    const px = 539 + i * 8.6;
    ctx.fillStyle = i < state.waterLeft ? '#29a9c7' : '#c6dce0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(px, 34, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Tidy Weather Badge pill inside header (never clipped!)
  drawCard(ctx, 636, 9, 60, 36, '#fbf2d8', 7, 1.6);
  drawWeatherGlyph(ctx, weather.id, 666, 22, 6.5);
  ctx.fillStyle = '#5c432e';
  ctx.font = `bold 8.5px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(weather.shortLabel.toUpperCase(), 666, 38);

  // Mute sound toggle button
  drawButton(ctx, HUD_RECTS.muteBtn, state.soundMuted ? 'M' : '♪', PARCHMENT_DEEP, INK, 14);

  // End Day CTA button
  drawButton(ctx, HUD_RECTS.endDayBtn, 'END DAY ▶ [SPC]', ACCENT_TERRA, '#fff8ed', 12);
  ctx.restore();
}

function drawSeasonCalendarCard(ctx, state) {
  const x = 906;
  const y = 8;
  const w = 358;
  const h = 192;
  const { season, nextSeason, seasonIdx, dayInSeason } = getSeasonForDay(state.day);
  const forecast = getSeasonForecast(seasonIdx);

  drawCard(ctx, x, y, w, h, PARCHMENT, 10, 2.2);

  // Header ribbon
  ctx.save();
  ctx.fillStyle = season.badgeBg;
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, w - 4, 28, [8, 8, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.lineTo(x + w, y + 30);
  ctx.stroke();

  ctx.fillStyle = season.badgeText;
  ctx.font = `bold 12px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEASON CALENDAR', x + 12, y + 16);
  ctx.textAlign = 'right';
  ctx.fillText(`DAY ${state.day}/${TOTAL_DAYS}  ·  ${season.name} D${dayInSeason}`, x + w - 12, y + 16);

  // 4-Season cycle pill tabs
  const tabW = 81;
  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i];
    const tx = x + 10 + i * (tabW + 5);
    const ty = y + 37;
    const active = i === seasonIdx;
    ctx.fillStyle = active ? s.badgeBg : PARCHMENT_DEEP;
    ctx.strokeStyle = INK;
    ctx.lineWidth = active ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tabW, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? '#fffdf5' : '#655040';
    ctx.font = `bold 9.5px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(s.name, tx + tabW / 2, ty + 10.5);
  }

  // 7-day calendar cells with weather icons + Day 7 Fair rosette
  const cellW = 45;
  const cellH = 62;
  const startX = x + 10;
  const startY = y + 64;
  for (let i = 0; i < forecast.length; i++) {
    const f = forecast[i];
    const cx = startX + i * (cellW + 4);
    const isToday = f.dayInSeason === dayInSeason;
    const isPast = f.dayInSeason < dayInSeason;

    ctx.fillStyle = isToday ? '#fff1cc' : isPast ? '#e7dcc2' : '#fdf9ef';
    ctx.strokeStyle = isToday ? '#c93822' : INK;
    ctx.lineWidth = isToday ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.roundRect(cx, startY, cellW, cellH, 6);
    ctx.fill();
    ctx.stroke();

    // Day label
    ctx.fillStyle = isToday ? '#b52814' : INK;
    ctx.font = `bold 11px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(`D${f.dayInSeason}`, cx + cellW / 2, startY + 13);

    // Weather icon
    drawWeatherGlyph(ctx, f.weather.id, cx + cellW / 2, startY + 32, 7.2);

    // Weather / Fair label
    ctx.fillStyle = f.isFairDay ? '#9e5d06' : isPast ? '#7d6b5a' : '#4a3a2c';
    ctx.font = `bold 8.5px ${SANS}`;
    ctx.fillText(f.isFairDay ? '★ FAIR' : isPast ? 'DONE' : f.weather.shortLabel, cx + cellW / 2, startY + 51);
  }

  // Strategic Plant-Now vs Season-Reward callout strip!
  ctx.fillStyle = '#efe2c3';
  ctx.strokeStyle = '#c8b288';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 133, w - 20, 50, 6);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#265c2b';
  ctx.font = `bold 10.8px ${SANS}`;
  ctx.fillText(`★ ${season.name} BONUS: ${season.bonusLabel}`, x + 18, y + 148);
  ctx.fillStyle = '#8b4319';
  ctx.font = `bold 10.3px ${SANS}`;
  ctx.fillText(`→ NEXT (${nextSeason.name}): ${season.nextHint}`, x + 18, y + 169);
  ctx.restore();
}

function drawBedInspectorCard(ctx, state) {
  const x = 906;
  const y = 208;
  const w = 358;
  const h = 178;
  drawCard(ctx, x, y, w, h, PARCHMENT, 10, 2);

  const idx = state.hoveredBed >= 0 ? state.hoveredBed : state.selectedBed;
  const bed = state.beds[idx] ?? state.beds[0];
  const crop = bed.cropId ? getCropById(bed.cropId) : null;
  const { season } = getSeasonForDay(state.day);
  const nextWeather = getWeatherForDay(Math.min(TOTAL_DAYS, state.day + 1));
  const tomorrowMoist = predictTomorrowMoisture(bed, nextWeather);

  ctx.save();
  // Header
  ctx.fillStyle = '#5a3d2b';
  ctx.font = `bold 11px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(`BED #${bed.id + 1} INSPECTOR  ·  SOIL CARRY-OVER`, x + 12, y + 19);
  if (bed.mulched) {
    ctx.fillStyle = '#99640b';
    ctx.textAlign = 'right';
    ctx.fillText('MULCHED (½ EVAP)', x + w - 12, y + 19);
  }

  // Botanical preview medallion on left
  ctx.fillStyle = '#e5d4b0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 32, 74, 84, 8);
  ctx.fill();
  ctx.stroke();

  if (crop) {
    drawCropAtStage(ctx, crop.id, bed.stage, x + 49, y + 84, 1.15, bed.wilted, state.time, bed.id);
  } else {
    ctx.fillStyle = '#735742';
    ctx.font = `bold 10px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('OPEN', x + 49, y + 68);
    ctx.fillText('SOIL', x + 49, y + 82);
  }

  // Crop name & stage bar
  const infoX = x + 98;
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `bold 14px ${SERIF}`;
  ctx.fillText(crop ? crop.name : 'Resting Loam Bed', infoX, y + 44);

  if (crop) {
    const statusText = bed.wilted
      ? 'WILTED — Prune with Shears [H] for Compost'
      : bed.stage === 4
        ? `RIPE! Harvest [H] · Worth ${getCropMarketPrice(crop.id, season.id, bed.tilth >= 75)}g${bed.tilth >= 75 ? ' ★' : ''}`
        : `Stage ${bed.stage}/4 (${STAGE_LABELS[bed.stage]}) · ${Math.max(1, crop.daysToMature - bed.daysGrown)}d left`;
    ctx.fillStyle = bed.wilted ? '#9e3422' : bed.stage === 4 ? '#9e6208' : '#3d5e3a';
    ctx.font = `bold 10.8px ${SANS}`;
    ctx.fillText(statusText, infoX, y + 63);
  } else {
    ctx.fillStyle = '#4e6b46';
    ctx.font = `bold 10.8px ${SANS}`;
    ctx.fillText('Resting overnight restores +8% Soil Tilth', infoX, y + 63);
  }

  // Moisture Carry-Over bar
  drawMeterBar(
    ctx,
    infoX,
    y + 78,
    246,
    13,
    bed.moisture / 100,
    bed.moisture < 28 ? '#d65336' : '#2ea6c4',
    `MOISTURE ${bed.moisture}%  ->  ~${tomorrowMoist}% tomorrow`,
  );

  // Soil Tilth Carry-Over bar
  const tilthLabel = bed.tilth >= 75 ? 'RICH (+25% PRIZE)' : bed.tilth >= 40 ? 'BALANCED' : 'TIRED';
  drawMeterBar(
    ctx,
    infoX,
    y + 104,
    246,
    13,
    bed.tilth / 100,
    bed.tilth >= 75 ? '#d99a1e' : bed.tilth >= 40 ? '#5c9e4e' : '#b55635',
    `SOIL TILTH ${bed.tilth}%  ·  ${tilthLabel}`,
  );

  // Action hint footer bar
  ctx.fillStyle = PARCHMENT_DEEP;
  ctx.strokeStyle = '#c9b48d';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 132, w - 24, 34, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3a271c';
  ctx.font = `bold 10.5px ${SANS}`;
  const actionMsg =
    state.activeTool === 'water'
      ? 'ACTIVE: Copper Watering Can [W] — Click / [E] to pour +54%'
      : state.activeTool === 'harvest'
        ? 'ACTIVE: Brass Shears [H] — Click / [E] to harvest ripe or prune'
        : state.activeTool === 'compost'
          ? 'ACTIVE: Compost [C] — Click / [E] for +34% tilth & ½ evap'
          : `ACTIVE: Sow ${getCropById(state.selectedSeedId)?.shortName ?? ''} [${getCropById(state.selectedSeedId)?.key ?? '1'}] — Click open bed`;
  ctx.fillText(actionMsg, x + 20, y + 152);
  ctx.restore();
}

function drawMeterBar(ctx, x, y, w, h, ratio, color, label) {
  ctx.save();
  ctx.fillStyle = '#3d2a1e';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  const fw = Math.max(4, Math.round((w - 2) * Math.max(0, Math.min(1, ratio))));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 1, fw, h - 2, 3);
  ctx.fill();
  ctx.fillStyle = '#fffdf7';
  ctx.font = `bold 9.5px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 7, y + h / 2 + 0.5);
  ctx.restore();
}

function drawFairAndFeatsCard(ctx, state) {
  const x = 906;
  const y = 394;
  const w = 358;
  const h = 192;
  drawCard(ctx, x, y, w, h, PARCHMENT, 10, 2);

  const { season } = getSeasonForDay(state.day);
  const won = state.fairCompletedSeasons.includes(season.id);
  const reqEntries = Object.entries(season.contract.requirements);

  ctx.save();
  ctx.fillStyle = '#7c4514';
  ctx.font = `bold 11.5px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(`DAY-7 FAIR: ${season.contract.title.toUpperCase()}`, x + 12, y + 20);

  ctx.textAlign = 'right';
  ctx.fillStyle = won ? '#266b2d' : '#9c5d0b';
  ctx.font = `bold 11px ${SANS}`;
  ctx.fillText(won ? '★ RIBBON WON!' : `+${season.contract.goldReward}g · +${season.contract.scoreReward} pts`, x + w - 12, y + 20);

  // Contract requirements with mini icons & progress
  let ry = y + 40;
  for (const [cropId, needed] of reqEntries) {
    const crop = getCropById(cropId);
    const have = won ? needed : (state.fairDelivered[cropId] ?? 0);
    ctx.fillStyle = PARCHMENT_DEEP;
    ctx.strokeStyle = '#c8b288';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x + 12, ry, w - 24, 30, 6);
    ctx.fill();
    ctx.stroke();

    drawCropIcon(ctx, cropId, x + 32, ry + 15, 0.52);
    ctx.fillStyle = INK;
    ctx.font = `bold 11.5px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(crop ? crop.name : cropId, x + 52, ry + 18);

    // Progress bar on right
    drawMeterBar(ctx, x + 214, ry + 8, 124, 14, have / needed, have >= needed ? '#408c46' : '#c98816', `${have} / ${needed} harvested`);
    ry += 36;
  }

  // Latest Feat showcase ribbon
  ctx.fillStyle = '#f3e8fa';
  ctx.strokeStyle = '#8e62a8';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 114, w - 24, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4e2766';
  ctx.font = `bold 10.5px ${SANS}`;
  ctx.textAlign = 'left';
  const featText = state.latestFeat
    ? `★ FEAT (${state.feats.size}/10): ${state.latestFeat.name}`
    : `★ BOTANICAL FEATS: ${state.feats.size}/10 — Water, Grow & Harvest!`;
  ctx.fillText(featText, x + 20, y + 129);

  // Almanac & Seed Shop Button
  drawButton(ctx, HUD_RECTS.shopBtn, 'SEED MARKET & ALMANAC FEATS  [B]', ACCENT_TEAL, '#f4fcfd', 11.5);
  ctx.restore();
}

function drawBottomInventoryDock(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  const basket = getHarvestBasketSummary(state);

  ctx.save();
  // Dock backdrop strip
  ctx.fillStyle = '#e5d4b5';
  ctx.fillRect(0, 596, 1280, 124);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 596);
  ctx.lineTo(1280, 596);
  ctx.stroke();

  // Section labels along top lip
  ctx.fillStyle = '#4b3324';
  ctx.font = `bold 10px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('TOOLS IN HAND', 24, 610);
  ctx.fillText('SEED INVENTORY  [KEYS 1-6 · CLICK TO SELECT / BUY]', 288, 610);
  ctx.fillText(`HARVEST BASKET  (${basket.totalItems} ITEMS)`, 884, 610);

  // 1. TOOLS PANEL
  drawToolCard(ctx, HUD_RECTS.tools.water, 'Water Can', '[W]', `${state.waterLeft}/${state.waterMax}`, state.activeTool === 'water', (c, cx, cy) => {
    drawWateringCan(c, cx - 2, cy + 4, 0.85, 0.16, false, 0);
  });
  drawToolCard(ctx, HUD_RECTS.tools.harvest, 'Shears', '[H]', 'Pick', state.activeTool === 'harvest', (c, cx, cy) => {
    drawShearsIcon(c, cx, cy + 2, 0.9);
  });
  drawToolCard(ctx, HUD_RECTS.tools.compost, 'Compost', '[C]', `x${state.compostCount}`, state.activeTool === 'compost', (c, cx, cy) => {
    drawCompostIcon(c, cx, cy + 3, 0.92);
  });

  // 2. SEED INVENTORY PACKETS (6 heirloom crops)
  const slot = HUD_RECTS.seedSlotStart;
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const cropId = CROP_ORDER[i];
    const crop = CROP_CATALOG[cropId];
    const sx = slot.x + i * (slot.w + slot.gap);
    const sy = slot.y;
    const active = state.activeTool === 'seed' && state.selectedSeedId === cropId;
    const count = state.seeds[cropId] ?? 0;
    const mult = getSeasonMultiplier(cropId, season.id);
    const inSeason = mult > 1.05;

    drawCard(ctx, sx, sy, slot.w, slot.h, active ? '#fff2c9' : PARCHMENT, 8, active ? 2.6 : 1.6);
    if (active) {
      ctx.strokeStyle = ACCENT_TERRA;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(sx - 1.5, sy - 1.5, slot.w + 3, slot.h + 3, 9);
      ctx.stroke();
    }

    // Key badge top-left
    ctx.fillStyle = INK;
    ctx.font = `bold 9.5px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(`[${crop.key}]`, sx + 5, sy + 13);

    // Season multiplier ribbon top-right
    if (inSeason) {
      ctx.fillStyle = '#c97e12';
      ctx.beginPath();
      ctx.roundRect(sx + slot.w - 39, sy + 3, 36, 14, 4);
      ctx.fill();
      ctx.fillStyle = '#fffdf2';
      ctx.font = `bold 8.5px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(`★x${mult.toFixed(1)}`, sx + slot.w - 21, sy + 12);
    } else {
      ctx.fillStyle = '#75604d';
      ctx.font = `bold 9px ${SANS}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${crop.daysToMature}d${crop.regrowDays ? '↻' : ''}`, sx + slot.w - 5, sy + 13);
    }

    // Botanical crop miniature
    drawCropIcon(ctx, cropId, sx + slot.w / 2, sy + 40, 0.72);

    // Crop short name
    ctx.fillStyle = INK;
    ctx.font = `bold 10.5px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(crop.shortName, sx + slot.w / 2, sy + 64);

    // Count & Cost footer
    ctx.fillStyle = count > 0 ? '#275c2c' : '#9c3621';
    ctx.font = `bold 10px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(`x${count}`, sx + 6, sy + 78);
    ctx.fillStyle = '#7a5420';
    ctx.textAlign = 'right';
    ctx.fillText(`${crop.daysToMature}d·${crop.seedCost}g`, sx + slot.w - 6, sy + 78);
  }

  // 3. HARVEST BASKET PANEL
  drawCard(ctx, 882, 618, 378, 86, PARCHMENT, 8, 1.8);

  if (basket.items.length === 0) {
    ctx.fillStyle = '#786350';
    ctx.font = `italic 11.5px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText('Pick ripe crops with Shears [H]', 1012, 656);
    ctx.fillText('to fill your harvest basket.', 1012, 673);
  } else {
    const countShown = Math.min(6, basket.items.length);
    const availW = 244;
    const gap = countShown <= 4 ? 4 : 3;
    const itemW = countShown <= 4 ? 58 : Math.floor((availW - gap * (countShown - 1)) / countShown);
    const iconScale = countShown <= 4 ? 0.62 : countShown === 5 ? 0.54 : 0.46;
    for (let i = 0; i < countShown; i++) {
      const it = basket.items[i];
      const ix = 890 + i * (itemW + gap);
      const iy = 627;
      ctx.fillStyle = it.inSeason ? '#fff5d4' : '#f4ead3';
      ctx.strokeStyle = it.inSeason ? '#c98816' : '#b8a382';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(ix, iy, itemW, 68, 6);
      ctx.fill();
      ctx.stroke();

      drawCropIcon(ctx, it.cropId, ix + itemW / 2, iy + 26, iconScale);
      ctx.fillStyle = INK;
      ctx.font = `bold ${countShown <= 4 ? 11 : 10}px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(`x${it.count}${it.prize > 0 ? '★' : ''}`, ix + itemW / 2, iy + 49);
      ctx.fillStyle = it.inSeason ? '#9c5a06' : '#574636';
      ctx.font = `bold ${countShown <= 4 ? 9.5 : 8.8}px ${SANS}`;
      ctx.fillText(`${it.value}g`, ix + itemW / 2, iy + 61);
    }
  }

  // Tactile stacked SELL ALL button cleanly nested inside Harvest Basket right side
  const sb = HUD_RECTS.sellBtn;
  drawCard(ctx, sb.x, sb.y, sb.w, sb.h, basket.totalItems > 0 ? '#2f7a3b' : '#948673', 7, 1.9);
  ctx.fillStyle = '#fffdf6';
  ctx.font = `bold 11px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('SELL ALL [S]', sb.x + sb.w / 2, sb.y + 22);
  ctx.font = `bold 15px ${SANS}`;
  ctx.fillStyle = basket.totalItems > 0 ? '#ffe999' : '#e6ddd0';
  ctx.fillText(`+${basket.totalValue}g`, sb.x + sb.w / 2, sb.y + 44);
  ctx.restore();
}

function drawToolCard(ctx, rect, title, keyLabel, subLabel, active, iconFn) {
  drawCard(ctx, rect.x, rect.y, rect.w, rect.h, active ? '#fff1c9' : PARCHMENT, 8, active ? 2.6 : 1.6);
  ctx.save();
  if (active) {
    ctx.strokeStyle = ACCENT_TERRA;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(rect.x - 1.5, rect.y - 1.5, rect.w + 3, rect.h + 3, 9);
    ctx.stroke();
  }
  ctx.fillStyle = INK;
  ctx.font = `bold 9.5px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(keyLabel, rect.x + 5, rect.y + 13);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1b677d';
  ctx.fillText(subLabel, rect.x + rect.w - 5, rect.y + 13);

  iconFn(ctx, rect.x + rect.w / 2, rect.y + 42);

  ctx.fillStyle = INK;
  ctx.font = `bold 10.5px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(title, rect.x + rect.w / 2, rect.y + 74);
  ctx.restore();
}

function drawToastBanner(ctx, state) {
  if (!state.toast || state.toast.timer <= 0 || state.mode !== 'playing') return;
  ctx.save();
  const text = state.toast.text;
  ctx.font = `bold 12px ${SANS}`;
  const w = Math.min(640, ctx.measureText(text).width + 32);
  const x = 468 - w / 2;
  const y = 62;
  drawCard(ctx, x, y, w, 28, '#2b1b14', 14, 1.5);
  ctx.fillStyle = '#fdf3dc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 14.5);
  ctx.restore();
}

function drawTitleOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(32, 20, 14, 0.56)';
  ctx.fillRect(0, 0, 1280, 720);

  drawCard(ctx, 290, 130, 700, 444, PARCHMENT, 14, 3);
  ctx.strokeStyle = '#c8a870';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(302, 142, 676, 420, 10);
  ctx.stroke();

  ctx.fillStyle = ACCENT_TEAL;
  ctx.font = `bold 13px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('CANAL-SIDE HERITAGE ALLOTMENT  ·  PLOT NO. 7', 640, 174);

  ctx.fillStyle = INK;
  ctx.font = `bold 38px ${SERIF}`;
  ctx.fillText('EMBERBROOK ALLOTMENTS', 640, 218);

  ctx.fillStyle = '#5e4330';
  ctx.font = `italic 15px ${SERIF}`;
  ctx.fillText('Sow six heirloom crops across four canal seasons. Manage soil moisture & tilth carry-over.', 640, 250);

  // Botanical specimen showcase strip
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const cid = CROP_ORDER[i];
    const cx = 374 + i * 106;
    drawCard(ctx, cx - 44, 274, 88, 92, '#f5e9ce', 8, 1.5);
    drawCropIcon(ctx, cid, cx, 314, 0.85);
    ctx.fillStyle = INK;
    ctx.font = `bold 10.5px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(CROP_CATALOG[cid].shortName, cx, 348);
    ctx.fillStyle = '#75532f';
    ctx.font = `bold 9.5px ${SANS}`;
    ctx.fillText(`${CROP_CATALOG[cid].daysToMature}d grow`, cx, 360);
  }

  // Concise rules / depth summary
  ctx.fillStyle = '#3a271b';
  ctx.font = `bold 12.5px ${SANS}`;
  ctx.fillText('16 Raised Beds  ·  Limited Cistern Water  ·  Moisture & Tilth Carry Between Days  ·  10 Feats', 640, 396);
  ctx.fillStyle = '#634937';
  ctx.font = `12px ${SANS}`;
  ctx.fillText('Controls: Mouse Click or WASD/Arrows + [E]  |  [1-6] Seeds  ·  [W] Water Can  ·  [H] Shears  ·  [C] Compost  ·  [Space] End Day', 640, 424);
  ctx.fillText('Strategy: Plant quick Radishes now or sow slow Lantern Squash early to cash in next season’s x1.8 Fair bonus!', 640, 446);

  drawButton(ctx, HUD_RECTS.titleStartBtn, 'OPEN PLOT GATE  ·  [ENTER]', ACCENT_TERRA, '#fff9ee', 16);
  ctx.restore();
}

function drawDayEndOverlay(ctx, state) {
  const s = state.lastDaySummary;
  if (!s) return;

  ctx.save();
  ctx.fillStyle = 'rgba(26, 18, 16, 0.42)';
  ctx.fillRect(0, 54, 906, 542);

  // Clean almanac ledger card centered over the terrace beds (never overlaps right-hand Season Calendar!)
  const x = 158;
  const y = 148;
  const w = 576;
  const h = 412;
  drawCard(ctx, x, y, w, h, PARCHMENT, 12, 2.8);

  // Header band
  ctx.fillStyle = '#35241b';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, w - 4, 46, [10, 10, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#f8e6bd';
  ctx.font = `bold 19px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(`DAWN LEDGER  ·  DAY ${s.completedDay} COMPLETE`, x + 20, y + 31);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9be0ef';
  ctx.font = `bold 13px ${SANS}`;
  ctx.fillText(`NOW: ${s.seasonName} DAY ${s.dayInSeason}`, x + w - 20, y + 30);

  if (s.seasonChanged) {
    drawCard(ctx, x + 20, y + 60, w - 40, 34, '#fff0c2', 7, 1.5);
    ctx.fillStyle = '#8f470c';
    ctx.font = `bold 13px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(`★ NEW SEASON BEGINS: ${s.seasonName}! Market multipliers & Day-7 Fair updated.`, x + w / 2, y + 81);
  }

  const gridY = s.seasonChanged ? y + 108 : y + 68;
  const stats = [
    { label: 'CROPS GREW OVERNIGHT', val: `+${s.grewCount} beds`, col: '#2b6e32', bg: '#e8f5e3' },
    { label: 'NEWLY RIPE TO PICK', val: `${s.becameRipe} ready`, col: '#9e5d06', bg: '#fff3cf' },
    { label: 'SOIL MOISTURE CARRIED', val: `${s.avgMoisture}% avg`, col: '#1a6880', bg: '#e6f6fa' },
    { label: 'SOIL TILTH CARRIED', val: `${s.avgTilth}% avg`, col: '#6e4b16', bg: '#f5ebd1' },
    { label: 'DEEP-SOAK NO-WATER GROWTH', val: `${s.deepCarryCount} beds`, col: '#205f75', bg: '#e9f4f7' },
    { label: 'WILTS / FROST SAVED', val: `${s.wiltedCount} wilted · ${s.frostSaved} saved`, col: s.wiltedCount > 0 ? '#a62e1e' : '#336938', bg: '#f5eae2' },
  ];

  for (let i = 0; i < stats.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bx = x + 20 + col * 274;
    const by = gridY + row * 68;
    const st = stats[i];
    drawCard(ctx, bx, by, 262, 56, st.bg, 8, 1.5);
    ctx.fillStyle = '#635041';
    ctx.font = `bold 9.5px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(st.label, bx + 12, by + 18);
    ctx.fillStyle = st.col;
    ctx.font = `bold 17px ${SANS}`;
    ctx.fillText(st.val, bx + 12, by + 40);
  }

  // Morning weather forecast bar
  const wy = gridY + 212;
  drawCard(ctx, x + 20, wy, w - 40, 44, '#efe2c6', 8, 1.4);
  drawWeatherGlyph(ctx, s.weather.id, x + 46, wy + 22, 9);
  ctx.fillStyle = INK;
  ctx.font = `bold 12.5px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(`TODAY’S WEATHER: ${s.weather.label}`, x + 70, wy + 18);
  ctx.fillStyle = '#5c4636';
  ctx.font = `11px ${SANS}`;
  const wDesc =
    s.weather.rainGain > 0
      ? `Free +${s.weather.rainGain}% rain soak & +${s.weather.cisternBonus} extra cistern water!`
      : s.weather.frostRisk
        ? 'Hoarfrost night ahead — mulch tender crops or plant Frost-Hardy Leeks & Orchids!'
        : `Overnight evaporation -${s.weather.evapBase}% (halved on mulched beds).`;
  ctx.fillText(wDesc, x + 70, wy + 34);

  drawButton(ctx, HUD_RECTS.dayEndNextBtn, 'STEP INTO MORNING GARDEN  ·  [SPACE]', ACCENT_TERRA, '#fffaf0', 13.5);
  ctx.restore();
}

function drawShopAlmanacOverlay(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  ctx.save();
  ctx.fillStyle = 'rgba(28, 19, 14, 0.56)';
  ctx.fillRect(0, 0, 1280, 720);

  drawCard(ctx, 224, 82, 832, 548, PARCHMENT, 14, 2.8);
  ctx.fillStyle = INK;
  ctx.font = `bold 22px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('EMBERBROOK SEED MARKET & BOTANICAL ALMANAC', 248, 117);
  ctx.fillStyle = '#8f5807';
  ctx.font = `bold 14px ${SANS}`;
  ctx.fillText(`GOLD: ${state.gold}g  ·  COMPOST: ${state.compostCount}  ·  FEATS: ${state.feats.size}/10`, 248, 140);
  drawButton(ctx, HUD_RECTS.shopCloseBtn, 'CLOSE [B]', ACCENT_TERRA, '#fff9ef', 12);

  // Left column: 6 Seeds + Compost purchase rows
  ctx.fillStyle = '#4f3827';
  ctx.font = `bold 11.5px ${SANS}`;
  ctx.fillText('HEIRLOOM SEED EXCHANGE (CLICK TO BUY)', 248, 168);

  for (let i = 0; i < CROP_ORDER.length; i++) {
    const cid = CROP_ORDER[i];
    const c = CROP_CATALOG[cid];
    const ry = 178 + i * 56;
    const inS = isCropInSeason(cid, season.id);
    drawCard(ctx, 246, ry, 444, 50, inS ? '#fff4d4' : '#f5ebd4', 8, 1.4);
    drawCropIcon(ctx, cid, 272, ry + 26, 0.65);

    ctx.fillStyle = INK;
    ctx.font = `bold 12.5px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(`${c.name} (${c.daysToMature}d${c.regrowDays ? ' regrow' : ''})`, 300, ry + 18);
    ctx.fillStyle = '#5c4635';
    ctx.font = `10.5px ${SANS}`;
    ctx.fillText(c.note, 300, ry + 36);

    const buy1 = { x: 562, y: ry + 9, w: 60, h: 32 };
    const buy3 = { x: 626, y: ry + 9, w: 58, h: 32 };
    drawButton(ctx, buy1, `+1 (${c.seedCost}g)`, state.gold >= c.seedCost ? '#35783d' : '#968773', '#fffdf5', 10);
    drawButton(ctx, buy3, `+3 (${c.seedCost * 3}g)`, state.gold >= c.seedCost * 3 ? '#246875' : '#968773', '#fffdf5', 10);
  }

  // Compost row
  const cy = 520;
  drawCard(ctx, 246, cy, 444, 54, '#efe4c8', 8, 1.5);
  drawCompostIcon(ctx, 272, cy + 28, 0.8);
  ctx.fillStyle = INK;
  ctx.font = `bold 12.5px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('Compost & Straw Mulch', 300, cy + 20);
  ctx.fillStyle = '#5c4635';
  ctx.font = `10.5px ${SANS}`;
  ctx.fillText('+34% Soil Tilth, halves overnight evaporation & blocks frost.', 300, cy + 38);
  drawButton(ctx, { x: 562, y: cy + 11, w: 122, h: 32 }, `BUY +1 (${COMPOST_COST}g)`, state.gold >= COMPOST_COST ? '#8c5e18' : '#968773', '#fffdf5', 11);

  // Right column: 10 Botanical Feats Checklist
  ctx.fillStyle = '#4f3827';
  ctx.font = `bold 11.5px ${SANS}`;
  ctx.fillText('10 BOTANICAL FEATS (+120 PTS EACH)', 708, 168);

  for (let i = 0; i < FEAT_DEFS.length; i++) {
    const f = FEAT_DEFS[i];
    const unlocked = state.feats.has(f.id);
    const fy = 178 + i * 40;
    drawCard(ctx, 706, fy, 330, 35, unlocked ? '#e8f5e1' : '#f3ead5', 6, 1.2);
    ctx.fillStyle = unlocked ? '#24662a' : '#85705c';
    ctx.font = `bold 11px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(`${unlocked ? '★' : '○'} ${f.name}`, 716, fy + 14);
    ctx.fillStyle = '#614d3d';
    ctx.font = `9.5px ${SANS}`;
    ctx.fillText(f.desc, 728, fy + 27);
  }
  ctx.restore();
}

function drawGameOverOverlay(ctx, state) {
  const result = computeFinalGrade(state);
  ctx.save();
  ctx.fillStyle = 'rgba(24, 18, 16, 0.56)';
  ctx.fillRect(0, 0, 1280, 720);

  const x = 232;
  const y = 84;
  const w = 816;
  const h = 546;
  drawCard(ctx, x, y, w, h, PARCHMENT, 14, 3);
  ctx.strokeStyle = '#c8a66a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 12, w - 24, h - 24, 10);
  ctx.stroke();

  // Header
  ctx.fillStyle = state.isVictory ? '#2a6b34' : '#9c3220';
  ctx.font = `bold 13px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.isVictory ? 'EMBERBROOK YEAR-END ALMANAC  ·  28 DAYS COMPLETE' : 'ALLOTMENT LEDGER CLOSED  ·  GAME OVER', 640, y + 40);

  ctx.fillStyle = INK;
  ctx.font = `bold 34px ${SERIF}`;
  ctx.fillText(state.isVictory ? result.ribbon.toUpperCase() : 'PLOT FALLOW', 640, y + 78);

  ctx.fillStyle = '#5c4432';
  ctx.font = `italic 14px ${SERIF}`;
  ctx.fillText(state.endReason || 'Season closed.', 640, y + 106);

  // Big Grade Wax Seal + Score Summary Row
  drawCard(ctx, x + 32, y + 126, 150, 134, '#fff2c9', 12, 2.2);
  ctx.fillStyle = '#a64322';
  ctx.beginPath();
  ctx.arc(x + 107, y + 184, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = '#fff9e6';
  ctx.font = `bold 44px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText(result.grade, x + 107, y + 199);
  ctx.fillStyle = '#6b4510';
  ctx.font = `bold 11px ${SANS}`;
  ctx.fillText(`SCORE ${result.totalScore}`, x + 107, y + 247);

  // 4 Key metrics grid beside wax seal
  const kpis = [
    { label: 'FINAL TREASURY', val: `${state.gold}g (Earned ${state.totalGoldEarned}g)`, bg: '#fff4d4', col: '#8f5506' },
    { label: 'CROPS HARVESTED', val: `${state.totalHarvests} total (${state.prizeHarvests} Prize ★)`, bg: '#e8f5e3', col: '#26612b' },
    { label: 'SOIL STEWARDSHIP', val: `${result.avgTilth}% Avg Tilth · ${state.totalWilts === 1 ? '1 Wilt' : `${state.totalWilts} Wilts`}`, bg: '#e6f5f9', col: '#195e73' },
    { label: 'FEATS & FAIR RIBBONS', val: `${state.feats.size}/10 Feats · ${state.fairCompletedSeasons.length}/4 Fairs`, bg: '#f3e8fa', col: '#5c2f75' },
  ];
  for (let i = 0; i < kpis.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const kx = x + 198 + col * 296;
    const ky = y + 126 + row * 70;
    drawCard(ctx, kx, ky, 286, 62, kpis[i].bg, 8, 1.5);
    ctx.fillStyle = '#635041';
    ctx.font = `bold 10px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(kpis[i].label, kx + 14, ky + 20);
    ctx.fillStyle = kpis[i].col;
    ctx.font = `bold 15px ${SANS}`;
    ctx.fillText(kpis[i].val, kx + 14, ky + 44);
  }

  // 4-Season Record Strip
  ctx.fillStyle = '#4d3726';
  ctx.font = `bold 11.5px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('FOUR-SEASON HARVEST RECORD', x + 34, y + 286);

  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i];
    const snap = state.seasonHistory.find((h) => h.seasonId === s.id);
    const sx = x + 32 + i * 190;
    const sy = y + 298;
    drawCard(ctx, sx, sy, 180, 74, '#f5ebd3', 8, 1.5);
    ctx.fillStyle = s.badgeBg;
    ctx.beginPath();
    ctx.roundRect(sx + 2, sy + 2, 176, 22, [6, 6, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#fffdf7';
    ctx.font = `bold 10.5px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(s.name, sx + 90, sy + 16);
    ctx.fillStyle = INK;
    ctx.font = `bold 11.5px ${SANS}`;
    ctx.fillText(snap ? (snap.fairWon ? '★ Fair Ribbon Won' : 'Fair Missed') : 'Not Reached', sx + 90, sy + 42);
    ctx.fillStyle = '#5e4938';
    ctx.font = `10.5px ${SANS}`;
    ctx.fillText(snap ? `Wilts: ${snap.wilts} · ${snap.goldAtEnd}g` : '—', sx + 90, sy + 60);
  }

  // Unlocked Feats pill strip
  ctx.fillStyle = '#4d3726';
  ctx.font = `bold 11px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(`BOTANICAL FEATS EARNED (${state.feats.size}/10)`, x + 34, y + 396);
  let fx = x + 32;
  let fy = y + 408;
  for (const f of FEAT_DEFS) {
    const ok = state.feats.has(f.id);
    const label = `${ok ? '★' : '○'} ${f.name}`;
    ctx.font = `bold 10px ${SANS}`;
    const pw = ctx.measureText(label).width + 16;
    if (fx + pw > x + w - 30) {
      fx = x + 32;
      fy += 26;
    }
    ctx.fillStyle = ok ? '#e5f3dc' : '#ece3ce';
    ctx.strokeStyle = ok ? '#448248' : '#baa88c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(fx, fy, pw, 21, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ok ? '#1f5925' : '#857362';
    ctx.fillText(label, fx + 8, fy + 14);
    fx += pw + 6;
  }

  drawButton(ctx, HUD_RECTS.gameOverRestartBtn, 'START NEW YEAR  ·  [R]', ACCENT_TERRA, '#fffaf0', 15);
  ctx.restore();
}

function inside(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

export function hitTestGarden(px, py, state) {
  if (state.mode === 'title') {
    if (inside(px, py, HUD_RECTS.titleStartBtn)) return { type: 'start_game' };
    return { type: 'start_game' };
  }

  if (state.mode === 'dayend') {
    if (inside(px, py, HUD_RECTS.dayEndNextBtn)) return { type: 'close_dayend' };
    return { type: 'close_dayend' };
  }

  if (state.mode === 'gameover') {
    if (inside(px, py, HUD_RECTS.gameOverRestartBtn)) return { type: 'restart' };
    return null;
  }

  if (state.mode === 'shop') {
    if (inside(px, py, HUD_RECTS.shopCloseBtn)) return { type: 'close_shop' };
    for (let i = 0; i < CROP_ORDER.length; i++) {
      const cid = CROP_ORDER[i];
      const ry = 178 + i * 56;
      if (inside(px, py, { x: 562, y: ry + 9, w: 60, h: 32 })) return { type: 'buy_seed', cropId: cid, qty: 1 };
      if (inside(px, py, { x: 626, y: ry + 9, w: 58, h: 32 })) return { type: 'buy_seed', cropId: cid, qty: 3 };
    }
    if (inside(px, py, { x: 562, y: 531, w: 122, h: 32 })) return { type: 'buy_compost' };
    return null;
  }

  // Playing mode interactive hit zones
  if (inside(px, py, HUD_RECTS.endDayBtn)) return { type: 'end_day' };
  if (inside(px, py, HUD_RECTS.muteBtn)) return { type: 'toggle_mute' };
  if (inside(px, py, HUD_RECTS.shopBtn)) return { type: 'open_shop' };
  if (inside(px, py, HUD_RECTS.sellBtn)) return { type: 'sell_basket' };
  if (inside(px, py, CISTERN_RECT)) return { type: 'refill_cistern' };

  if (inside(px, py, HUD_RECTS.tools.water)) return { type: 'select_tool', tool: 'water' };
  if (inside(px, py, HUD_RECTS.tools.harvest)) return { type: 'select_tool', tool: 'harvest' };
  if (inside(px, py, HUD_RECTS.tools.compost)) return { type: 'select_tool', tool: 'compost' };

  const slot = HUD_RECTS.seedSlotStart;
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const sx = slot.x + i * (slot.w + slot.gap);
    if (inside(px, py, { x: sx, y: slot.y, w: slot.w, h: slot.h })) {
      return { type: 'select_seed', cropId: CROP_ORDER[i] };
    }
  }

  for (let i = 0; i < 16; i++) {
    const r = getBedRect(i);
    if (inside(px, py, r)) return { type: 'bed', bedIndex: i };
  }

  return null;
}
