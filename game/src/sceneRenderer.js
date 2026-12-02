// Living sunlit canal-side garden world renderer for Emberbrook Allotments:
// Cohesive deep-canal-green, terracotta & gold panorama with rolling hills, timber canal mill,
// shimmering Emberbrook Canal, rose picket fence, stone Canal Fountain, Scarecrow, Maren's Stall,
// Compost Bin, 20 raised cedar beds, Gardener Maren, wildlife, and diegetic Vista crate & basket.

import { CROP_CATALOG, getFilteredCropIds } from './crops.js';
import { getSeasonForDay, getWeatherForDay } from './seasons.js';
import { getBedCompanionSynergy } from './soil.js';
import { BED_GEOMETRY, getBedBounds, getCameraTransform, getHarvestBasketSummary } from './gardenState.js';
import { drawCropIcon, drawSoilBed } from './plantRenderer.js';
import { drawGardenerWithTool, drawParticles, drawWateringCan } from './gardenerRenderer.js';
import { renderGardenWildlife } from './pollinators.js';

const INK = '#241710';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const SERIF = 'Georgia, "Palatino Linotype", serif';
const WORLD_W = 1080;

export const CISTERN_RECT = { x: 548, y: 92, w: 124, h: 64 };
export const MARKET_STALL_RECT = { x: 8, y: 262, w: 96, h: 158 };
export const COMPOST_BIN_RECT = { x: 10, y: 444, w: 92, h: 132 };
export const VISTA_BASKET_RECT = { x: 874, y: 604, w: 386, h: 104 };

export function getVistaSeedCrateSlots() {
  return Array.from({ length: 6 }, (_, i) => ({ x: 34 + i * 65, y: 604, w: 60, h: 72 }));
}

export function getBedRect(bedIndex) {
  return getBedBounds(bedIndex);
}

