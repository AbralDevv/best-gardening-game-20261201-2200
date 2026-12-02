// Cohesive deep-canal-green, terracotta & gold HUD for Emberbrook Allotments:
// Poster Vista Mode (<=3 chrome: wooden Season Calendar signboard + hero RIPE + water splash)
// and Full Management Mode (7-day weather forecast strip, Bed Inspector, Named Village Orders,
// Season Goals, 12-Crop Seed Satchel, Harvest Basket, Dawn Ledger, Market & Year-End Almanac).

import {
  CROP_CATALOG, CROP_ORDER, SEED_FILTERS, STAGE_LABELS,
  getCropById, getCropMarketPrice, getFilteredCropIds, getSeasonMultiplier, isCropInSeason,
} from './crops.js';
import { SEASONS, TOTAL_DAYS, getSeasonForDay, getSeasonForecast, getWeatherForDay } from './seasons.js';
import { describeWeatherImpact, drawWeatherGlyph } from './weather.js';
import { BED_COUNT, getBedCompanionSynergy, predictTomorrowMoisture } from './soil.js';
import { canFillOrder, computeOrderGold, getBasketCountForCrop, getSeasonGoalsProgress } from './orders.js';
import { COMPOST_COST, FEAT_DEFS, computeFinalGrade, getHarvestBasketSummary, screenToWorld } from './gardenState.js';
import { drawCropAtStage, drawCropIcon } from './plantRenderer.js';
import { drawCompostIcon, drawShearsIcon, drawWateringCan } from './gardenerRenderer.js';
import {
  CISTERN_RECT, COMPOST_BIN_RECT, MARKET_STALL_RECT,
  VISTA_BASKET_RECT, getBedRect, getVistaSeedCrateSlots,
} from './sceneRenderer.js';

const INK = '#241710', CANAL = '#1b3d36', CANAL_MID = '#245248';
const PARCH = '#f7efdc', PARCH_D = '#eadec2', TERRA = '#c2522d', GOLD = '#e6b238', GOLD_T = '#f5cb5c';
const SANS = 'system-ui,-apple-system,"Segoe UI",sans-serif';
const SERIF = 'Georgia,"Palatino Linotype",serif';
const fb = (n) => `bold ${n}px ${SANS}`;
const fs = (n) => `bold ${n}px ${SERIF}`;

export const HUD_RECTS = {
  vistaBtn: { x: 940, y: 7, w: 72, h: 32 },
  marketBtn: { x: 1018, y: 7, w: 84, h: 32 },
  muteBtn: { x: 1108, y: 7, w: 34, h: 32 },
  endDayBtn: { x: 1148, y: 7, w: 120, h: 32 },
  vistaCalSign: { x: 966, y: 12, w: 298, h: 88 },
  sellBtn: { x: 1164, y: 642, w: 102, h: 66 },
  tools: { water: { x: 12, y: 632, w: 70, h: 80 }, harvest: { x: 86, y: 632, w: 66, h: 80 }, compost: { x: 156, y: 632, w: 70, h: 80 } },
  seedSlotStart: { x: 234, y: 634, w: 101, h: 78, gap: 6 },
  filterTabStart: { x: 486, y: 615, w: 61, h: 16, gap: 4 },
  orderRowStart: { x: 964, y: 218, w: 302, h: 36, gap: 4 },
  titleStartBtn: { x: 486, y: 478, w: 308, h: 50 },
  dayEndNextBtn: { x: 314, y: 514, w: 334, h: 44 },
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
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = base;
  ctx.fillText(str, x, y);
}

function card(ctx, x, y, w, h, fill = PARCH, r = 8, lw = 1.8) {
  rr(ctx, x + 2, y + 2, w, h, r, 'rgba(24,20,14,0.16)', null, 0);
  rr(ctx, x, y, w, h, r, fill, INK, lw);
}

function btn(ctx, r, label, bg, fg = PARCH, sz = 11.5) {
  rr(ctx, r.x + 1, r.y + 2, r.w, r.h, 6, 'rgba(24,20,14,0.22)', null, 0);
  rr(ctx, r.x, r.y, r.w, r.h, 6, bg, INK, 1.6);
  txt(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 0.5, fb(sz), fg, 'center', 'middle');
}

function ribbon(ctx, x, y, w, h, left, right, rCol = GOLD_T, sz = 10.5) {
  rr(ctx, x + 1.5, y + 1.5, w - 3, h, [6, 6, 0, 0], CANAL, null, 0);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x + 2, y + h + 1.5); ctx.lineTo(x + w - 2, y + h + 1.5); ctx.stroke();
  txt(ctx, left, x + 9, y + h / 2 + 2, fb(sz), PARCH, 'left', 'middle');
  txt(ctx, right, x + w - 9, y + h / 2 + 2, fb(sz - 1), rCol, 'right', 'middle');
}

function meter(ctx, x, y, w, h, ratio, color, label) {
  rr(ctx, x, y, w, h, 4, '#2a221c', null, 0);
  rr(ctx, x + 1, y + 1, Math.max(4, Math.round((w - 2) * Math.max(0, Math.min(1, ratio)))), h - 2, 3, color, null, 0);
  txt(ctx, label, x + 7, y + h / 2 + 0.5, fb(9), '#faf6ea', 'left', 'middle');
}

export function renderGardenHud(ctx, state) {
  if (state.vistaMode && state.mode === 'playing') {
    drawVistaPosterChrome(ctx, state);
    drawToastBanner(ctx, state);
    return;
  }

  ctx.save();
  ctx.fillStyle = '#e6dac0';
  ctx.fillRect(952, 46, 328, 568);
  ctx.strokeStyle = CANAL; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(952, 46); ctx.lineTo(952, 614); ctx.stroke();
  ctx.restore();

  drawTopHeaderWithForecast(ctx, state);
  drawBedInspectorCard(ctx, state);
  drawOrderBoardCard(ctx, state);
  drawSeasonGoalsCard(ctx, state);
  drawSeasonAlmanacCard(ctx, state);
  drawBottomInventoryDock(ctx, state);
  drawToastBanner(ctx, state);

  if (state.mode === 'title') drawTitleOverlay(ctx);
  else if (state.mode === 'dayend') drawDayEndOverlay(ctx, state);
  else if (state.mode === 'shop') drawShopAlmanacOverlay(ctx, state);
  else if (state.mode === 'gameover') drawGameOverOverlay(ctx, state);
}

