// Crisp poster-first botanical HUD for Emberbrook Allotments (12 crops, 20 beds, 12 feats):
// Top status bar, Season Calendar, Bed Inspector (soil carry-over & companion synergy),
// Named Village Order Board (Alderman Calloway, Granny Tamsin, Miller Finch), Season Goals bars,
// Filterable 12-Crop Seed Satchel, Harvest Basket, Dawn Ledger, Market & Year-End Almanac.

import {
  CROP_CATALOG, CROP_ORDER, SEED_FILTERS, STAGE_LABELS,
  getCropById, getCropMarketPrice, getFilteredCropIds, getSeasonMultiplier, isCropInSeason,
} from './crops.js';
import { SEASONS, TOTAL_DAYS, getSeasonForDay, getSeasonForecast, getWeatherForDay } from './seasons.js';
import { BED_COUNT, getBedCompanionSynergy, predictTomorrowMoisture } from './soil.js';
import { canFillOrder, computeOrderGold, getBasketCountForCrop, getSeasonGoalsProgress } from './orders.js';
import { COMPOST_COST, FEAT_DEFS, computeFinalGrade, getHarvestBasketSummary } from './gardenState.js';
import { drawCropAtStage, drawCropIcon } from './plantRenderer.js';
import { drawCompostIcon, drawShearsIcon, drawWateringCan } from './gardenerRenderer.js';
import { CISTERN_RECT, COMPOST_BIN_RECT, MARKET_STALL_RECT, getBedRect } from './sceneRenderer.js';

const INK = '#261710';
const PARCHMENT = '#fffaf0';
const PARCHMENT_DEEP = '#f2e6cc';
const ACCENT_TERRA = '#d14c26';
const ACCENT_TEAL = '#1c7c8c';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const SERIF = 'Georgia, "Palatino Linotype", serif';

export const HUD_RECTS = {
  marketBtn: { x: 675, y: 7, w: 80, h: 32 },
  muteBtn: { x: 760, y: 7, w: 30, h: 32 },
  endDayBtn: { x: 795, y: 7, w: 118, h: 32 },
  sellBtn: { x: 1158, y: 638, w: 102, h: 66 },
  tools: {
    water: { x: 12, y: 628, w: 70, h: 84 },
    harvest: { x: 86, y: 628, w: 66, h: 84 },
    compost: { x: 156, y: 628, w: 70, h: 84 },
  },
  seedSlotStart: { x: 234, y: 630, w: 101, h: 82, gap: 6 },
  filterTabStart: { x: 486, y: 610, w: 61, h: 17, gap: 4 },
  orderRowStart: { x: 930, y: 358, w: 336, h: 34, gap: 4 },
  titleStartBtn: { x: 486, y: 478, w: 308, h: 50 },
  dayEndNextBtn: { x: 294, y: 500, w: 334, h: 44 },
  gameOverRestartBtn: { x: 478, y: 566, w: 324, h: 46 },
  shopCloseBtn: { x: 1030, y: 74, w: 86, h: 30 },
};

function rr(ctx, x, y, w, h, r, fill, stroke = INK, lw = 1.5) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function txt(ctx, str, x, y, font, fill = INK, align = 'left', base = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.fillText(str, x, y);
}

function drawCard(ctx, x, y, w, h, fill = PARCHMENT, radius = 9, lw = 2) {
  rr(ctx, x + 2, y + 2.5, w, h, radius, 'rgba(36, 22, 14, 0.15)', null, 0);
  rr(ctx, x, y, w, h, radius, fill, INK, lw);
}

function drawButton(ctx, r, label, bg, fg = '#fffdf8', fs = 12) {
  rr(ctx, r.x + 1, r.y + 2, r.w, r.h, 6, 'rgba(36, 22, 14, 0.2)', null, 0);
  rr(ctx, r.x, r.y, r.w, r.h, 6, bg, INK, 1.8);
  txt(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 0.5, `bold ${fs}px ${SANS}`, fg, 'center', 'middle');
}

function drawRibbonHeader(ctx, x, y, w, h, bg, leftText, rightText, rightCol = '#ffffff', fs = 11.2) {
  rr(ctx, x + 1.5, y + 1.5, w - 3, h, [7, 7, 0, 0], bg, null, 0);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y + h + 1.5);
  ctx.lineTo(x + w, y + h + 1.5);
  ctx.stroke();
  txt(ctx, leftText, x + 10, y + h / 2 + 2, `bold ${fs}px ${SANS}`, '#ffffff', 'left', 'middle');
  txt(ctx, rightText, x + w - 10, y + h / 2 + 2, `bold ${fs - 1}px ${SANS}`, rightCol, 'right', 'middle');
}

function drawWeatherGlyph(ctx, weatherId, cx, cy, r = 6.5) {
  ctx.save();
  ctx.translate(cx, cy);
  if (weatherId === 'sun') {
    ctx.fillStyle = '#ffaa1d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#e68c12';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
      ctx.lineTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18);
      ctx.stroke();
    }
  } else if (weatherId === 'rain') {
    ctx.fillStyle = '#739cb0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(-3, -2, r * 0.5, 0, Math.PI * 2);
    ctx.arc(3, -3, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#1d8eb8';
    ctx.lineWidth = 1.6;
    for (const rx of [-3, 0, 3]) {
      ctx.beginPath();
      ctx.moveTo(rx, 2);
      ctx.lineTo(rx - 1.5, 6.5);
      ctx.stroke();
    }
  } else if (weatherId === 'gale') {
    ctx.strokeStyle = '#c94f28';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r, -3);
    ctx.quadraticCurveTo(0, -6, r, -2);
    ctx.moveTo(-r + 2, 2);
    ctx.quadraticCurveTo(2, 0, r, 4);
    ctx.stroke();
  } else if (weatherId === 'frost') {
    ctx.strokeStyle = '#3f72c7';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * i) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -r, Math.sin(a) * -r);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#ffbf36';
    ctx.beginPath();
    ctx.arc(-3, -3, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eef5f0';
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
  ctx.save();
  ctx.fillStyle = '#efe6cf';
  ctx.fillRect(918, 0, 362, 608);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(918, 0);
  ctx.lineTo(918, 608);
  ctx.stroke();
  ctx.restore();

  drawTopHeader(ctx, state);
  drawSeasonCalendarCard(ctx, state);
  drawBedInspectorCard(ctx, state);
  drawOrderBoardCard(ctx, state);
  drawSeasonGoalsCard(ctx, state);
  drawBottomInventoryDock(ctx, state);
  drawToastBanner(ctx, state);

  if (state.mode === 'title') drawTitleOverlay(ctx);
  else if (state.mode === 'dayend') drawDayEndOverlay(ctx, state);
  else if (state.mode === 'shop') drawShopAlmanacOverlay(ctx, state);
  else if (state.mode === 'gameover') drawGameOverOverlay(ctx, state);
}