function dot(ctx, x, y, r, fill, lw = 1.4, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function ell(ctx, x, y, rx, ry, rot, fill, lw = 1.4, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function box(ctx, x, y, w, h, r, fill, lw = 1.6, stroke = INK) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0 && stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function rectFS(ctx, x, y, w, h, fill, lw = 1.6, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
}

export function renderGardenScene(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  const weather = getWeatherForDay(state.day);
  const { zoom, camX, camY } = getCameraTransform(state);
  const vista = Boolean(state.vistaMode);

  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  drawMeadowLawn(ctx, season, state.time);
  drawSkyHillsAndCanal(ctx, season, state.time);
  drawPicketFenceAndRoses(ctx, season);
  drawTerracottaPathways(ctx, season);
  drawCanalFountain(ctx, state.time, state.cisternRefillsLeft);

  if (!vista) {
    drawScarecrow(ctx, state.time);
    drawMarketStall(ctx);
    drawCompostBinAndWheelbarrow(ctx, state);
  }
  drawRightHedgerow(ctx, season);

  const gardenerRow = Math.max(0, Math.min(BED_GEOMETRY.rows - 1, Math.floor((state.gardener.y - BED_GEOMETRY.startY + 20) / (BED_GEOMETRY.height + BED_GEOMETRY.gapY))));
  let drewGardener = false;
  const pouringBed = state.activeTool === 'water' && state.gardener.pourTimer > 0 ? state.selectedBed : -1;

  for (let row = 0; row < BED_GEOMETRY.rows; row++) {
    for (let col = 0; col < BED_GEOMETRY.cols; col++) {
      const idx = row * BED_GEOMETRY.cols + col;
      const r = getBedRect(idx);
      const synergy = getBedCompanionSynergy(state.beds, idx);
      drawSoilBed(ctx, state.beds[idx], r.x, r.y, r.w, r.h, !vista && state.selectedBed === idx, state.hoveredBed === idx, state.time, synergy, pouringBed === idx, vista, idx === (state.heroBedIndex ?? 3));
    }
    if (row === gardenerRow && !drewGardener) {
      drawGardenerWithTool(ctx, state);
      drewGardener = true;
    }
  }
  if (!drewGardener) drawGardenerWithTool(ctx, state);
  if (!vista) drawFountainPlaque(ctx, state.cisternRefillsLeft);

  renderGardenWildlife(ctx, state);
  drawParticles(ctx, state);

  ctx.fillStyle = season.ambientTint;
  ctx.fillRect(0, 40, WORLD_W, 590);

  if (weather.id === 'rain') {
    ctx.strokeStyle = 'rgba(205, 240, 248, 0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 42; i++) {
      const rx = (i * 73 + state.time * 140) % WORLD_W;
      const ry = 48 + ((i * 59 + state.time * 320) % 560);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  } else if (weather.id === 'frost') {
    ctx.fillStyle = 'rgba(240, 248, 252, 0.65)';
    for (let i = 0; i < 32; i++) {
      const sx = (i * 97 + Math.sin(state.time + i) * 18 + WORLD_W) % WORLD_W;
      const sy = 52 + ((i * 61 + state.time * 24) % 555);
      dot(ctx, sx, sy, 2 + (i % 2), 'rgba(240, 248, 252, 0.65)', 0);
    }
  }
  ctx.restore();

  if (vista) drawDiegeticVistaInventory(ctx, state);
  if (state.dayTransition > 0) {
    ctx.fillStyle = `rgba(22, 24, 24, ${state.dayTransition * 0.48})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function drawMeadowLawn(ctx, season, time) {
  for (let x = 0; x < WORLD_W; x += 58) {
    ctx.fillStyle = Math.floor(x / 58) % 2 === 0 ? season.lawnA : season.lawnB;
    ctx.fillRect(x, 122, 58, 530);
  }
  const flowers = [
    [24, 152, '#faf2dc'], [86, 148, '#f0be3c'], [18, 248, '#de6b48'], [98, 434, '#faf2dc'],
    [156, 608, '#faf2dc'], [320, 606, '#de6b48'], [475, 610, '#f0be3c'], [680, 606, '#faf2dc'],
    [840, 608, '#de6b48'], [966, 224, '#f0be3c'], [982, 398, '#faf2dc'], [134, 154, '#f0be3c'],
    [352, 152, '#de6b48'], [720, 154, '#faf2dc'], [996, 512, '#f0be3c'], [970, 160, '#faf2dc'],
  ];
  for (let i = 0; i < flowers.length; i++) {
    const [fx, fy, col] = flowers[i];
    const sw = Math.sin(time * 2 + i) * 1.1;
    dot(ctx, fx + sw, fy, 3.4, col, 0.85);
    dot(ctx, fx + sw, fy, 1.3, '#e0a224', 0);
  }
}

function drawSkyHillsAndCanal(ctx, season, time) {
  const skyGrad = ctx.createLinearGradient(0, 40, 0, 86);
  skyGrad.addColorStop(0, season.skyTop);
  skyGrad.addColorStop(1, season.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 40, WORLD_W, 46);

  // Golden morning sun glow
  const sunX = 768;
  const sunGrad = ctx.createRadialGradient(sunX, 60, 4, sunX, 60, 56);
  sunGrad.addColorStop(0, 'rgba(255, 240, 178, 0.92)');
  sunGrad.addColorStop(0.4, 'rgba(255, 220, 130, 0.32)');
  sunGrad.addColorStop(1, 'rgba(255, 220, 130, 0)');
  dot(ctx, sunX, 60, 56, sunGrad, 0);
  dot(ctx, sunX, 58, 10, '#fff3c4', 0);

  // Clouds positioned clear of top-left title typography
  for (const [cx, cy, r] of [[420, 55, 11], [435, 53, 13], [449, 56, 9], [568, 55, 12], [584, 53, 14], [600, 56, 10], [890, 56, 11], [905, 54, 13]]) {
    dot(ctx, cx, cy, r, 'rgba(252, 246, 232, 0.82)', 0);
  }

  ctx.fillStyle = season.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 84);
  ctx.quadraticCurveTo(160, 56, 350, 77);
  ctx.quadraticCurveTo(560, 52, 760, 75);
  ctx.quadraticCurveTo(910, 58, WORLD_W, 78);
  ctx.lineTo(WORLD_W, 86);
  ctx.lineTo(0, 86);
  ctx.closePath();
  ctx.fill();

  drawDistantWindmill(ctx, 848, 69, time);

  ctx.fillStyle = season.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 86);
  ctx.quadraticCurveTo(120, 68, 265, 83);
  ctx.quadraticCurveTo(460, 64, 675, 83);
  ctx.quadraticCurveTo(860, 65, WORLD_W, 82);
  ctx.lineTo(WORLD_W, 88);
  ctx.lineTo(0, 88);
  ctx.closePath();
  ctx.fill();

  const treeMain = season.id === 'amberfall' ? '#c96b26' : season.id === 'frostwatch' ? '#58827e' : '#2c6e46';
  const treeHi = season.id === 'amberfall' ? '#e8a838' : season.id === 'frostwatch' ? '#8eb8b0' : '#4f9952';
  for (const [tx, tr] of [[96, 11], [312, 11], [506, 13], [718, 11], [928, 12], [1012, 11]]) {
    ctx.fillStyle = '#5c3921';
    ctx.fillRect(tx - 2, 73, 4, 12);
    dot(ctx, tx, 68, tr, treeMain, 1.2);
    dot(ctx, tx - 2.5, 65, tr * 0.54, treeHi, 0);
  }

  // Shimmering deep-emerald Emberbrook Canal
  const canalGrad = ctx.createLinearGradient(0, 84, 0, 122);
  canalGrad.addColorStop(0, season.canalTop);
  canalGrad.addColorStop(1, season.canalBot);
  ctx.fillStyle = canalGrad;
  ctx.fillRect(0, 84, WORLD_W, 38);

  ctx.strokeStyle = 'rgba(242, 238, 214, 0.36)';
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 14; i++) {
    const rx = ((i * 84 + time * 18) % (WORLD_W - 40)) + 12;
    const ry = 92 + (i % 3) * 9;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + 14, ry - 2.4, rx + 28, ry);
    ctx.stroke();
  }

  if (season.id === 'thaw' || season.id === 'highsun') {
    for (const [px, py, lotus] of [[168, 102, true], [358, 96, false], [470, 106, true], [748, 98, true], [960, 104, false]]) {
      const ox = px + Math.sin(time + px) * 2.5;
      ctx.fillStyle = '#3f8f4d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(ox, py, 8.5, 0.3, Math.PI * 1.9);
      ctx.lineTo(ox, py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (lotus) {
        dot(ctx, ox + 1.5, py - 1.5, 4, '#f2d9a2', 0);
        dot(ctx, ox + 1.5, py - 1.5, 1.8, '#e8b238', 0);
      }
    }
  } else if (season.id === 'amberfall') {
    for (const [lx, ly, col] of [[165, 99, '#d96426'], [330, 106, '#e8ae35'], [480, 96, '#bd4822'], [745, 104, '#e8ae35']]) {
      ell(ctx, lx, ly, 6.2, 3.4, 0.35, col, 1);
    }
  } else {
    ctx.fillStyle = 'rgba(232, 245, 248, 0.56)';
    ctx.fillRect(0, 84, WORLD_W, 7);
    ctx.fillRect(0, 113, WORLD_W, 6);
  }

  // Moored wooden skiff + stone canal coping
  ctx.fillStyle = '#9c562c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(824, 104);
  ctx.quadraticCurveTo(864, 92, 906, 97);
  ctx.lineTo(903, 112);
  ctx.quadraticCurveTo(860, 115, 824, 104);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6e391b';
  ctx.fillRect(860, 98, 6, 13);
  ctx.fillRect(882, 97, 6, 14);

  rectFS(ctx, 0, 118, WORLD_W, 11, '#d9c5a0', 1.7);
  ctx.strokeStyle = INK;
  for (let bx = 0; bx < WORLD_W; bx += 46) {
    ctx.beginPath();
    ctx.moveTo(bx, 118);
    ctx.lineTo(bx, 129);
    ctx.stroke();
  }
}

function drawDistantWindmill(ctx, x, y, time) {
  ctx.save();
  ctx.fillStyle = '#75533a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 6);
  ctx.lineTo(x - 3.5, y - 14);
  ctx.lineTo(x + 3.5, y - 14);
  ctx.lineTo(x + 6, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#bd522e';
  ctx.beginPath();
  ctx.arc(x, y - 14, 4.2, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.translate(x, y - 12);
  ctx.rotate(time * 0.45);
  ctx.strokeStyle = '#f5ead2';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.fillStyle = 'rgba(247, 236, 208, 0.85)';
    ctx.fillRect(1, -13, 3.5, 9);
  }
  ctx.restore();
}

function drawPicketFenceAndRoses(ctx, season) {
  for (const [x1, x2] of [[0, 556], [664, WORLD_W]]) {
    rectFS(ctx, x1, 133, x2 - x1, 4, '#f7efe0', 1.4);
    rectFS(ctx, x1, 142, x2 - x1, 4, '#f7efe0', 1.4);
    for (let px = x1 + 6; px < x2 - 6; px += 16) {
      ctx.fillStyle = '#faf4e6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px, 148);
      ctx.lineTo(px, 130);
      ctx.lineTo(px + 4.5, 124);
      ctx.lineTo(px + 9, 130);
      ctx.lineTo(px + 9, 148);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  const roseColor = season.id === 'amberfall' ? '#e68c2e' : season.id === 'frostwatch' ? '#b8d4e0' : '#d4523b';
  for (const rx of [136, 304, 466, 728, 896, 1004]) {
    ctx.fillStyle = '#256b42';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(rx - 7, 145, 7, 0, Math.PI * 2);
    ctx.arc(rx + 7, 145, 7, 0, Math.PI * 2);
    ctx.arc(rx, 141, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (const [bx, by] of [[-5, 141], [5, 143], [0, 137]]) dot(ctx, rx + bx, by, 3.2, roseColor, 1.2);
  }
}

function drawTerracottaPathways(ctx, season) {
  box(ctx, 106, 156, 492, 450, 12, 'rgba(235, 214, 174, 0.72)', 2, '#8c6b42');
  box(ctx, 622, 156, 328, 450, 12, 'rgba(235, 214, 174, 0.72)', 2, '#8c6b42');
  const px = 596, pw = 28;
  ctx.fillStyle = season.pathGrout;
  ctx.fillRect(px, 148, pw, 480);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px, 148);
  ctx.lineTo(px, 628);
  ctx.moveTo(px + pw, 148);
  ctx.lineTo(px + pw, 628);
  ctx.stroke();
  for (let by = 152; by < 626; by += 16) {
    rectFS(ctx, px + 2, by, pw - 4, 12, by % 32 === 0 ? season.pathBrick : '#ab4e2d', 1, 'rgba(46, 24, 14, 0.42)');
  }
}

function drawCanalFountain(ctx, time, refillsLeft) {
  const cx = 610, cy = 117;
  ell(ctx, cx, cy + 5, 42, 17, 0, '#d4c6a8', 2);
  ell(ctx, cx, cy + 4, 33, 12, 0, refillsLeft > 0 ? '#2e8f94' : '#657070', 2);
  if (refillsLeft > 0) {
    const rr = 8 + ((time * 16) % 16);
    ctx.strokeStyle = 'rgba(224, 248, 248, 0.74)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, rr, rr * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  box(ctx, cx - 10, cy - 17, 20, 20, 5, '#c4b28e', 1.8);
  dot(ctx, cx, cy - 10, 5.2, '#e6ad34', 1.6);
  if (refillsLeft > 0) {
    ctx.strokeStyle = '#dff9fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.quadraticCurveTo(cx, cy + 2, cx, cy + 7);
    ctx.stroke();
  }
}

function drawFountainPlaque(ctx, refillsLeft) {
  const cx = 610, cy = 117;
  box(ctx, cx - 58, cy + 16, 116, 16, 5, refillsLeft > 0 ? '#1b473f' : '#574e44', 1.4, '#d9a838');
  ctx.fillStyle = refillsLeft > 0 ? '#f7efdc' : '#cfc5b4';
  ctx.font = `bold 8.6px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(refillsLeft > 0 ? 'FOUNTAIN · REFILL [F]' : 'FOUNTAIN · DAWN', cx, cy + 24.5);
}

function drawScarecrow(ctx, time) {
  ctx.save();
  const x = 56, y = 202;
  ell(ctx, x, y + 40, 22, 7, 0, 'rgba(22, 42, 24, 0.25)', 0);
  ctx.translate(x, y + 36);
  ctx.rotate(Math.sin(time * 1.8) * 0.03);
  ctx.translate(0, -36);
  rectFS(ctx, -3.5, -18, 7, 58, '#7c4c29', 1.8);
  rectFS(ctx, -26, -6, 52, 5.5, '#7c4c29', 1.8);
  box(ctx, -14, -10, 28, 28, 5, '#bd4c2c', 1.8);
  ctx.fillStyle = '#f5ead0';
  ctx.fillRect(-13, -3, 26, 5);
  ctx.fillRect(-13, 7, 26, 5);
  dot(ctx, 0, -21, 11, '#e8c992', 1.8);
  dot(ctx, -3.5, -22, 1.6, INK, 0);
  dot(ctx, 3.5, -22, 1.6, INK, 0);
  ell(ctx, 0, -30, 18, 5.5, 0, '#1f5247', 1.8);
  ctx.fillStyle = '#1f5247';
  ctx.beginPath();
  ctx.arc(0, -31, 9.5, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e8b838';
  ctx.fillRect(-9, -33, 18, 3.2);
  ctx.restore();
}

function drawMarketStall(ctx) {
  const r = MARKET_STALL_RECT;
  ell(ctx, r.x + r.w / 2, r.y + r.h - 4, 44, 10, 0, 'rgba(22, 42, 24, 0.28)', 0);
  rectFS(ctx, r.x + 10, r.y + 30, 6, 86, '#7d4924', 1.8);
  rectFS(ctx, r.x + r.w - 16, r.y + 30, 6, 86, '#7d4924', 1.8);
  const sw = (r.w - 4) / 6;
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#bd4c2c' : '#f7efdc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r.x + 2 + i * sw, r.y + 6);
    ctx.lineTo(r.x + 2 + (i + 1) * sw, r.y + 6);
    ctx.lineTo(r.x + 2 + (i + 1) * sw, r.y + 38);
    ctx.arc(r.x + 2 + (i + 0.5) * sw, r.y + 38, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  for (const [dx, dy, col] of [[20, 78, '#d93d2b'], [31, 76, '#e89524'], [42, 78, '#f0be30'], [54, 76, '#489e47'], [65, 78, '#7a3fa6'], [76, 77, '#d92e4e']]) {
    dot(ctx, r.x + dx, r.y + dy, 6.2, col, 1.3);
  }
  box(ctx, r.x + 6, r.y + 82, r.w - 12, 48, 6, '#bd7b40', 1.9);
  box(ctx, r.x + 12, r.y + 90, r.w - 24, 32, 5, '#f7efdc', 1.5);
  ctx.font = `bold 9.2px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.fillText("MAREN'S", r.x + r.w / 2, r.y + 102);
  ctx.fillStyle = '#a64322';
  ctx.fillText('MARKET [B]', r.x + r.w / 2, r.y + 115);
  for (const wx of [r.x + 24, r.x + r.w - 24]) {
    dot(ctx, wx, r.y + 138, 11.5, '#6e3f20', 1.8);
    dot(ctx, wx, r.y + 138, 4.2, '#e0bc7b', 1.4);
  }
}

function drawCompostBinAndWheelbarrow(ctx, state) {
  const r = COMPOST_BIN_RECT;
  ell(ctx, r.x + r.w / 2, r.y + 62, 38, 9, 0, 'rgba(22, 42, 24, 0.25)', 0);
  ctx.fillStyle = '#54331a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(r.x + 10, r.y + 56);
  ctx.quadraticCurveTo(r.x + r.w / 2, r.y + 8, r.x + r.w - 10, r.y + 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  rectFS(ctx, r.x + 12, r.y + 38, r.w - 24, 8, '#915b30', 1.5);
  rectFS(ctx, r.x + 12, r.y + 49, r.w - 24, 8, '#915b30', 1.5);
  ell(ctx, r.x + r.w / 2 - 6, r.y + 24, 7, 3.6, -0.4, '#52b04f', 1.4);
  ell(ctx, r.x + r.w / 2 + 6, r.y + 24, 7, 3.6, 0.4, '#52b04f', 1.4);
  box(ctx, r.x + 8, r.y + 64, r.w - 16, 20, 5, '#f7efdc', 1.6);
  ctx.fillStyle = '#472f14';
  ctx.font = `bold 9.2px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(`COMPOST x${state.compostCount}`, r.x + r.w / 2, r.y + 77);

  const wx = r.x + 46, wy = r.y + 108;
  dot(ctx, wx - 6, wy - 6, 6.8, '#2d7a42', 1.5);
  dot(ctx, wx + 5, wy - 7, 6.2, '#e68c22', 1.5);
  ctx.fillStyle = '#b55d2e';
  ctx.beginPath();
  ctx.moveTo(wx - 21, wy - 4);
  ctx.lineTo(wx + 18, wy - 4);
  ctx.lineTo(wx + 12, wy + 10);
  ctx.lineTo(wx - 15, wy + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  dot(ctx, wx - 21, wy + 10, 6.8, '#5c3920', 1.5);
}

function drawRightHedgerow(ctx, season) {
  const leaf = season.id === 'amberfall' ? '#b3742b' : season.id === 'frostwatch' ? '#58827d' : '#2e7544';
  const hi = season.id === 'amberfall' ? '#de9c35' : season.id === 'frostwatch' ? '#8ab5ad' : '#4fa357';
  for (const [hx, hy, r] of [[982, 210, 22], [1002, 250, 18], [988, 344, 24], [1008, 466, 20]]) {
    ell(ctx, hx, hy + r * 0.72, r * 0.9, r * 0.32, 0, 'rgba(20, 38, 22, 0.24)', 0);
    dot(ctx, hx, hy, r, leaf, 1.6);
    dot(ctx, hx - r * 0.25, hy - r * 0.22, r * 0.55, hi, 0);
  }
  for (const [px, py] of [[978, 294], [978, 420]]) {
    ctx.fillStyle = '#c25b34';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px - 12, py);
    ctx.lineTo(px + 12, py);
    ctx.lineTo(px + 9, py + 17);
    ctx.lineTo(px - 9, py + 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    rectFS(ctx, px - 14, py - 4, 28, 5, '#c25b34', 1.5);
    dot(ctx, px, py - 9, 9, '#3b8c47', 1.5);
  }
}

export function drawDiegeticVistaInventory(ctx, state) {
  drawWoodenSeedCrate(ctx, state);
  drawWovenHarvestBasket(ctx, state);
}

function drawWoodenSeedCrate(ctx, state) {
  const slots = getVistaSeedCrateSlots();
  const visible = getFilteredCropIds(state.seedFilter);
  const cx = 20, cy = 626, cw = 416, ch = 82;

  ctx.save();
  box(ctx, cx + 5, cy + 12, cw, ch - 4, 10, 'rgba(20, 34, 18, 0.36)', 0);
  box(ctx, cx + 4, cy - 6, cw - 8, ch - 4, 8, '#4f2c17', 2);

  for (let i = 0; i < slots.length; i++) {
    const sl = slots[i];
    const cid = visible[i];
    const crop = CROP_CATALOG[cid];
    if (!crop) continue;
    const count = state.seeds[cid] ?? 0;
    const active = state.activeTool === 'seed' && state.selectedSeedId === cid;
    const lift = active ? -8 : 0;

    box(ctx, sl.x, sl.y + lift, sl.w, sl.h, 5, active ? '#fff0bd' : '#f7efdc', active ? 2.2 : 1.5, active ? '#c2522d' : INK);
    ctx.fillStyle = crop.companionAura ? '#1f6b47' : crop.category === 'jackpot' ? '#b8761a' : '#265c4e';
    ctx.fillRect(sl.x + 2, sl.y + lift + 2, sl.w - 4, 11);
    ctx.fillStyle = '#faf2dd';
    ctx.font = `bold 8px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(crop.shortName.slice(0, 8), sl.x + sl.w / 2, sl.y + lift + 10);
    drawCropIcon(ctx, cid, sl.x + sl.w / 2, sl.y + lift + 36, cid === 'sunflower' ? 0.46 : 0.56);

    box(ctx, sl.x + sl.w - 23, sl.y + lift + 47, 20, 14, 3, '#1b3d36', 0);
    ctx.fillStyle = '#f5cb5c';
    ctx.font = `bold 9px ${SANS}`;
    ctx.fillText(`x${count}`, sl.x + sl.w - 13, sl.y + lift + 57);
  }

  const plankGrad = ctx.createLinearGradient(cx, cy + 36, cx, cy + ch);
  plankGrad.addColorStop(0, '#a86739');
  plankGrad.addColorStop(0.5, '#8c5128');
  plankGrad.addColorStop(1, '#6b3b1c');
  box(ctx, cx, cy + 36, cw, 46, 7, plankGrad, 2);

  ctx.strokeStyle = 'rgba(36, 20, 12, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx + 12, cy + 59);
  ctx.lineTo(cx + cw - 12, cy + 59);
  ctx.stroke();
  for (const bx of [cx + 4, cx + cw - 14]) {
    rectFS(ctx, bx, cy + 34, 10, 48, '#754120', 1.4);
    for (const ry of [cy + 43, cy + 72]) dot(ctx, bx + 5, ry, 2.2, '#e6b84c', 0);
  }

  box(ctx, cx + 24, cy + 46, 242, 26, 5, '#1b3d36', 1.5, '#d9a838');
  ctx.fillStyle = '#f7efdc';
  ctx.font = `bold 11px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('SEED CRATE  ·  12 CROPS', cx + 36, cy + 63);

  box(ctx, cx + 278, cy + 45, 114, 28, 5, '#f5ead0', 1.5);
  drawWateringCan(ctx, cx + 297, cy + 60, 0.44, 0.14, false, 0);
  ctx.fillStyle = '#1b3d36';
  ctx.font = `bold 11px ${SANS}`;
  ctx.fillText(`CAN ${state.waterLeft}/${state.waterMax}`, cx + 318, cy + 63);
  ctx.restore();
}

function drawWovenHarvestBasket(ctx, state) {
  const basket = getHarvestBasketSummary(state);
  const bx = 874, by = 604, bw = 386, bh = 104;

  ctx.save();
  ell(ctx, bx + bw / 2, by + bh - 4, bw * 0.48, 13, 0, 'rgba(20, 34, 18, 0.36)', 0);

  // Twin compact braided side wicker handles (zero occlusion of garden beds above!)
  for (const [hx, sA, eA] of [[bx + 14, Math.PI * 0.45, Math.PI * 1.55], [bx + bw - 14, -Math.PI * 0.55, Math.PI * 0.55]]) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(hx, by + 58, 14, sA, eA);
    ctx.stroke();
    ctx.strokeStyle = '#c28646';
    ctx.lineWidth = 3.6;
    ctx.stroke();
  }

  // Dark inner wicker basket hollow
  ell(ctx, bx + bw / 2, by + 44, bw * 0.46, 23, 0, '#5c361a', 2);

  // Freshly harvested crops brimming richly above the basket rim!
  const items = basket.items.slice(0, 5);
  const spacing = items.length > 0 ? Math.min(68, 308 / items.length) : 64;
  const startX = bx + bw / 2 - ((items.length - 1) * spacing) / 2;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const ix = startX + i * spacing;
    const iy = by + 31 + (i % 2 === 0 ? -4 : 1);
    drawCropIcon(ctx, it.cropId, ix, iy, 0.78);
    box(ctx, ix + 10, iy - 5, 28, 15, 4, '#f7efdc', 1.2);
    ctx.fillStyle = INK;
    ctx.font = `bold 9.2px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(`x${it.count}${it.prize > 0 ? '★' : ''}`, ix + 24, iy + 6);
  }

  // Front tapered woven wicker bushel body
  const bGrad = ctx.createLinearGradient(bx, by + 44, bx, by + bh);
  bGrad.addColorStop(0, '#d49a55');
  bGrad.addColorStop(0.55, '#b37637');
  bGrad.addColorStop(1, '#855122');
  ctx.fillStyle = bGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 12, by + 46);
  ctx.lineTo(bx + bw - 12, by + 46);
  ctx.quadraticCurveTo(bx + bw - 18, by + bh - 2, bx + bw - 48, by + bh - 2);
  ctx.lineTo(bx + 48, by + bh - 2);
  ctx.quadraticCurveTo(bx + 18, by + bh - 2, bx + 12, by + 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(72, 38, 14, 0.42)';
  ctx.lineWidth = 1.6;
  for (let wx = bx - 20; wx < bx + bw + 40; wx += 18) {
    ctx.beginPath();
    ctx.moveTo(wx, by + 46);
    ctx.lineTo(wx + 24, by + bh);
    ctx.moveTo(wx + 24, by + 46);
    ctx.lineTo(wx, by + bh);
    ctx.stroke();
  }
  ctx.restore();

  box(ctx, bx + 6, by + 42, bw - 12, 13, 6.5, '#dfa75f', 2);
  box(ctx, bx + 62, by + 64, 262, 28, 6, '#1b3d36', 1.6, '#e6b238');
  ctx.fillStyle = '#f7efdc';
  ctx.font = `bold 11.2px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(`HARVEST BASKET (${basket.totalItems})`, bx + 76, by + 82);
  ctx.fillStyle = '#f5cb5c';
  ctx.font = `bold 12.5px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(`+${basket.totalValue}g`, bx + 312, by + 82);
  ctx.restore();
}