function drawVistaPosterChrome(ctx, state) {
  const { season, seasonIdx, dayInSeason } = getSeasonForDay(state.day);
  const forecast = getSeasonForecast(seasonIdx);

  ctx.save();
  ctx.shadowColor = 'rgba(16, 28, 22, 0.8)';
  ctx.shadowBlur = 7; ctx.shadowOffsetY = 2;
  txt(ctx, 'EMBERBROOK ALLOTMENTS', 22, 30, fs(23), '#faf2dc', 'left', 'middle');
  ctx.shadowBlur = 4;
  txt(ctx, 'PLOT NO. 7  ·  12 HEIRLOOM CROPS  ·  20 BEDS  ·  4 SEASONS', 23, 49, fb(10.2), '#f7d883', 'left', 'middle');
  ctx.restore();

  const r = HUD_RECTS.vistaCalSign;
  ctx.save();
  for (const px of [r.x + 28, r.x + r.w - 38]) rr(ctx, px, r.y + r.h - 2, 10, 18, 2, '#6e3f20', INK, 1.5);
  rr(ctx, r.x + 3, r.y + 4, r.w, r.h, 9, 'rgba(18,28,22,0.34)', null, 0);
  rr(ctx, r.x, r.y, r.w, r.h, 9, '#854e28', INK, 2);
  rr(ctx, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 6, CANAL, GOLD, 1.3);

  txt(ctx, `${season.name}  ·  DAY ${state.day}/${TOTAL_DAYS}`, r.x + 14, r.y + 19, fs(12), GOLD_T, 'left', 'middle');
  txt(ctx, `${state.gold}g`, r.x + r.w - 14, r.y + 19, fb(11.5), PARCH, 'right', 'middle');

  for (let i = 0; i < SEASONS.length; i++) {
    const tx = r.x + 13 + i * 69, act = i === seasonIdx;
    rr(ctx, tx, r.y + 29, 64, 13, 3.5, act ? GOLD : '#132d28', act ? INK : '#32665c', 1);
    txt(ctx, SEASONS[i].name, tx + 32, r.y + 36, fb(7.8), act ? INK : '#b8cfc7', 'center', 'middle');
  }

  for (let i = 0; i < forecast.length; i++) {
    const f = forecast[i], cx = r.x + 13 + i * 39.2, sy = r.y + 46;
    const today = f.dayInSeason === dayInSeason, past = f.dayInSeason < dayInSeason;
    rr(ctx, cx, sy, 36, 34, 4.5, today ? PARCH : past ? '#16332d' : '#214a42', today ? GOLD : '#3b6e64', today ? 1.8 : 1);
    txt(ctx, f.isFairDay ? '★7' : `D${f.dayInSeason}`, cx + 18, sy + 9, fb(8.5), today ? TERRA : past ? '#7a9991' : PARCH, 'center', 'middle');
    drawWeatherGlyph(ctx, f.weather.id, cx + 18, sy + 23, 5.2);
  }
  ctx.restore();
}

function drawTopHeaderWithForecast(ctx, state) {
  const { seasonIdx, dayInSeason } = getSeasonForDay(state.day);
  const forecast = getSeasonForecast(seasonIdx);

  ctx.save();
  ctx.fillStyle = CANAL; ctx.fillRect(0, 0, 1280, 46);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(1280, 46); ctx.stroke();

  txt(ctx, 'EMBERBROOK ALLOTMENTS', 14, 16, fs(15.5), GOLD_T, 'left', 'middle');
  txt(ctx, '12 CROPS · 20 BEDS · 4 SEASONS · 12 FEATS', 14, 34, fb(9), '#cfe3db', 'left', 'middle');

  rr(ctx, 266, 5, 412, 36, 6, '#132d28', '#386b60', 1.2);
  txt(ctx, '7-DAY', 274, 16, fb(8), GOLD_T, 'left', 'middle');
  txt(ctx, 'WEATHER', 274, 29, fb(7.6), '#b8d1c9', 'left', 'middle');
  for (let i = 0; i < forecast.length; i++) {
    const f = forecast[i], cx = 326 + i * 49.5;
    const today = f.dayInSeason === dayInSeason, past = f.dayInSeason < dayInSeason;
    rr(ctx, cx, 8, 46, 30, 4.5, today ? PARCH : past ? '#17342e' : CANAL_MID, today ? GOLD : '#3e7368', today ? 1.8 : 1);
    txt(ctx, f.isFairDay ? 'D7★' : `D${f.dayInSeason}`, cx + 11, 16.5, fb(8.5), today ? TERRA : past ? '#7a9c93' : PARCH, 'center', 'middle');
    drawWeatherGlyph(ctx, f.weather.id, cx + 33, 17, 4.8);
    txt(ctx, f.weather.shortLabel, cx + 23, 31, fb(7.6), today ? INK : past ? '#7a9c93' : '#d6e8e1', 'center', 'middle');
  }

  for (const [px, pw, sub, val, col] of [
    [686, 60, 'GOLD', `${state.gold}g`, GOLD_T],
    [750, 62, 'SCORE', `${state.score}`, '#9be0a8'],
    [816, 54, 'FEATS', `${state.feats.size}/12`, PARCH],
    [874, 60, 'CAN', `${state.waterLeft}/${state.waterMax}`, '#9be0eb'],
  ]) {
    rr(ctx, px, 6, pw, 34, 5, '#132d28', '#386b60', 1.2);
    txt(ctx, sub, px + pw / 2, 14, fb(7.8), '#a5c4ba', 'center', 'middle');
    txt(ctx, val, px + pw / 2, 28, fb(12), col, 'center', 'middle');
  }

  btn(ctx, HUD_RECTS.vistaBtn, 'VISTA [V]', CANAL_MID, GOLD_T, 10);
  btn(ctx, HUD_RECTS.marketBtn, 'MARKET [B]', '#7d6224', PARCH, 10);
  btn(ctx, HUD_RECTS.muteBtn, state.soundMuted ? 'OFF' : 'SFX', '#2c4c45', PARCH, 9.2);
  btn(ctx, HUD_RECTS.endDayBtn, 'END DAY ▶ [SPC]', TERRA, PARCH, 10.5);
  ctx.restore();
}