function drawTopHeader(ctx, state) {
  const weather = getWeatherForDay(state.day);
  ctx.save();
  ctx.fillStyle = PARCHMENT;
  ctx.fillRect(0, 0, 918, 46);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 46);
  ctx.lineTo(918, 46);
  ctx.stroke();

  txt(ctx, 'EMBERBROOK ALLOTMENTS', 12, 16, `bold 15px ${SERIF}`, INK, 'left', 'middle');
  txt(ctx, '12 HEIRLOOM CROPS · 20 BEDS · 4 SEASONS · 12 FEATS', 12, 34, `bold 9.3px ${SANS}`, '#336b2c', 'left', 'middle');

  for (const p of [
    { x: 274, w: 66, label: `${state.gold}g`, sub: 'GOLD', col: '#9e5d06', bg: '#fff2c2' },
    { x: 345, w: 70, label: `${state.score}`, sub: 'SCORE', col: '#1f6e2b', bg: '#e3f7dc' },
    { x: 420, w: 62, label: `${state.feats.size}/12`, sub: 'FEATS', col: '#5f328c', bg: '#f1e4fc' },
  ]) {
    drawCard(ctx, p.x, 6, p.w, 34, p.bg, 6, 1.5);
    txt(ctx, p.sub, p.x + p.w / 2, 14, `bold 8px ${SANS}`, '#635143', 'center', 'middle');
    txt(ctx, p.label, p.x + p.w / 2, 29, `bold 13px ${SANS}`, p.col, 'center', 'middle');
  }

  drawCard(ctx, 487, 6, 124, 34, '#e0f7ff', 6, 1.5);
  drawWateringCan(ctx, 504, 24, 0.45, 0.1, false, 0);
  txt(ctx, `CAN ${state.waterLeft}/${state.waterMax}`, 525, 16, `bold 10px ${SANS}`, '#0d5670', 'left', 'middle');
  for (let i = 0; i < Math.min(10, state.waterMax); i++) {
    ctx.fillStyle = i < state.waterLeft ? '#1fb5db' : '#c0dde6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(528 + i * 8.2, 30, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  drawCard(ctx, 616, 6, 54, 34, '#fff4d6', 6, 1.5);
  drawWeatherGlyph(ctx, weather.id, 643, 18, 6);
  txt(ctx, weather.shortLabel.toUpperCase(), 643, 33, `bold 8px ${SANS}`, '#5c432e', 'center', 'middle');

  drawButton(ctx, HUD_RECTS.marketBtn, 'MARKET [B]', ACCENT_TEAL, '#f2fdff', 10.5);
  drawButton(ctx, HUD_RECTS.muteBtn, state.soundMuted ? 'OFF' : 'SFX', PARCHMENT_DEEP, INK, 9.5);
  drawButton(ctx, HUD_RECTS.endDayBtn, 'END DAY ▶ [SPC]', ACCENT_TERRA, '#fffaf0', 11);
  ctx.restore();
}

function drawSeasonCalendarCard(ctx, state) {
  const x = 924, y = 6, w = 348, h = 168;
  const { season, nextSeason, seasonIdx, dayInSeason } = getSeasonForDay(state.day);
  const forecast = getSeasonForecast(seasonIdx);

  drawCard(ctx, x, y, w, h, PARCHMENT, 9, 2);
  ctx.save();
  drawRibbonHeader(ctx, x, y, w, 24, season.badgeBg, 'SEASON CALENDAR', `DAY ${state.day}/${TOTAL_DAYS} · ${season.name} D${dayInSeason}`, season.badgeText, 11.5);

  const tabW = 79;
  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i];
    const tx = x + 8 + i * (tabW + 5);
    const active = i === seasonIdx;
    rr(ctx, tx, y + 31, tabW, 18, 4.5, active ? s.badgeBg : PARCHMENT_DEEP, INK, active ? 1.6 : 1);
    txt(ctx, s.name, tx + tabW / 2, y + 40.5, `bold 9px ${SANS}`, active ? '#ffffff' : '#634f3d', 'center', 'middle');
  }

  const cellW = 44, cellH = 56, startX = x + 8, startY = y + 54;
  for (let i = 0; i < forecast.length; i++) {
    const f = forecast[i];
    const cx = startX + i * (cellW + 4);
    const isToday = f.dayInSeason === dayInSeason;
    const isPast = f.dayInSeason < dayInSeason;
    rr(ctx, cx, startY, cellW, cellH, 5.5, isToday ? '#ffefc2' : isPast ? '#ece2cb' : '#fffdf7', isToday ? '#d6331c' : INK, isToday ? 2.2 : 1.1);
    txt(ctx, `D${f.dayInSeason}`, cx + cellW / 2, startY + 12, `bold 10.5px ${SANS}`, isToday ? '#b52410' : INK, 'center', 'middle');
    drawWeatherGlyph(ctx, f.weather.id, cx + cellW / 2, startY + 29, 6.6);
    txt(ctx, f.isFairDay ? '★FAIR' : isPast ? 'DONE' : f.weather.shortLabel, cx + cellW / 2, startY + 46, `bold 8.2px ${SANS}`, f.isFairDay ? '#a35d05' : isPast ? '#827160' : '#4a3a2c', 'center', 'middle');
  }

  rr(ctx, x + 8, y + 115, w - 16, 46, 5.5, '#f2e5c4', '#ccb485', 1.1);
  txt(ctx, `★ ${season.name}: ${season.bonusLabel}`, x + 15, y + 129, `bold 10px ${SANS}`, '#1f6626', 'left', 'middle');
  txt(ctx, `→ NEXT (${nextSeason.name}): ${season.nextHint}`, x + 15, y + 148, `bold 9.8px ${SANS}`, '#994312', 'left', 'middle');
  ctx.restore();
}