function drawBedInspectorCard(ctx, state) {
  const x = 958, y = 52, w = 314, h = 130;
  card(ctx, x, y, w, h);
  const bed = state.beds[state.hoveredBed >= 0 ? state.hoveredBed : state.selectedBed] ?? state.beds[0];
  const crop = bed.cropId ? getCropById(bed.cropId) : null;
  const synergy = getBedCompanionSynergy(state.beds, bed.id);
  const { season } = getSeasonForDay(state.day);
  const tomorrowMoist = predictTomorrowMoisture(bed, getWeatherForDay(Math.min(TOTAL_DAYS, state.day + 1)));

  ctx.save();
  ribbon(ctx, x, y, w, 22, `BED #${bed.id + 1} · SOIL CARRY-OVER`, synergy.bonusPct > 0 ? synergy.label : bed.mulched ? 'MULCH ½ EVAP' : `BED #${bed.id + 1}`, synergy.bonusPct > 0 ? '#9be0a8' : GOLD_T, 10);
  rr(ctx, x + 8, y + 30, 56, 66, 6, PARCH_D, INK, 1.3);
  if (crop) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 9, y + 31, 54, 64, 5); ctx.clip();
    drawCropAtStage(ctx, crop.id, bed.stage, x + 36, y + 81, 0.85, bed.wilted, state.time, bed.id);
    ctx.restore();
  } else {
    txt(ctx, 'OPEN', x + 36, y + 58, fb(9), '#6b5340', 'center');
    txt(ctx, 'LOAM', x + 36, y + 70, fb(9), '#6b5340', 'center');
  }

  const ix = x + 72;
  txt(ctx, crop ? crop.name : 'Resting Loam Bed', ix, y + 41, fs(13));
  if (crop) {
    const val = getCropMarketPrice(crop.id, season.id, bed.tilth >= 75, synergy.bonusPct);
    const st = bed.wilted ? 'WILTED — Prune with Shears [H]'
      : bed.stage === 4 ? `RIPE! Worth ${val}g${bed.tilth >= 75 || synergy.bonusPct > 0 ? ' ★' : ''}`
      : `Stage ${bed.stage}/4 (${STAGE_LABELS[bed.stage]}) · ${Math.max(1, crop.daysToMature - bed.daysGrown)}d left`;
    txt(ctx, st, ix, y + 56, fb(9.8), bed.wilted ? '#a62d1c' : bed.stage === 4 ? '#9e5d06' : '#1f6639');
  } else txt(ctx, 'Rest overnight for +8% Soil Tilth', ix, y + 56, fb(9.8), '#2e6338');

  meter(ctx, ix, y + 65, 232, 13, bed.moisture / 100, bed.moisture < 28 ? TERRA : '#288594', `MOISTURE ${bed.moisture}%  ->  ~${tomorrowMoist}% tomorrow`);
  meter(ctx, ix, y + 83, 232, 13, bed.tilth / 100, bed.tilth >= 75 ? '#c98e1e' : '#3d8746', `SOIL TILTH ${bed.tilth}%  ·  ${bed.tilth >= 75 ? 'RICH (+25% PRIZE)' : bed.tilth >= 40 ? 'BALANCED' : 'TIRED'}`);

  rr(ctx, x + 8, y + 102, w - 16, 22, 4.5, PARCH_D, '#c4ad80', 1);
  const ac = getCropById(state.selectedSeedId);
  const msg = state.activeTool === 'water' ? 'Copper Can [W] · +54% moisture · Basil/Marigold +25%'
    : state.activeTool === 'harvest' ? 'Brass Shears [H] · Pick ripe crops or prune wilt'
    : state.activeTool === 'compost' ? 'Compost [C] · +34% tilth, ½ evap & frost shield'
    : `Seed [1-6]: Sow ${ac?.shortName ?? ''} in any open bed`;
  txt(ctx, msg, x + 14, y + 116, fb(9.2), '#382518');
  ctx.restore();
}

function drawOrderBoardCard(ctx, state) {
  const x = 958, y = 188, w = 314, h = 152, { season } = getSeasonForDay(state.day);
  card(ctx, x, y, w, h);
  ctx.save();
  const reqs = Object.entries(season.contract.requirements);
  const fairHave = reqs.reduce((s, [cid, n]) => s + Math.min(n, state.fairDelivered[cid] ?? 0), 0);
  const fairNeed = reqs.reduce((s, [, n]) => s + n, 0);
  const fairWon = state.fairCompletedSeasons.includes(season.id);
  ribbon(ctx, x, y, w, 22, 'VILLAGE ORDER BOARD', fairWon ? '★ FAIR RIBBON WON!' : `DAY-7 FAIR: ${fairHave}/${fairNeed}`, GOLD_T, 10.2);

  const rc = HUD_RECTS.orderRowStart;
  for (let i = 0; i < state.orders.length; i++) {
    const o = state.orders[i], crop = getCropById(o.cropId), ry = rc.y + i * (rc.h + rc.gap);
    const have = getBasketCountForCrop(state, o.cropId), ready = canFillOrder(state, o);
    rr(ctx, rc.x, ry, rc.w, rc.h, 5.5, o.filled ? '#e0edd8' : ready ? '#faecc0' : '#f2e8cf', o.filled ? '#367a44' : ready ? '#c98818' : '#bda880', ready ? 1.6 : 1.1);
    drawCropIcon(ctx, o.cropId, rc.x + 18, ry + 19, 0.5);
    txt(ctx, `${o.qty}x ${crop ? crop.name : o.cropId}`, rc.x + 36, ry + 13, fb(10.2));
    txt(ctx, o.filled ? `${o.customer} · Delivered!` : `${o.customer} · ${Math.max(0, o.dueDayInSeason - state.day)}d · basket ${Math.min(have, o.qty)}/${o.qty}`, rc.x + 36, ry + 26, fb(8.6), '#594434');
    txt(ctx, `${computeOrderGold(o, season.id)}g`, rc.x + 244, ry + 20, fb(10.5), '#8f5208', 'right');
    btn(ctx, { x: rc.x + 249, y: ry + 6, w: 48, h: 24 }, o.filled ? '✓DONE' : 'GIVE', o.filled ? '#2b6e44' : ready ? '#1f7046' : '#968b78', PARCH, o.filled ? 8.8 : 9.6);
  }
  ctx.restore();
}

function drawSeasonGoalsCard(ctx, state) {
  const x = 958, y = 346, w = 314, h = 120;
  card(ctx, x, y, w, h);
  ctx.save();
  ribbon(ctx, x, y, w, 22, 'SEASON GOALS', `FEATS ${state.feats.size}/12 · SYNERGY ${state.synergyHarvests}`, GOLD_T, 10.2);
  const goals = getSeasonGoalsProgress(state);
  for (let i = 0; i < goals.length; i++) {
    const g = goals[i], gy = y + 31 + i * 21.5, bx = x + 105, bw = 148;
    txt(ctx, g.label, x + 9, gy + 7, fb(9.6), INK, 'left', 'middle');
    rr(ctx, bx, gy + 1, bw, 11.5, 5.5, '#d9ceb4', INK, 1.1);
    const pct = Math.max(0, Math.min(1, g.current / Math.max(1, g.target)));
    if (pct > 0) rr(ctx, bx + 1.5, gy + 2.5, Math.max(6, (bw - 3) * pct), 8.5, 4, g.color, null, 0);
    txt(ctx, g.text, x + w - 9, gy + 7, fb(9.6), '#473426', 'right', 'middle');
  }
  ctx.restore();
}

function drawSeasonAlmanacCard(ctx, state) {
  const x = 958, y = 472, w = 314, h = 136;
  const { season, nextSeason, seasonIdx, dayInSeason } = getSeasonForDay(state.day);
  const weather = getWeatherForDay(state.day);
  card(ctx, x, y, w, h);
  ctx.save();
  ribbon(ctx, x, y, w, 22, 'SEASON CALENDAR', `DAY ${state.day}/${TOTAL_DAYS} · ${season.name} D${dayInSeason}`, GOLD_T, 10.2);
  for (let i = 0; i < SEASONS.length; i++) {
    const tx = x + 8 + i * 75.5, act = i === seasonIdx;
    rr(ctx, tx, y + 30, 71, 18, 4.5, act ? CANAL : PARCH_D, act ? GOLD : INK, act ? 1.5 : 1);
    txt(ctx, SEASONS[i].name, tx + 35.5, y + 39.5, fb(8.5), act ? GOLD_T : '#5c4a3a', 'center', 'middle');
  }
  rr(ctx, x + 8, y + 54, w - 16, 44, 5, '#efe4c8', '#c7b080', 1);
  txt(ctx, `★ ${season.name}: ${season.bonusLabel}`, x + 14, y + 67, fb(9.2), '#1d5e35', 'left', 'middle');
  txt(ctx, `→ NEXT (${nextSeason.name}): ${season.nextHint}`, x + 14, y + 85, fb(9), '#994318', 'left', 'middle');
  rr(ctx, x + 8, y + 103, w - 16, 26, 5, '#e8dcc0', '#bca474', 1);
  drawWeatherGlyph(ctx, weather.id, x + 23, y + 116, 5.8);
  txt(ctx, `TODAY: ${weather.label} (${weather.effectTag})`, x + 38, y + 116.5, fb(9.4), CANAL, 'left', 'middle');
  ctx.restore();
}