function drawBedInspectorCard(ctx, state) {
  const x = 924, y = 180, w = 348, h = 142;
  drawCard(ctx, x, y, w, h, PARCHMENT, 9, 2);

  const bed = state.beds[state.hoveredBed >= 0 ? state.hoveredBed : state.selectedBed] ?? state.beds[0];
  const crop = bed.cropId ? getCropById(bed.cropId) : null;
  const synergy = getBedCompanionSynergy(state.beds, bed.id);
  const { season } = getSeasonForDay(state.day);
  const tomorrowMoist = predictTomorrowMoisture(bed, getWeatherForDay(Math.min(TOTAL_DAYS, state.day + 1)));

  ctx.save();
  txt(ctx, `BED #${bed.id + 1} INSPECTOR · SOIL CARRY-OVER`, x + 10, y + 16, `bold 10.2px ${SANS}`, '#593b28');
  if (synergy.bonusPct > 0) txt(ctx, synergy.label, x + w - 10, y + 16, `bold 10.2px ${SANS}`, '#1e8c3d', 'right');
  else if (bed.mulched) txt(ctx, 'MULCHED (½ EVAP)', x + w - 10, y + 16, `bold 10.2px ${SANS}`, '#9c640b', 'right');

  rr(ctx, x + 10, y + 25, 62, 72, 7, '#ebe0c3', INK, 1.5);
  if (crop) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 11, y + 26, 60, 70, 6);
    ctx.clip();
    drawCropAtStage(ctx, crop.id, bed.stage, x + 41, y + 80, 0.9, bed.wilted, state.time, bed.id);
    ctx.restore();
  } else {
    txt(ctx, 'OPEN', x + 41, y + 57, `bold 9.5px ${SANS}`, '#735742', 'center');
    txt(ctx, 'LOAM', x + 41, y + 70, `bold 9.5px ${SANS}`, '#735742', 'center');
  }

  const infoX = x + 82;
  txt(ctx, crop ? crop.name : 'Resting Loam Bed', infoX, y + 36, `bold 13.5px ${SERIF}`, INK);
  if (crop) {
    const val = getCropMarketPrice(crop.id, season.id, bed.tilth >= 75, synergy.bonusPct);
    const statusText = bed.wilted ? 'WILTED — Prune with Shears [H]'
      : bed.stage === 4 ? `RIPE! Worth ${val}g${bed.tilth >= 75 || synergy.bonusPct > 0 ? ' ★' : ''}`
      : `Stage ${bed.stage}/4 (${STAGE_LABELS[bed.stage]}) · ${Math.max(1, crop.daysToMature - bed.daysGrown)}d left`;
    txt(ctx, statusText, infoX, y + 53, `bold 10.2px ${SANS}`, bed.wilted ? '#ad2b1b' : bed.stage === 4 ? '#9e5d06' : '#2a6b2f');
  } else {
    txt(ctx, 'Rest overnight for +8% Soil Tilth', infoX, y + 53, `bold 10.2px ${SANS}`, '#3d6b38');
  }

  drawMeterBar(ctx, infoX, y + 64, 254, 14, bed.moisture / 100, bed.moisture < 28 ? '#e04e32' : '#1fa3c9', `MOISTURE ${bed.moisture}%  ->  ~${tomorrowMoist}% tomorrow`);
  const tilthLabel = bed.tilth >= 75 ? 'RICH (+25% PRIZE)' : bed.tilth >= 40 ? 'BALANCED' : 'TIRED';
  drawMeterBar(ctx, infoX, y + 83, 254, 14, bed.tilth / 100, bed.tilth >= 75 ? '#e09d18' : bed.tilth >= 40 ? '#4ca848' : '#b85332', `SOIL TILTH ${bed.tilth}%  ·  ${tilthLabel}`);

  rr(ctx, x + 10, y + 104, w - 20, 29, 5.5, PARCHMENT_DEEP, '#ccb485', 1.1);
  const activeCrop = getCropById(state.selectedSeedId);
  const actionMsg = state.activeTool === 'water' ? 'ACTIVE: Copper Can [W] — Pour +54% · Basil/Marigold +25%'
    : state.activeTool === 'harvest' ? 'ACTIVE: Brass Shears [H] — Pick ripe crops or prune wilt'
    : state.activeTool === 'compost' ? 'ACTIVE: Compost [C] — +34% tilth, ½ evap & frost shield'
    : `ACTIVE: Sow ${activeCrop?.shortName ?? ''} — Click open bed to plant`;
  txt(ctx, actionMsg, x + 17, y + 122, `bold 9.8px ${SANS}`, '#382518');
  ctx.restore();
}