function drawBottomInventoryDock(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  const basket = getHarvestBasketSummary(state);
  const visible = getFilteredCropIds(state.seedFilter);

  ctx.save();
  ctx.fillStyle = '#dfcfb0'; ctx.fillRect(0, 614, 1280, 106);
  ctx.strokeStyle = CANAL; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(0, 614); ctx.lineTo(1280, 614); ctx.stroke();

  txt(ctx, 'TOOLS IN HAND', 14, 626, fb(9.2), CANAL);
  txt(ctx, 'SEED SATCHEL · 12 CROPS [1-6 · TAB]', 234, 626, fb(9.2), CANAL);
  txt(ctx, `HARVEST BASKET (${basket.totalItems} ITEMS)`, 884, 626, fb(9.2), CANAL);

  const ft = HUD_RECTS.filterTabStart;
  for (let i = 0; i < SEED_FILTERS.length; i++) {
    const f = SEED_FILTERS[i], fx = ft.x + i * (ft.w + ft.gap), act = state.seedFilter === f.id;
    rr(ctx, fx, ft.y, ft.w, ft.h, 4, act ? CANAL : PARCH, INK, 1.1);
    txt(ctx, f.label, fx + ft.w / 2, ft.y + ft.h / 2 + 0.5, fb(8.2), act ? GOLD_T : '#4a3525', 'center', 'middle');
  }

  drawToolCard(ctx, HUD_RECTS.tools.water, 'Water Can', '[W]', `${state.waterLeft}/${state.waterMax}`, state.activeTool === 'water', (c, cx, cy) => drawWateringCan(c, cx - 2, cy + 4, 0.78, 0.16, false, 0));
  drawToolCard(ctx, HUD_RECTS.tools.harvest, 'Shears', '[H]', 'Pick', state.activeTool === 'harvest', (c, cx, cy) => drawShearsIcon(c, cx, cy + 2, 0.84));
  drawToolCard(ctx, HUD_RECTS.tools.compost, 'Compost', '[C]', `x${state.compostCount}`, state.activeTool === 'compost', (c, cx, cy) => drawCompostIcon(c, cx, cy + 3, 0.84));

  const sl = HUD_RECTS.seedSlotStart;
  for (let i = 0; i < visible.length; i++) {
    const cid = visible[i], c = CROP_CATALOG[cid], sx = sl.x + i * (sl.w + sl.gap), sy = sl.y;
    const act = state.activeTool === 'seed' && state.selectedSeedId === cid, cnt = state.seeds[cid] ?? 0;
    const mult = getSeasonMultiplier(cid, season.id);
    card(ctx, sx, sy, sl.w, sl.h, act ? '#faedc0' : PARCH, 7, act ? 2.2 : 1.4);
    if (act) rr(ctx, sx - 1.5, sy - 1.5, sl.w + 3, sl.h + 3, 8, null, TERRA, 2);
    txt(ctx, `[${i + 1}]`, sx + 5, sy + 12, fb(8.8));
    if (c.companionAura) tag(ctx, sx + sl.w - 40, sy + 3, 37, 13, '+25%', '#1f6e49', PARCH);
    else if (mult > 1.05) tag(ctx, sx + sl.w - 40, sy + 3, 37, 13, `★x${mult.toFixed(1)}`, '#bf7c19', PARCH);
    else if (c.category === 'jackpot') tag(ctx, sx + sl.w - 46, sy + 3, 43, 13, 'JACKPOT', CANAL, GOLD_T);
    else if (c.regrowDays > 0) tag(ctx, sx + sl.w - 44, sy + 3, 41, 13, 'REGROW', '#246669', PARCH);
    drawCropIcon(ctx, cid, sx + sl.w / 2, sy + 39, cid === 'sunflower' ? 0.52 : 0.62);
    txt(ctx, c.shortName, sx + sl.w / 2, sy + 59, fb(10), INK, 'center');
    txt(ctx, `x${cnt}`, sx + 6, sy + 71, fb(9.5), cnt > 0 ? '#1f6635' : '#a6331e');
    txt(ctx, `${c.daysToMature}d·${c.seedCost}g`, sx + sl.w - 6, sy + 71, fb(9.5), '#6e4b1c', 'right');
  }

  card(ctx, 882, 634, 390, 78, PARCH, 7.5, 1.7);
  if (basket.items.length === 0) {
    txt(ctx, 'Harvest ripe crops with Shears [H]', 1020, 667, `italic 11.2px ${SERIF}`, '#735e4a', 'center');
    txt(ctx, 'to fill Village Orders or Sell!', 1020, 684, `italic 11.2px ${SERIF}`, '#735e4a', 'center');
  } else {
    const n = Math.min(5, basket.items.length), iw = n <= 4 ? 61 : Math.floor((266 - 4 * (n - 1)) / n);
    for (let i = 0; i < n; i++) {
      const it = basket.items[i], ix = 890 + i * (iw + 4), iy = 641;
      rr(ctx, ix, iy, iw, 64, 5.5, it.inSeason ? '#faecc0' : '#f2e8cf', it.inSeason ? '#c98818' : '#b8a27c', 1.3);
      drawCropIcon(ctx, it.cropId, ix + iw / 2, iy + 24, n <= 4 ? 0.55 : 0.48);
      txt(ctx, `x${it.count}${it.prize > 0 ? '★' : ''}`, ix + iw / 2, iy + 46, fb(10.2), INK, 'center');
      txt(ctx, `${it.value}g`, ix + iw / 2, iy + 58, fb(9), it.inSeason ? '#945506' : '#574636', 'center');
    }
  }
  const sb = HUD_RECTS.sellBtn;
  card(ctx, sb.x, sb.y, sb.w, sb.h, basket.totalItems > 0 ? '#1f6e49' : '#8f8370', 7, 1.6);
  txt(ctx, 'SELL ALL [S]', sb.x + sb.w / 2, sb.y + 23, fb(10.5), PARCH, 'center');
  txt(ctx, `+${basket.totalValue}g`, sb.x + sb.w / 2, sb.y + 46, fb(14.5), basket.totalItems > 0 ? GOLD_T : '#dfd6c5', 'center');
  ctx.restore();
}

function tag(ctx, x, y, w, h, text, bg, fg) {
  rr(ctx, x, y, w, h, 3.5, bg, null, 0);
  txt(ctx, text, x + w / 2, y + h / 2 + 0.5, fb(7.8), fg, 'center', 'middle');
}

function drawToolCard(ctx, r, title, keyLabel, sub, active, iconFn) {
  card(ctx, r.x, r.y, r.w, r.h, active ? '#faedc0' : PARCH, 7, active ? 2.2 : 1.4);
  if (active) rr(ctx, r.x - 1.5, r.y - 1.5, r.w + 3, r.h + 3, 8, null, TERRA, 2);
  txt(ctx, keyLabel, r.x + 5, r.y + 12, fb(8.8));
  txt(ctx, sub, r.x + r.w - 5, r.y + 12, fb(8.8), CANAL, 'right');
  iconFn(ctx, r.x + r.w / 2, r.y + 39);
  txt(ctx, title, r.x + r.w / 2, r.y + 70, fb(9.8), INK, 'center');
}

function drawToastBanner(ctx, state) {
  if (!state.toast || state.toast.timer <= 0 || state.mode !== 'playing') return;
  ctx.save(); ctx.font = fb(11.2);
  const w = Math.min(680, ctx.measureText(state.toast.text).width + 28), x = (state.vistaMode ? 640 : 476) - w / 2;
  card(ctx, x, 52, w, 25, CANAL, 12, 1.5);
  txt(ctx, state.toast.text, x + w / 2, 65, fb(11.2), GOLD_T, 'center', 'middle');
  ctx.restore();
}

function drawTitleOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(18,28,24,0.58)'; ctx.fillRect(0, 0, 1280, 720);
  card(ctx, 250, 118, 780, 466, PARCH, 14, 2.8);
  rr(ctx, 262, 130, 756, 442, 10, null, GOLD, 1.5);
  txt(ctx, 'CANAL-SIDE HERITAGE ALLOTMENT  ·  PLOT NO. 7', 640, 160, fb(12), CANAL, 'center');
  txt(ctx, 'EMBERBROOK ALLOTMENTS', 640, 204, fs(38), INK, 'center');
  txt(ctx, '12 heirloom crops across 20 raised terraced beds & 4 canal seasons. Soil, water & companion synergy carry over!', 640, 234, `italic 14.5px ${SERIF}`, '#4f3828', 'center');
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const cid = CROP_ORDER[i], c = CROP_CATALOG[cid], cx = 335 + (i % 6) * 122, cy = 262 + Math.floor(i / 6) * 68;
    card(ctx, cx - 54, cy, 108, 60, '#efe3c6', 7, 1.3);
    drawCropIcon(ctx, cid, cx - 28, cy + 32, 0.6);
    txt(ctx, c.shortName, cx - 4, cy + 25, fb(10.5));
    txt(ctx, `${c.daysToMature}d · ${c.companionAura ? '+25%' : c.regrowDays ? 'Regrow' : c.category === 'jackpot' ? 'Jackpot' : 'Fast'}`, cx - 4, cy + 43, fb(9.2), '#6b4a26');
  }
  txt(ctx, '20 Terraced Beds · 7-Day Weather Forecast · Companion Synergy (+25%) · Named Village Orders · 4 Fairs · 12 Feats', 640, 420, fb(11.8), CANAL, 'center');
  txt(ctx, 'Mouse Click or WASD/Arrows + [E] | [1-6] Seeds · [Tab] Pages · [W/H/C] Tools · [V] Poster Vista · [F] Fountain · [Space] End Day', 640, 446, `11.2px ${SANS}`, '#5c4432', 'center');
  btn(ctx, HUD_RECTS.titleStartBtn, 'OPEN GARDEN GATE  ·  [ENTER]', TERRA, PARCH, 15.5);
  ctx.restore();
}

function drawDayEndOverlay(ctx, state) {
  const s = state.lastDaySummary;
  if (!s) return;
  const { seasonIdx, dayInSeason } = getSeasonForDay(state.day), forecast = getSeasonForecast(seasonIdx);
  ctx.save();
  ctx.fillStyle = 'rgba(18,28,24,0.44)'; ctx.fillRect(0, 46, 952, 568);
  const x = 180, y = 114, w = 602, h = 456;
  card(ctx, x, y, w, h, PARCH, 12, 2.6);
  rr(ctx, x + 2, y + 2, w - 4, 42, [10, 10, 0, 0], CANAL, null, 0);
  txt(ctx, `DAWN LEDGER  ·  DAY ${s.completedDay} COMPLETE`, x + 18, y + 27, fs(17.5), GOLD_T);
  txt(ctx, `NOW: ${s.seasonName} DAY ${s.dayInSeason}`, x + w - 18, y + 27, fb(12), '#cfe8e0', 'right');

  const stats = [
    ['CROPS GREW OVERNIGHT', `+${s.grewCount} of 20 beds`, '#1e6638', '#e3f0da'],
    ['NEWLY RIPE TO PICK', `${s.becameRipe} ready`, '#995a06', '#faecc0'],
    ['SOIL MOISTURE CARRIED', `${s.avgMoisture}% avg`, '#1c5d69', '#dfeef0'],
    ['SOIL TILTH CARRIED', `${s.avgTilth}% avg`, '#6e4912', '#f2e6c8'],
    ['DEEP-SOAK CARRY GROWTH', `${s.deepCarryCount} beds`, CANAL, '#e2ece9'],
    ['WILTS / SHIELD SAVED', `${s.wiltedCount} wilted · ${s.frostSaved + (s.synergyProtected ?? 0)} saved`, s.wiltedCount > 0 ? '#a82d1b' : '#266634', '#f2e6dc'],
  ];
  for (let i = 0; i < stats.length; i++) {
    const bx = x + 18 + (i % 2) * 288, by = y + 54 + Math.floor(i / 2) * 62, [lbl, val, col, bg] = stats[i];
    card(ctx, bx, by, 278, 52, bg, 7.5, 1.4);
    txt(ctx, lbl, bx + 12, by + 17, fb(9), '#5e4b3c');
    txt(ctx, val, bx + 12, by + 39, fb(16), col);
  }

  const fy = y + 248;
  card(ctx, x + 18, fy, w - 36, 94, '#efe4c8', 8, 1.4);
  txt(ctx, `7-DAY ${s.seasonName} WEATHER FORECAST  ·  TODAY: ${s.weather.label.toUpperCase()}`, x + 30, fy + 16, fb(10), CANAL);
  for (let i = 0; i < forecast.length; i++) {
    const f = forecast[i], cx = x + 28 + i * 78, today = f.dayInSeason === dayInSeason;
    rr(ctx, cx, fy + 25, 72, 42, 5.5, today ? '#fff5d4' : PARCH, today ? TERRA : '#bca474', today ? 1.8 : 1.1);
    txt(ctx, f.isFairDay ? 'D7 ★FAIR' : `DAY ${f.dayInSeason}`, cx + 36, fy + 35, fb(8.5), today ? TERRA : INK, 'center', 'middle');
    drawWeatherGlyph(ctx, f.weather.id, cx + 18, fy + 53, 5.4);
    txt(ctx, f.weather.effectTag, cx + 48, fy + 54, fb(8.2), f.weather.frostRisk ? '#2f5c78' : '#4f3c2c', 'center', 'middle');
  }
  txt(ctx, describeWeatherImpact(s.weather), x + 30, fy + 82, fb(9.8), '#544030');
  txt(ctx, s.seasonChanged ? `★ NEW SEASON: ${s.seasonName}! Fresh Village Orders, Multipliers & Day-7 Fair active!` : 'Tip: Mulched beds halve evaporation & block Hoarfrost; Sun Marigold shields adjacent dry beds.', x + w / 2, fy + 116, fb(10.5), s.seasonChanged ? TERRA : '#544030', 'center');
  btn(ctx, HUD_RECTS.dayEndNextBtn, 'STEP INTO MORNING GARDEN  ·  [SPACE]', TERRA, PARCH, 13);
  ctx.restore();
}