function drawOrderBoardCard(ctx, state) {
  const x = 924, y = 328, w = 348, h = 148;
  const { season } = getSeasonForDay(state.day);
  drawCard(ctx, x, y, w, h, PARCHMENT, 9, 2);

  ctx.save();
  const reqs = Object.entries(season.contract.requirements);
  const fairHave = reqs.reduce((s, [cid, n]) => s + Math.min(n, state.fairDelivered[cid] ?? 0), 0);
  const fairNeed = reqs.reduce((s, [, n]) => s + n, 0);
  const fairWon = state.fairCompletedSeasons.includes(season.id);
  drawRibbonHeader(ctx, x, y, w, 24, ACCENT_TEAL, 'VILLAGE ORDER BOARD', fairWon ? '★ FAIR RIBBON WON!' : `DAY-7 FAIR: ${fairHave}/${fairNeed}`, fairWon ? '#ffeb85' : '#d6f8ff', 11.2);

  const rowCfg = HUD_RECTS.orderRowStart;
  for (let i = 0; i < state.orders.length; i++) {
    const order = state.orders[i];
    const crop = getCropById(order.cropId);
    const ry = rowCfg.y + i * (rowCfg.h + rowCfg.gap);
    const have = getBasketCountForCrop(state, order.cropId);
    const ready = canFillOrder(state, order);
    const goldVal = computeOrderGold(order, season.id);
    const daysLeft = Math.max(0, order.dueDayInSeason - state.day);

    rr(ctx, rowCfg.x, ry, rowCfg.w, rowCfg.h, 6, order.filled ? '#e5f5df' : ready ? '#fff4cc' : '#f7eed9', order.filled ? '#44944a' : ready ? '#d69012' : '#c7b28a', ready ? 1.7 : 1.2);
    drawCropIcon(ctx, order.cropId, rowCfg.x + 19, ry + 18, 0.52);
    txt(ctx, `${order.qty}x ${crop ? crop.name : order.cropId}`, rowCfg.x + 38, ry + 12, `bold 10.8px ${SANS}`, INK);
    const sub = order.filled ? `${order.customer} · Delivered!` : `${order.customer} · ${daysLeft}d left · basket ${Math.min(have, order.qty)}/${order.qty}`;
    txt(ctx, sub, rowCfg.x + 38, ry + 25, `bold 9px ${SANS}`, '#5c4636');
    txt(ctx, `${goldVal}g`, rowCfg.x + 272, ry + 18, `bold 11px ${SANS}`, '#995806', 'right');
    const btnRect = { x: rowCfg.x + 278, y: ry + 5, w: 52, h: 24 };
    drawButton(ctx, btnRect, order.filled ? '✓DONE' : 'GIVE', order.filled ? '#3a8c44' : ready ? '#2a9c46' : '#a89c88', '#ffffff', order.filled ? 9.5 : 10);
  }
  ctx.restore();
}

function drawSeasonGoalsCard(ctx, state) {
  const x = 924, y = 482, w = 348, h = 120;
  drawCard(ctx, x, y, w, h, PARCHMENT, 9, 2);
  ctx.save();
  drawRibbonHeader(ctx, x, y, w, 22, '#654ea8', 'SEASON GOALS', `FEATS ${state.feats.size}/12 · SYNERGY ${state.synergyHarvests}`, '#f2e8ff', 10.8);

  const goals = getSeasonGoalsProgress(state);
  for (let i = 0; i < goals.length; i++) {
    const g = goals[i];
    const gy = y + 32 + i * 21.5;
    txt(ctx, g.label, x + 10, gy + 7, `bold 10px ${SANS}`, INK, 'left', 'middle');
    const bx = x + 114, bw = 166, bh = 12;
    rr(ctx, bx, gy + 1, bw, bh, 6, '#ded4bc', INK, 1.2);
    const pct = Math.max(0, Math.min(1, g.current / Math.max(1, g.target)));
    if (pct > 0) rr(ctx, bx + 1.5, gy + 2.5, Math.max(6, (bw - 3) * pct), bh - 3, 4.5, g.color, null, 0);
    txt(ctx, g.text, x + w - 10, gy + 7, `bold 10px ${SANS}`, '#473426', 'right', 'middle');
  }
  ctx.restore();
}

function drawMeterBar(ctx, x, y, w, h, ratio, color, label) {
  rr(ctx, x, y, w, h, 4, '#38251a', null, 0);
  rr(ctx, x + 1, y + 1, Math.max(4, Math.round((w - 2) * Math.max(0, Math.min(1, ratio)))), h - 2, 3, color, null, 0);
  txt(ctx, label, x + 7, y + h / 2 + 0.5, `bold 9.3px ${SANS}`, '#ffffff', 'left', 'middle');
}

function drawBottomInventoryDock(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  const basket = getHarvestBasketSummary(state);
  const visibleCrops = getFilteredCropIds(state.seedFilter);

  ctx.save();
  ctx.fillStyle = '#ead9b7';
  ctx.fillRect(0, 608, 1280, 112);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 608);
  ctx.lineTo(1280, 608);
  ctx.stroke();

  txt(ctx, 'TOOLS IN HAND', 14, 621, `bold 9.5px ${SANS}`, '#452f20');
  txt(ctx, 'SEED SATCHEL · 12 CROPS [1-6 · TAB]', 234, 621, `bold 9.5px ${SANS}`, '#452f20');
  txt(ctx, `HARVEST BASKET (${basket.totalItems} ITEMS)`, 884, 621, `bold 9.5px ${SANS}`, '#452f20');

  const ft = HUD_RECTS.filterTabStart;
  for (let i = 0; i < SEED_FILTERS.length; i++) {
    const f = SEED_FILTERS[i];
    const fx = ft.x + i * (ft.w + ft.gap);
    const active = state.seedFilter === f.id;
    rr(ctx, fx, ft.y, ft.w, ft.h, 4, active ? '#2b1b14' : '#fff8e8', INK, 1.2);
    txt(ctx, f.label, fx + ft.w / 2, ft.y + ft.h / 2 + 0.5, `bold 8.5px ${SANS}`, active ? '#ffefba' : '#4a3525', 'center', 'middle');
  }

  drawToolCard(ctx, HUD_RECTS.tools.water, 'Water Can', '[W]', `${state.waterLeft}/${state.waterMax}`, state.activeTool === 'water', (c, cx, cy) => drawWateringCan(c, cx - 2, cy + 4, 0.8, 0.16, false, 0));
  drawToolCard(ctx, HUD_RECTS.tools.harvest, 'Shears', '[H]', 'Pick', state.activeTool === 'harvest', (c, cx, cy) => drawShearsIcon(c, cx, cy + 2, 0.86));
  drawToolCard(ctx, HUD_RECTS.tools.compost, 'Compost', '[C]', `x${state.compostCount}`, state.activeTool === 'compost', (c, cx, cy) => drawCompostIcon(c, cx, cy + 3, 0.88));

  const slot = HUD_RECTS.seedSlotStart;
  for (let i = 0; i < visibleCrops.length; i++) {
    const cropId = visibleCrops[i];
    const crop = CROP_CATALOG[cropId];
    const sx = slot.x + i * (slot.w + slot.gap), sy = slot.y;
    const active = state.activeTool === 'seed' && state.selectedSeedId === cropId;
    const count = state.seeds[cropId] ?? 0;
    const mult = getSeasonMultiplier(cropId, season.id);

    drawCard(ctx, sx, sy, slot.w, slot.h, active ? '#fff0bd' : PARCHMENT, 7.5, active ? 2.4 : 1.5);
    if (active) rr(ctx, sx - 1.5, sy - 1.5, slot.w + 3, slot.h + 3, 8.5, null, ACCENT_TERRA, 2.2);
    txt(ctx, `[${i + 1}]`, sx + 5, sy + 13, `bold 9px ${SANS}`, INK);

    if (crop.companionAura) drawSmallTag(ctx, sx + slot.w - 42, sy + 3, 39, 13, '+25%', '#239944', '#ffffff');
    else if (mult > 1.05) drawSmallTag(ctx, sx + slot.w - 42, sy + 3, 39, 13, `★x${mult.toFixed(1)}`, '#d6820e', '#ffffff');
    else if (crop.category === 'jackpot') drawSmallTag(ctx, sx + slot.w - 48, sy + 3, 45, 13, 'JACKPOT', '#7548b8', '#ffffff');
    else if (crop.regrowDays > 0) drawSmallTag(ctx, sx + slot.w - 46, sy + 3, 43, 13, 'REGROW', '#257c8f', '#ffffff');

    drawCropIcon(ctx, cropId, sx + slot.w / 2, sy + 41, cropId === 'sunflower' ? 0.56 : 0.66);
    txt(ctx, crop.shortName, sx + slot.w / 2, sy + 62, `bold 10.2px ${SANS}`, INK, 'center');
    txt(ctx, `x${count}`, sx + 6, sy + 75, `bold 9.8px ${SANS}`, count > 0 ? '#1f6626' : '#a8331e');
    txt(ctx, `${crop.daysToMature}d·${crop.seedCost}g`, sx + slot.w - 6, sy + 75, `bold 9.8px ${SANS}`, '#734f1d', 'right');
  }

  drawCard(ctx, 882, 630, 386, 82, PARCHMENT, 8, 1.8);
  if (basket.items.length === 0) {
    txt(ctx, 'Harvest ripe crops with Shears [H]', 1018, 666, `italic 11.5px ${SERIF}`, '#75604d', 'center');
    txt(ctx, 'to fill Village Orders or Sell!', 1018, 683, `italic 11.5px ${SERIF}`, '#75604d', 'center');
  } else {
    const countShown = Math.min(5, basket.items.length);
    const gap = 4;
    const itemW = countShown <= 4 ? 61 : Math.floor((262 - gap * (countShown - 1)) / countShown);
    const iconScale = countShown <= 4 ? 0.58 : 0.5;
    for (let i = 0; i < countShown; i++) {
      const it = basket.items[i];
      const ix = 890 + i * (itemW + gap), iy = 638;
      rr(ctx, ix, iy, itemW, 66, 6, it.inSeason ? '#fff3cc' : '#f5ebd4', it.inSeason ? '#d68f12' : '#baa482', 1.4);
      drawCropIcon(ctx, it.cropId, ix + itemW / 2, iy + 25, iconScale);
      txt(ctx, `x${it.count}${it.prize > 0 ? '★' : ''}`, ix + itemW / 2, iy + 48, `bold 10.5px ${SANS}`, INK, 'center');
      txt(ctx, `${it.value}g`, ix + itemW / 2, iy + 60, `bold 9.2px ${SANS}`, it.inSeason ? '#9c5a06' : '#574636', 'center');
    }
  }

  const sb = HUD_RECTS.sellBtn;
  drawCard(ctx, sb.x, sb.y, sb.w, sb.h, basket.totalItems > 0 ? '#268c3d' : '#948673', 7, 1.8);
  txt(ctx, 'SELL ALL [S]', sb.x + sb.w / 2, sb.y + 24, `bold 10.8px ${SANS}`, '#ffffff', 'center');
  txt(ctx, `+${basket.totalValue}g`, sb.x + sb.w / 2, sb.y + 47, `bold 15px ${SANS}`, basket.totalItems > 0 ? '#fff099' : '#e6ddd0', 'center');
  ctx.restore();
}

function drawSmallTag(ctx, x, y, w, h, text, bg, fg) {
  rr(ctx, x, y, w, h, 3.5, bg, null, 0);
  txt(ctx, text, x + w / 2, y + h / 2 + 0.5, `bold 8px ${SANS}`, fg, 'center', 'middle');
}

function drawToolCard(ctx, r, title, keyLabel, subLabel, active, iconFn) {
  drawCard(ctx, r.x, r.y, r.w, r.h, active ? '#fff0bf' : PARCHMENT, 7.5, active ? 2.4 : 1.5);
  ctx.save();
  if (active) rr(ctx, r.x - 1.5, r.y - 1.5, r.w + 3, r.h + 3, 8.5, null, ACCENT_TERRA, 2.2);
  txt(ctx, keyLabel, r.x + 5, r.y + 13, `bold 9px ${SANS}`, INK);
  txt(ctx, subLabel, r.x + r.w - 5, r.y + 13, `bold 9px ${SANS}`, '#14667d', 'right');
  iconFn(ctx, r.x + r.w / 2, r.y + 41);
  txt(ctx, title, r.x + r.w / 2, r.y + 73, `bold 10px ${SANS}`, INK, 'center');
  ctx.restore();
}

function drawToastBanner(ctx, state) {
  if (!state.toast || state.toast.timer <= 0 || state.mode !== 'playing') return;
  ctx.save();
  ctx.font = `bold 11.5px ${SANS}`;
  const w = Math.min(680, ctx.measureText(state.toast.text).width + 28);
  const x = 460 - w / 2;
  drawCard(ctx, x, 52, w, 26, '#261710', 13, 1.5);
  txt(ctx, state.toast.text, x + w / 2, 65.5, `bold 11.5px ${SANS}`, '#fff5db', 'center', 'middle');
  ctx.restore();
}

function drawTitleOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 18, 12, 0.56)';
  ctx.fillRect(0, 0, 1280, 720);
  drawCard(ctx, 250, 118, 780, 466, PARCHMENT, 14, 3);
  rr(ctx, 262, 130, 756, 442, 10, null, '#c8a66a', 1.5);

  txt(ctx, 'CANAL-SIDE HERITAGE ALLOTMENT  ·  PLOT NO. 7', 640, 160, `bold 12.5px ${SANS}`, ACCENT_TEAL, 'center');
  txt(ctx, 'EMBERBROOK ALLOTMENTS', 640, 204, `bold 38px ${SERIF}`, INK, 'center');
  txt(ctx, '12 heirloom crops across 20 raised terraced beds & 4 canal seasons. Soil, water & companion synergy carry over!', 640, 234, `italic 14.5px ${SERIF}`, '#4f3828', 'center');

  for (let i = 0; i < CROP_ORDER.length; i++) {
    const cid = CROP_ORDER[i], c = CROP_CATALOG[cid];
    const cx = 335 + (i % 6) * 122, cy = 262 + Math.floor(i / 6) * 68;
    drawCard(ctx, cx - 54, cy, 108, 60, '#f7ecd2', 7, 1.4);
    drawCropIcon(ctx, cid, cx - 28, cy + 32, 0.62);
    txt(ctx, c.shortName, cx - 4, cy + 25, `bold 10.5px ${SANS}`, INK);
    const kind = c.companionAura ? '+25%' : c.regrowDays ? 'Regrow' : c.category === 'jackpot' ? 'Jackpot' : 'Fast';
    txt(ctx, `${c.daysToMature}d · ${kind}`, cx - 4, cy + 43, `bold 9.2px ${SANS}`, '#73502b');
  }

  txt(ctx, '20 Terraced Beds · Companion Synergy (+25% Basil/Marigold) · Named Village Orders · 4 Season Fairs · 12 Feats', 640, 420, `bold 12px ${SANS}`, '#2d4f28', 'center');
  txt(ctx, 'Controls: Mouse Click or WASD/Arrows + [E] | [1-6] Seeds · [Tab] Pages · [W] Water · [H] Shears · [C] Compost · [F] Fountain · [Space] End Day', 640, 446, `11.5px ${SANS}`, '#5c4432', 'center');
  drawButton(ctx, HUD_RECTS.titleStartBtn, 'OPEN GARDEN GATE  ·  [ENTER]', ACCENT_TERRA, '#fffaf0', 15.5);
  ctx.restore();
}

function drawDayEndOverlay(ctx, state) {
  const s = state.lastDaySummary;
  if (!s) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 12, 0.42)';
  ctx.fillRect(0, 46, 918, 562);

  const x = 166, y = 148, w = 590, h = 414;
  drawCard(ctx, x, y, w, h, PARCHMENT, 12, 2.8);
  rr(ctx, x + 2, y + 2, w - 4, 44, [10, 10, 0, 0], '#2e2017', null, 0);
  txt(ctx, `DAWN LEDGER  ·  DAY ${s.completedDay} COMPLETE`, x + 18, y + 29, `bold 18px ${SERIF}`, '#ffe9b8');
  txt(ctx, `NOW: ${s.seasonName} DAY ${s.dayInSeason}`, x + w - 18, y + 29, `bold 12.5px ${SANS}`, '#99e6f7', 'right');

  if (s.seasonChanged) {
    drawCard(ctx, x + 18, y + 56, w - 36, 32, '#fff0bf', 6, 1.4);
    txt(ctx, `★ NEW SEASON: ${s.seasonName}! New Village Orders, Multipliers & Day-7 Fair!`, x + w / 2, y + 76, `bold 12px ${SANS}`, '#944709', 'center');
  }

  const gridY = s.seasonChanged ? y + 100 : y + 64;
  const stats = [
    ['CROPS GREW OVERNIGHT', `+${s.grewCount} of 20 beds`, '#1f702b', '#e3f7dc'],
    ['NEWLY RIPE TO PICK', `${s.becameRipe} ready`, '#9e5d06', '#fff2c4'],
    ['SOIL MOISTURE CARRIED', `${s.avgMoisture}% avg`, '#0f6480', '#e0f6fc'],
    ['SOIL TILTH CARRIED', `${s.avgTilth}% avg`, '#6e4912', '#f7ebd0'],
    ['DEEP-SOAK NO-WATER GROWTH', `${s.deepCarryCount} beds`, '#1a6178', '#e6f4f7'],
    ['WILTS / SHIELD SAVED', `${s.wiltedCount} wilted · ${s.frostSaved + (s.synergyProtected ?? 0)} saved`, s.wiltedCount > 0 ? '#ad2b1b' : '#266b2e', '#f7ebe2'],
  ];
  for (let i = 0; i < stats.length; i++) {
    const bx = x + 18 + (i % 2) * 282, by = gridY + Math.floor(i / 2) * 68;
    const [label, val, col, bg] = stats[i];
    drawCard(ctx, bx, by, 270, 56, bg, 8, 1.5);
    txt(ctx, label, bx + 12, by + 18, `bold 9.2px ${SANS}`, '#635041');
    txt(ctx, val, bx + 12, by + 41, `bold 16.5px ${SANS}`, col);
  }

  const wy = gridY + 210;
  drawCard(ctx, x + 18, wy, w - 36, 44, '#f0e2c2', 8, 1.4);
  drawWeatherGlyph(ctx, s.weather.id, x + 44, wy + 22, 8.5);
  txt(ctx, `TODAY’S WEATHER: ${s.weather.label}`, x + 68, wy + 18, `bold 12px ${SANS}`, INK);
  const wDesc = s.weather.rainGain > 0
    ? `Free +${s.weather.rainGain}% rain soak & +${s.weather.cisternBonus} extra fountain water!`
    : s.weather.frostRisk
      ? 'Hoarfrost night ahead — mulch tender beds or sow Frost-Hardy Leeks, Spinach & Orchids!'
      : `Overnight evaporation -${s.weather.evapBase}% (halved on mulched beds · Marigold shields dry wilt).`;
  txt(ctx, wDesc, x + 68, wy + 34, `10.8px ${SANS}`, '#5c4636');
  drawButton(ctx, HUD_RECTS.dayEndNextBtn, 'STEP INTO MORNING GARDEN  ·  [SPACE]', ACCENT_TERRA, '#fffaf0', 13);
  ctx.restore();
}