function drawShopAlmanacOverlay(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  ctx.save();
  ctx.fillStyle = 'rgba(18,28,24,0.6)'; ctx.fillRect(0, 0, 1280, 720);
  card(ctx, 148, 58, 984, 594, PARCH, 14, 2.8);
  txt(ctx, "MAREN'S SEED MARKET (12 CROPS) & BOTANICAL ALMANAC", 172, 90, fs(20.5));
  txt(ctx, `GOLD: ${state.gold}g  ·  COMPOST: ${state.compostCount}  ·  FEATS: ${state.feats.size}/12`, 172, 112, fb(12.5), '#945806');
  btn(ctx, HUD_RECTS.shopCloseBtn, 'CLOSE [B]', TERRA, PARCH, 12);

  txt(ctx, '12 HEIRLOOM SEED PACKETS (CLICK TO BUY)', 172, 138, fb(11), CANAL);
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const cid = CROP_ORDER[i], c = CROP_CATALOG[cid], rx = 170 + (i % 2) * 314, ry = 148 + Math.floor(i / 2) * 70;
    card(ctx, rx, ry, 304, 62, isCropInSeason(cid, season.id) ? '#faecc0' : '#f2e8cf', 7, 1.3);
    drawCropIcon(ctx, cid, rx + 24, ry + 32, 0.56);
    txt(ctx, `${c.shortName} (${c.daysToMature}d${c.regrowDays ? '↻' : ''})`, rx + 48, ry + 17, fb(11));
    txt(ctx, c.companionAura ? `${c.companionAura.label} aura` : `${c.category.toUpperCase()} · x${state.seeds[cid] ?? 0}`, rx + 48, ry + 32, `9.5px ${SANS}`, c.companionAura ? '#1c7542' : '#5e4736');
    txt(ctx, `Base ${c.baseValue}g`, rx + 48, ry + 48, `9px ${SANS}`, '#6b5340');
    btn(ctx, { x: rx + 186, y: ry + 15, w: 54, h: 30 }, `+1 ${c.seedCost}g`, state.gold >= c.seedCost ? '#1f6e49' : '#968773', PARCH, 9.5);
    btn(ctx, { x: rx + 244, y: ry + 15, w: 54, h: 30 }, `+3 ${c.seedCost * 3}g`, state.gold >= c.seedCost * 3 ? CANAL : '#968773', GOLD_T, 9.5);
  }

  card(ctx, 170, 574, 618, 56, '#efe2c4', 8, 1.4);
  drawCompostIcon(ctx, 200, 603, 0.8);
  txt(ctx, 'Compost & Straw Mulch (+34% Tilth · ½ Evaporation · Frost Shield)', 232, 596, fb(12));
  txt(ctx, `In shed: ${state.compostCount} packs. Also earned free by pruning wilted stalks.`, 232, 614, `10.2px ${SANS}`, '#5c4635');
  btn(ctx, { x: 656, y: 586, w: 120, h: 32 }, `BUY +1 (${COMPOST_COST}g)`, state.gold >= COMPOST_COST ? '#996012' : '#968773', PARCH, 10.5);

  txt(ctx, '12 BOTANICAL FEATS (+120 PTS EACH)', 806, 138, fb(11), CANAL);
  for (let i = 0; i < FEAT_DEFS.length; i++) {
    const f = FEAT_DEFS[i], ok = state.feats.has(f.id), fy = 148 + i * 40;
    card(ctx, 804, fy, 310, 35, ok ? '#e2f0da' : '#f2e8cf', 6, 1.2);
    txt(ctx, `${ok ? '★' : '○'} ${f.name}`, 814, fy + 14, fb(10.2), ok ? '#1d6336' : '#85705c');
    txt(ctx, f.desc, 824, fy + 27, `9px ${SANS}`, '#614d3d');
  }
  ctx.restore();
}

function drawGameOverOverlay(ctx, state) {
  const result = computeFinalGrade(state);
  ctx.save();
  ctx.fillStyle = 'rgba(18,28,24,0.58)'; ctx.fillRect(0, 0, 1280, 720);
  const x = 212, y = 74, w = 856, h = 562;
  card(ctx, x, y, w, h, PARCH, 14, 2.8);
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 10, null, GOLD, 1.6);

  txt(ctx, state.isVictory ? 'EMBERBROOK YEAR-END ALMANAC · 12 CROPS · 20 BEDS · 28 DAYS COMPLETE' : 'ALLOTMENT LEDGER CLOSED · GAME OVER', 640, y + 38, fb(12.2), state.isVictory ? CANAL : '#a82d1c', 'center');
  txt(ctx, state.isVictory ? result.ribbon.toUpperCase() : 'PLOT FALLOW', 640, y + 74, fs(34), INK, 'center');
  txt(ctx, state.endReason || 'Season closed.', 640, y + 100, `italic 13.5px ${SERIF}`, '#5c4432', 'center');

  card(ctx, x + 28, y + 120, 152, 134, '#faecc0', 12, 2);
  ctx.fillStyle = CANAL; ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 104, y + 178, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  txt(ctx, result.grade, x + 104, y + 193, fs(44), GOLD_T, 'center');
  txt(ctx, `FINAL ${result.totalScore}`, x + 104, y + 241, fb(11), '#6b4510', 'center');

  const kpis = [
    ['FINAL TREASURY & ORDERS', `${state.gold}g · ${state.totalOrdersFilled} Orders Filled`, '#faecc0', '#8f5206'],
    ['CROPS HARVESTED', `${state.totalHarvests} total (${state.prizeHarvests} Prize ★)`, '#e2f0da', '#1d5e35'],
    ['SOIL & SYNERGY STEWARDSHIP', `${result.avgTilth}% Avg Tilth · ${state.synergyHarvests} Synergy`, '#dfecea', CANAL],
    ['FEATS & FAIR RIBBONS', `${state.feats.size}/12 Feats · ${state.fairCompletedSeasons.length}/4 Fairs`, '#f2e3d5', '#993f20'],
  ];
  for (let i = 0; i < kpis.length; i++) {
    const kx = x + 196 + (i % 2) * 320, ky = y + 120 + Math.floor(i / 2) * 70, [lbl, val, bg, col] = kpis[i];
    card(ctx, kx, ky, 310, 62, bg, 8, 1.4);
    txt(ctx, lbl, kx + 14, ky + 20, fb(9.6), '#635041');
    txt(ctx, val, kx + 14, ky + 44, fb(14.2), col);
  }

  txt(ctx, 'FOUR-SEASON HARVEST RECORD', x + 30, y + 278, fb(11), CANAL);
  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i], snap = state.seasonHistory.find((h) => h.seasonId === s.id), sx = x + 28 + i * 202, sy = y + 289;
    card(ctx, sx, sy, 192, 72, '#f2e8cf', 8, 1.4);
    rr(ctx, sx + 2, sy + 2, 188, 22, [6, 6, 0, 0], s.badgeBg, null, 0);
    txt(ctx, s.name, sx + 96, sy + 16, fb(10.5), PARCH, 'center');
    txt(ctx, snap ? (snap.fairWon ? '★ Fair Ribbon Won' : 'Fair Missed') : 'Not Reached', sx + 96, sy + 41, fb(11), INK, 'center');
    txt(ctx, snap ? `Wilts: ${snap.wilts} · ${snap.goldAtEnd}g` : '—', sx + 96, sy + 59, `10px ${SANS}`, '#5e4938', 'center');
  }

  txt(ctx, `BOTANICAL FEATS EARNED (${state.feats.size}/12)`, x + 30, y + 385, fb(10.8), CANAL);
  let fx = x + 28, fy = y + 396;
  for (const f of FEAT_DEFS) {
    const ok = state.feats.has(f.id), label = `${ok ? '★' : '○'} ${f.name}`;
    ctx.font = fb(9.6);
    const pw = ctx.measureText(label).width + 14;
    if (fx + pw > x + w - 26) { fx = x + 28; fy += 25; }
    rr(ctx, fx, fy, pw, 20, 5, ok ? '#e2f0da' : '#eae0c8', ok ? '#2f7a44' : '#b8a68a', 1.2);
    txt(ctx, label, fx + 7, fy + 13.5, fb(9.6), ok ? '#1b5930' : '#857362');
    fx += pw + 5;
  }
  btn(ctx, HUD_RECTS.gameOverRestartBtn, 'START NEW YEAR  ·  [R]', TERRA, PARCH, 14.5);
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

  if (state.vistaMode) {
    if (inside(px, py, HUD_RECTS.vistaCalSign)) return { type: 'toggle_vista' };
    if (inside(px, py, VISTA_BASKET_RECT)) return { type: 'sell_basket' };
    const crateSlots = getVistaSeedCrateSlots(), visible = getFilteredCropIds(state.seedFilter);
    for (let i = 0; i < crateSlots.length; i++) {
      if (inside(px, py, crateSlots[i]) && visible[i]) return { type: 'select_seed', cropId: visible[i] };
    }
    const world = screenToWorld(px, py, state);
    if (inside(world.x, world.y, CISTERN_RECT)) return { type: 'refill_cistern' };
    for (let i = 0; i < BED_COUNT; i++) if (inside(world.x, world.y, getBedRect(i))) return { type: 'bed', bedIndex: i };
    return null;
  }

  if (inside(px, py, HUD_RECTS.vistaBtn)) return { type: 'toggle_vista' };
  if (inside(px, py, HUD_RECTS.endDayBtn)) return { type: 'end_day' };
  if (inside(px, py, HUD_RECTS.muteBtn)) return { type: 'toggle_mute' };
  if (inside(px, py, HUD_RECTS.marketBtn) || inside(px, py, MARKET_STALL_RECT)) return { type: 'open_shop' };
  if (inside(px, py, COMPOST_BIN_RECT)) return { type: 'select_tool', tool: 'compost' };
  if (inside(px, py, HUD_RECTS.sellBtn)) return { type: 'sell_basket' };
  if (inside(px, py, CISTERN_RECT)) return { type: 'refill_cistern' };

  const rc = HUD_RECTS.orderRowStart;
  for (let i = 0; i < state.orders.length; i++) {
    if (inside(px, py, { x: rc.x, y: rc.y + i * (rc.h + rc.gap), w: rc.w, h: rc.h })) return { type: 'fill_order', orderIndex: i };
  }
  const ft = HUD_RECTS.filterTabStart;
  for (let i = 0; i < SEED_FILTERS.length; i++) {
    if (inside(px, py, { x: ft.x + i * (ft.w + ft.gap), y: ft.y, w: ft.w, h: ft.h })) return { type: 'select_filter', filterId: SEED_FILTERS[i].id };
  }
  for (const tool of ['water', 'harvest', 'compost']) {
    if (inside(px, py, HUD_RECTS.tools[tool])) return { type: 'select_tool', tool };
  }
  const visible = getFilteredCropIds(state.seedFilter), sl = HUD_RECTS.seedSlotStart;
  for (let i = 0; i < visible.length; i++) {
    if (inside(px, py, { x: sl.x + i * (sl.w + sl.gap), y: sl.y, w: sl.w, h: sl.h })) return { type: 'select_seed', cropId: visible[i] };
  }
  for (let i = 0; i < BED_COUNT; i++) if (inside(px, py, getBedRect(i))) return { type: 'bed', bedIndex: i };
  return null;
}