function drawShopAlmanacOverlay(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  ctx.save();
  ctx.fillStyle = 'rgba(24, 18, 14, 0.58)';
  ctx.fillRect(0, 0, 1280, 720);
  drawCard(ctx, 148, 58, 984, 594, PARCHMENT, 14, 2.8);
  txt(ctx, "MAREN'S SEED MARKET (12 CROPS) & BOTANICAL ALMANAC", 172, 90, `bold 21px ${SERIF}`, INK);
  txt(ctx, `GOLD: ${state.gold}g  ·  COMPOST: ${state.compostCount}  ·  FEATS: ${state.feats.size}/12`, 172, 112, `bold 13px ${SANS}`, '#995c06');
  drawButton(ctx, HUD_RECTS.shopCloseBtn, 'CLOSE [B]', ACCENT_TERRA, '#fffaf0', 12);

  txt(ctx, '12 HEIRLOOM SEED PACKETS (CLICK TO BUY)', 172, 138, `bold 11px ${SANS}`, '#4f3827');
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const cid = CROP_ORDER[i], c = CROP_CATALOG[cid];
    const rx = 170 + (i % 2) * 314, ry = 148 + Math.floor(i / 2) * 70;
    drawCard(ctx, rx, ry, 304, 62, isCropInSeason(cid, season.id) ? '#fff3cc' : '#f7edd6', 7, 1.4);
    drawCropIcon(ctx, cid, rx + 24, ry + 32, 0.56);
    txt(ctx, `${c.shortName} (${c.daysToMature}d${c.regrowDays ? '↻' : ''})`, rx + 48, ry + 17, `bold 11.2px ${SANS}`, INK);
    txt(ctx, c.companionAura ? `${c.companionAura.label} aura` : `${c.category.toUpperCase()} · x${state.seeds[cid] ?? 0}`, rx + 48, ry + 32, `9.5px ${SANS}`, c.companionAura ? '#1c853a' : '#5e4736');
    txt(ctx, `Base ${c.baseValue}g`, rx + 48, ry + 48, `9px ${SANS}`, '#6b5340');
    drawButton(ctx, { x: rx + 186, y: ry + 15, w: 54, h: 30 }, `+1 ${c.seedCost}g`, state.gold >= c.seedCost ? '#2b8a3e' : '#968773', '#ffffff', 9.5);
    drawButton(ctx, { x: rx + 244, y: ry + 15, w: 54, h: 30 }, `+3 ${c.seedCost * 3}g`, state.gold >= c.seedCost * 3 ? '#1e768a' : '#968773', '#ffffff', 9.5);
  }

  const cy = 574;
  drawCard(ctx, 170, cy, 618, 56, '#efe2c4', 8, 1.5);
  drawCompostIcon(ctx, 200, cy + 29, 0.8);
  txt(ctx, 'Compost & Straw Mulch (+34% Tilth · ½ Evaporation · Frost Shield)', 232, cy + 22, `bold 12.5px ${SANS}`, INK);
  txt(ctx, `In shed: ${state.compostCount} packs. Also earned free by pruning wilted stalks.`, 232, cy + 40, `10.5px ${SANS}`, '#5c4635');
  drawButton(ctx, { x: 656, y: cy + 12, w: 120, h: 32 }, `BUY +1 (${COMPOST_COST}g)`, state.gold >= COMPOST_COST ? '#996012' : '#968773', '#ffffff', 10.5);

  txt(ctx, '12 BOTANICAL FEATS (+120 PTS EACH)', 806, 138, `bold 11px ${SANS}`, '#4f3827');
  for (let i = 0; i < FEAT_DEFS.length; i++) {
    const f = FEAT_DEFS[i], ok = state.feats.has(f.id), fy = 148 + i * 40;
    drawCard(ctx, 804, fy, 310, 35, ok ? '#e3f7dc' : '#f5ebd4', 6, 1.2);
    txt(ctx, `${ok ? '★' : '○'} ${f.name}`, 814, fy + 14, `bold 10.5px ${SANS}`, ok ? '#1f6e28' : '#85705c');
    txt(ctx, f.desc, 824, fy + 27, `9.2px ${SANS}`, '#614d3d');
  }
  ctx.restore();
}

function drawGameOverOverlay(ctx, state) {
  const result = computeFinalGrade(state);
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 12, 0.56)';
  ctx.fillRect(0, 0, 1280, 720);

  const x = 212, y = 74, w = 856, h = 562;
  drawCard(ctx, x, y, w, h, PARCHMENT, 14, 3);
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 10, null, '#c8a66a', 1.6);

  txt(ctx, state.isVictory ? 'EMBERBROOK YEAR-END ALMANAC · 12 CROPS · 20 BEDS · 28 DAYS COMPLETE' : 'ALLOTMENT LEDGER CLOSED · GAME OVER', 640, y + 38, `bold 12.5px ${SANS}`, state.isVictory ? '#1f702d' : '#a82d1c', 'center');
  txt(ctx, state.isVictory ? result.ribbon.toUpperCase() : 'PLOT FALLOW', 640, y + 74, `bold 34px ${SERIF}`, INK, 'center');
  txt(ctx, state.endReason || 'Season closed.', 640, y + 100, `italic 13.5px ${SERIF}`, '#5c4432', 'center');

  drawCard(ctx, x + 28, y + 120, 152, 134, '#fff2c2', 12, 2.2);
  ctx.fillStyle = '#b8421e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x + 104, y + 178, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  txt(ctx, result.grade, x + 104, y + 193, `bold 44px ${SERIF}`, '#fff9e6', 'center');
  txt(ctx, `FINAL ${result.totalScore}`, x + 104, y + 241, `bold 11px ${SANS}`, '#6b4510', 'center');

  const kpis = [
    ['FINAL TREASURY & ORDERS', `${state.gold}g · ${state.totalOrdersFilled} Orders Filled`, '#fff3cc', '#8f5506'],
    ['CROPS HARVESTED', `${state.totalHarvests} total (${state.prizeHarvests} Prize ★)`, '#e3f7dc', '#1f6626'],
    ['SOIL & SYNERGY STEWARDSHIP', `${result.avgTilth}% Avg Tilth · ${state.synergyHarvests} Synergy`, '#e0f6fc', '#125d73'],
    ['FEATS & FAIR RIBBONS', `${state.feats.size}/12 Feats · ${state.fairCompletedSeasons.length}/4 Fairs`, '#f1e4fc', '#5c2f75'],
  ];
  for (let i = 0; i < kpis.length; i++) {
    const kx = x + 196 + (i % 2) * 320, ky = y + 120 + Math.floor(i / 2) * 70;
    const [label, val, bg, col] = kpis[i];
    drawCard(ctx, kx, ky, 310, 62, bg, 8, 1.5);
    txt(ctx, label, kx + 14, ky + 20, `bold 9.8px ${SANS}`, '#635041');
    txt(ctx, val, kx + 14, ky + 44, `bold 14.5px ${SANS}`, col);
  }

  txt(ctx, 'FOUR-SEASON HARVEST RECORD', x + 30, y + 278, `bold 11px ${SANS}`, '#4d3726');
  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i], snap = state.seasonHistory.find((h) => h.seasonId === s.id);
    const sx = x + 28 + i * 202, sy = y + 289;
    drawCard(ctx, sx, sy, 192, 72, '#f5ebd3', 8, 1.5);
    rr(ctx, sx + 2, sy + 2, 188, 22, [6, 6, 0, 0], s.badgeBg, null, 0);
    txt(ctx, s.name, sx + 96, sy + 16, `bold 10.5px ${SANS}`, '#ffffff', 'center');
    txt(ctx, snap ? (snap.fairWon ? '★ Fair Ribbon Won' : 'Fair Missed') : 'Not Reached', sx + 96, sy + 41, `bold 11.2px ${SANS}`, INK, 'center');
    txt(ctx, snap ? `Wilts: ${snap.wilts} · ${snap.goldAtEnd}g` : '—', sx + 96, sy + 59, `10.2px ${SANS}`, '#5e4938', 'center');
  }

  txt(ctx, `BOTANICAL FEATS EARNED (${state.feats.size}/12)`, x + 30, y + 385, `bold 10.8px ${SANS}`, '#4d3726');
  let fx = x + 28, fy = y + 396;
  for (const f of FEAT_DEFS) {
    const ok = state.feats.has(f.id), label = `${ok ? '★' : '○'} ${f.name}`;
    ctx.font = `bold 9.8px ${SANS}`;
    const pw = ctx.measureText(label).width + 14;
    if (fx + pw > x + w - 26) { fx = x + 28; fy += 25; }
    rr(ctx, fx, fy, pw, 20, 5, ok ? '#e3f7dc' : '#ece3ce', ok ? '#388e3c' : '#baa88c', 1.2);
    txt(ctx, label, fx + 7, fy + 13.5, `bold 9.8px ${SANS}`, ok ? '#1b5e22' : '#857362');
    fx += pw + 5;
  }

  drawButton(ctx, HUD_RECTS.gameOverRestartBtn, 'START NEW YEAR  ·  [R]', ACCENT_TERRA, '#fffaf0', 14.5);
  ctx.restore();
}

function inside(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

export function hitTestGarden(px, py, state) {
  if (state.mode === 'title') return { type: 'start_game' };
  if (state.mode === 'dayend') return { type: 'close_dayend' };
  if (state.mode === 'gameover') return inside(px, py, HUD_RECTS.gameOverRestartBtn) ? { type: 'restart' } : null;

  if (state.mode === 'shop') {
    if (inside(px, py, HUD_RECTS.shopCloseBtn)) return { type: 'close_shop' };
    for (let i = 0; i < CROP_ORDER.length; i++) {
      const cid = CROP_ORDER[i], rx = 170 + (i % 2) * 314, ry = 148 + Math.floor(i / 2) * 70;
      if (inside(px, py, { x: rx + 186, y: ry + 15, w: 54, h: 30 })) return { type: 'buy_seed', cropId: cid, qty: 1 };
      if (inside(px, py, { x: rx + 244, y: ry + 15, w: 54, h: 30 })) return { type: 'buy_seed', cropId: cid, qty: 3 };
    }
    return inside(px, py, { x: 656, y: 586, w: 120, h: 32 }) ? { type: 'buy_compost' } : null;
  }

  if (inside(px, py, HUD_RECTS.endDayBtn)) return { type: 'end_day' };
  if (inside(px, py, HUD_RECTS.muteBtn)) return { type: 'toggle_mute' };
  if (inside(px, py, HUD_RECTS.marketBtn) || inside(px, py, MARKET_STALL_RECT)) return { type: 'open_shop' };
  if (inside(px, py, COMPOST_BIN_RECT)) return { type: 'select_tool', tool: 'compost' };
  if (inside(px, py, HUD_RECTS.sellBtn)) return { type: 'sell_basket' };
  if (inside(px, py, CISTERN_RECT)) return { type: 'refill_cistern' };

  const rowCfg = HUD_RECTS.orderRowStart;
  for (let i = 0; i < state.orders.length; i++) {
    const ry = rowCfg.y + i * (rowCfg.h + rowCfg.gap);
    if (inside(px, py, { x: rowCfg.x, y: ry, w: rowCfg.w, h: rowCfg.h })) return { type: 'fill_order', orderIndex: i };
  }

  const ft = HUD_RECTS.filterTabStart;
  for (let i = 0; i < SEED_FILTERS.length; i++) {
    const fx = ft.x + i * (ft.w + ft.gap);
    if (inside(px, py, { x: fx, y: ft.y, w: ft.w, h: ft.h })) return { type: 'select_filter', filterId: SEED_FILTERS[i].id };
  }

  for (const tool of ['water', 'harvest', 'compost']) {
    if (inside(px, py, HUD_RECTS.tools[tool])) return { type: 'select_tool', tool };
  }

  const visibleCrops = getFilteredCropIds(state.seedFilter);
  const slot = HUD_RECTS.seedSlotStart;
  for (let i = 0; i < visibleCrops.length; i++) {
    const sx = slot.x + i * (slot.w + slot.gap);
    if (inside(px, py, { x: sx, y: slot.y, w: slot.w, h: slot.h })) return { type: 'select_seed', cropId: visibleCrops[i] };
  }

  for (let i = 0; i < BED_COUNT; i++) {
    if (inside(px, py, getBedRect(i))) return { type: 'bed', bedIndex: i };
  }
  return null;
}
