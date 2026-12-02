// Vivid botanical Canvas2D renderer for Emberbrook Allotments:
// 20 raised cedar beds with live moisture/tilth soil texture, Poster Vista hero framing vs
// Management state pills, and 12 distinct heirloom crops recognisable across all 5 growth stages.

import { CROP_CATALOG } from './crops.js';

const INK = '#261710';
const SANS = 'system-ui,-apple-system,"Segoe UI",sans-serif';

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}

function fsArc(ctx, x, y, r, fill, lw = 1.4, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function fsEll(ctx, x, y, rx, ry, rot, fill, lw = 1.4, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function lerpColor(hexA, hexB, t) {
  const c = Math.max(0, Math.min(1, t)), a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * c);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * c);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * c);
  return `rgb(${r},${g},${bl})`;
}

export function getSoilFillColor(moisture) {
  if (moisture <= 25) return lerpColor('#ba8d5c', '#7d5030', moisture / 25);
  if (moisture <= 65) return lerpColor('#7d5030', '#452817', (moisture - 25) / 40);
  return lerpColor('#452817', '#29160d', (moisture - 65) / 35);
}

function drawSparkleStar(ctx, cx, cy, r, fill = '#fff49c') {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = fill; ctx.strokeStyle = '#9c6200'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4, rad = i % 2 === 0 ? r : r * 0.36;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}

export function drawSoilBed(ctx, bed, x, y, w, h, isSelected, isHovered, time, synergy = null, isWatering = false, vistaMode = false, isHeroBadge = false) {
  ctx.save();
  const crop = bed.cropId ? CROP_CATALOG[bed.cropId] : null;
  const isRipe = Boolean(crop && !bed.wilted && bed.stage === 4);
  const isPrizeRipe = Boolean(isRipe && (bed.tilth >= 75 || (synergy && synergy.bonusPct > 0)));

  ctx.fillStyle = 'rgba(22,42,24,0.3)';
  roundRectPath(ctx, x + 4, y + 7, w, h + 2, 8); ctx.fill();

  ctx.fillStyle = '#5e341b'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  roundRectPath(ctx, x, y + 5, w, h, 8); ctx.fill(); ctx.stroke();

  const frameGrad = ctx.createLinearGradient(x, y, x, y + h);
  const goldRim = vistaMode ? isHeroBadge : isPrizeRipe;
  frameGrad.addColorStop(0, goldRim ? '#e6ad3a' : '#b37140');
  frameGrad.addColorStop(1, goldRim ? '#9c641b' : '#7d4622');
  ctx.fillStyle = frameGrad;
  roundRectPath(ctx, x, y, w, h - 4, 8); ctx.fill(); ctx.stroke();

  const pad = 7, sx = x + pad, sy = y + pad, sw = w - pad * 2, sh = vistaMode ? h - pad * 2 - 4 : h - pad * 2 - 7;
  ctx.fillStyle = getSoilFillColor(bed.moisture);
  roundRectPath(ctx, sx, sy, sw, sh, 5); ctx.fill();
  ctx.fillStyle = 'rgba(18,8,4,0.3)'; ctx.fillRect(sx + 1, sy + 1, sw - 2, 6);

  ctx.strokeStyle = bed.moisture >= 55 ? 'rgba(20,10,5,0.38)' : 'rgba(65,38,20,0.34)';
  ctx.lineWidth = 1.4;
  for (let row = 1; row <= 3; row++) {
    const fy = sy + (sh * row) / 4;
    ctx.beginPath(); ctx.moveTo(sx + 6, fy); ctx.lineTo(sx + sw - 6, fy); ctx.stroke();
  }

  if (bed.moisture < 28) {
    ctx.strokeStyle = 'rgba(72,42,20,0.65)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx + 16, sy + 14); ctx.lineTo(sx + 28, sy + 26); ctx.lineTo(sx + 22, sy + 38);
    ctx.moveTo(sx + sw - 32, sy + 36); ctx.lineTo(sx + sw - 18, sy + 48); ctx.stroke();
  }
  if (bed.tilth >= 75) {
    ctx.fillStyle = 'rgba(245,208,100,0.5)';
    for (let i = 0; i < 8; i++) {
      const fx = sx + 12 + ((bed.id * 37 + i * 29) % Math.max(10, sw - 24));
      const fy = sy + 10 + ((bed.id * 19 + i * 17) % Math.max(10, sh - 18));
      ctx.beginPath(); ctx.arc(fx, fy, 1.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (bed.mulched) {
    ctx.strokeStyle = '#e0b043'; ctx.lineWidth = 2.2; ctx.setLineDash([6, 4]);
    roundRectPath(ctx, sx + 2, sy + 2, sw - 4, sh - 4, 4); ctx.stroke(); ctx.setLineDash([]);
  }
  if (synergy && synergy.bonusPct > 0 && !isRipe) {
    ctx.strokeStyle = 'rgba(90,232,118,0.62)'; ctx.lineWidth = 2.2;
    roundRectPath(ctx, sx + 1.5, sy + 1.5, sw - 3, sh - 3, 4); ctx.stroke();
  }
  if (bed.animSplash > 0 || isWatering) {
    const pr = isWatering ? 0.45 : 1 - bed.animSplash;
    ctx.strokeStyle = `rgba(110,234,255,${isWatering ? 0.9 : bed.animSplash * 0.9})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(sx + sw / 2, sy + sh / 2 + 4, 18 + pr * 38, 9 + pr * 16, 0, 0, Math.PI * 2); ctx.stroke();
  }

  ctx.lineWidth = 1.5; ctx.strokeStyle = '#361f12';
  roundRectPath(ctx, sx, sy, sw, sh, 5); ctx.stroke();

  if (isHeroBadge && vistaMode) {
    const aura = ctx.createRadialGradient(sx + sw / 2, sy + sh / 2 - 6, 8, sx + sw / 2, sy + sh / 2 - 4, sw * 0.62);
    aura.addColorStop(0, 'rgba(255,234,130,0.45)'); aura.addColorStop(1, 'rgba(255,214,72,0)');
    ctx.fillStyle = aura; roundRectPath(ctx, sx, sy, sw, sh, 5); ctx.fill();
  }
  if (isRipe && (!vistaMode || isHeroBadge)) {
    ctx.strokeStyle = `rgba(255,218,88,${0.68 + 0.28 * Math.sin(time * 4 + bed.id)})`;
    ctx.lineWidth = isHeroBadge ? 3.2 : 2.6;
    roundRectPath(ctx, sx + 1.5, sy + 1.5, sw - 3, sh - 3, 4); ctx.stroke();
  }

  if (crop) {
    const bounce = 1 + Math.sin(bed.animPop * Math.PI) * 0.14;
    const lush = vistaMode ? (isHeroBadge ? 1.24 : 1.08) : 1.04;
    for (const [ox, oy, sc, ph] of [[-38, 6, 1.02, 0], [38, 7, 1.02, 1.7], [0, 13, 1.2, 3.1]]) {
      drawCropAtStage(ctx, bed.cropId, bed.stage, sx + sw / 2 + ox, sy + sh / 2 + oy, sc * bounce * lush, bed.wilted, time, bed.id + ph);
    }
    if (isRipe && (!vistaMode || isHeroBadge)) {
      const s1 = (isHeroBadge ? 6.4 : 4.6) + Math.sin(time * 5 + bed.id) * 1.1;
      drawSparkleStar(ctx, sx + sw - 14, sy + 18, s1, '#fff6a6');
      if (isPrizeRipe) drawSparkleStar(ctx, sx + 14, sy + 18, s1 * 0.88, '#ffe169');
      if (isHeroBadge) drawSparkleStar(ctx, sx + sw * 0.5, sy - 14, s1 * 0.95, '#fff9c4');
    }
  }

  if (vistaMode) {
    if (isHeroBadge && isRipe) drawBadgePill(ctx, x + w - 76, y + h - 14, 74, 17, '★ PRIZE RIPE', '#e8b238', '#241710');
    else if (crop && !bed.wilted && bed.moisture < 30) drawWaterDropAlert(ctx, x + w - 18, y + 18 + Math.sin(time * 5 + bed.id) * 2);
    if (isHovered) { ctx.strokeStyle = 'rgba(255,244,198,0.8)'; ctx.lineWidth = 2.2; roundRectPath(ctx, x - 2.5, y - 2.5, w + 5, h + 2, 10); ctx.stroke(); }
    ctx.restore();
    return;
  }

  const barY = y + h - 10, halfW = Math.floor((w - 22) / 2);
  drawTinyBar(ctx, x + 8, barY, halfW, 5, bed.moisture / 100, bed.moisture < 28 ? '#c8522d' : '#2f9fb0');
  drawTinyBar(ctx, x + 14 + halfW, barY, halfW, 5, bed.tilth / 100, bed.tilth >= 75 ? '#e6ad32' : bed.tilth >= 40 ? '#4e9e4a' : '#b85a35');

  const badgeY = y - 6;
  if (crop && bed.wilted) drawBadgePill(ctx, x + w - 42, badgeY, 40, 15, 'WILT!', '#a83420', '#faf2e1');
  else if (isRipe) drawBadgePill(ctx, x + w - 48, badgeY, 46, 15, isPrizeRipe ? '★RIPE!' : 'RIPE!', '#e8b238', '#241710');
  else if (crop) drawBadgePill(ctx, x + w - 38, badgeY, 36, 15, `${bed.daysGrown}/${crop.daysToMature}d`, '#f7efdc', '#241710');
  else drawBadgePill(ctx, x + w - 40, badgeY, 38, 14, 'OPEN', '#e0d4b6', '#544132');

  if (isWatering) drawBadgePill(ctx, x + 2, badgeY, 84, 15, `WATERING ${bed.moisture}%`, '#1e6e75', '#f7efdc');
  else if (synergy && synergy.bonusPct > 0) drawBadgePill(ctx, x + 2, badgeY, 72, 15, synergy.label, synergy.sourceCropId === 'basil' ? '#1f6e49' : '#c27b1d', '#faf2e1');
  else if (crop && !bed.wilted && bed.moisture < 30) { drawBadgePill(ctx, x + 2, badgeY, 40, 15, 'DRY!', '#c24d2b', '#faf2e1'); drawWaterDropAlert(ctx, x + 52, y + 18 + Math.sin(time * 5 + bed.id) * 2); }
  else if (bed.mulched && crop && !bed.wilted) drawBadgePill(ctx, x + 2, badgeY, 48, 14, 'MULCH', '#8f621c', '#faf2e1');

  if (isSelected || isHovered) {
    ctx.strokeStyle = isSelected ? '#fae8a6' : 'rgba(255,245,204,0.78)'; ctx.lineWidth = isSelected ? 3 : 2;
    roundRectPath(ctx, x - 3, y - 3, w + 6, h + 3, 10); ctx.stroke();
  }
  ctx.restore();
}

function drawTinyBar(ctx, x, y, w, h, ratio, fill) {
  ctx.fillStyle = '#291810'; roundRectPath(ctx, x, y, w, h, 2.5); ctx.fill();
  ctx.fillStyle = fill; roundRectPath(ctx, x + 1, y + 1, Math.max(2, Math.round((w - 2) * Math.max(0, Math.min(1, ratio)))), h - 2, 1.5); ctx.fill();
}

function drawBadgePill(ctx, x, y, w, h, label, bg, fg) {
  ctx.fillStyle = bg; roundRectPath(ctx, x, y, w, h, 4.5); ctx.fill();
  ctx.lineWidth = 1.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = fg; ctx.font = `bold 9px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
}

function drawWaterDropAlert(ctx, cx, cy) {
  ctx.save(); ctx.fillStyle = '#2ec4eb'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.bezierCurveTo(cx + 7, cy, cx + 7, cy + 7, cx, cy + 8);
  ctx.bezierCurveTo(cx - 7, cy + 7, cx - 7, cy, cx, cy - 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  fsArc(ctx, cx - 2, cy + 1.5, 1.8, '#e3faff', 0); ctx.restore();
}

export function drawCropAtStage(ctx, cropId, stage, cx, cy, scale = 1, wilted = false, time = 0, phase = 0) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.rotate(wilted ? 0.12 : Math.sin(time * 2.1 + phase) * 0.04);
  ctx.scale(scale, scale);
  if (wilted) drawWiltedPlant(ctx);
  else if (stage === 0) drawSeededMound(ctx, cropId);
  else if (stage === 1) drawSprout(ctx, cropId);
  else (CROP_DRAWERS[cropId] ?? drawSprout)(ctx, stage, cropId);
  ctx.restore();
}

function drawSeededMound(ctx, cropId) {
  const crop = CROP_CATALOG[cropId];
  fsEll(ctx, 0, 4, 14, 6.5, 0, '#5c3720', 1.4);
  const col = cropId === 'leek' ? '#242220' : cropId === 'squash' ? '#f7e6c0' : crop ? crop.accentColor : '#f0dba8';
  for (const [px, py] of [[-5, 3], [0, 1], [5, 4], [-1.5, 5.5]]) fsEll(ctx, px, py, 2.7, 1.9, 0.4, col, 0.9);
}

function drawSprout(ctx, cropId) {
  const crop = CROP_CATALOG[cropId];
  fsEll(ctx, 0, 6, 9, 3.8, 0, 'rgba(28,14,8,0.35)', 0);
  ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(0, 5); ctx.quadraticCurveTo(1, -5, 0, -11); ctx.stroke();
  ctx.strokeStyle = '#7cd957'; ctx.lineWidth = 1.7; ctx.stroke();
  for (const d of [-1, 1]) fsEll(ctx, d * 6.5, -11, 7, 3.9, d * 0.45, crop ? crop.leafColor : '#45ba4c', 1.4);
}

function drawCrimsonRadish(ctx, stage) {
  const sc = stage === 2 ? 0.85 : stage === 3 ? 1 : 1.15;
  ctx.save(); ctx.translate(0, stage >= 3 ? -7 : 0); ctx.scale(sc, sc);
  for (const [a, len, w, c] of [[-0.78, 22, 7, '#2e913d'], [0.78, 22, 7, '#2e913d'], [-0.34, 26, 7.5, '#48b84b'], [0.34, 26, 7.5, '#48b84b'], [0, 24, 6.5, '#6bd459']]) {
    ctx.save(); ctx.rotate(a); ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-w, -len * 0.55, 0, -len); ctx.quadraticCurveTo(w, -len * 0.55, 0, 2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  if (stage >= 3) {
    const r = stage === 4 ? 13.5 : 9, g = ctx.createRadialGradient(-3, -1, 1, 0, 2, r + 3);
    g.addColorStop(0, '#ff5c7c'); g.addColorStop(0.62, '#d91c45'); g.addColorStop(1, '#fff0e3');
    fsEll(ctx, 0, 3, r, r * 0.88, 0, g, 1.8);
    if (stage === 4) fsEll(ctx, -4.5, -1, 3.6, 2, -0.5, 'rgba(255,255,255,0.75)', 0);
  }
}

function drawDewSpinach(ctx, stage) {
  const sc = stage === 2 ? 0.76 : stage === 3 ? 0.94 : 1.12;
  ctx.save(); ctx.scale(sc, sc);
  for (const [lx, ly, rot, c] of [[-12, -2, -0.5, '#1f7a3d'], [12, -2, 0.5, '#1f7a3d'], [-8, -11, -0.35, '#2fa14e'], [8, -11, 0.35, '#2fa14e'], [0, -14, 0, '#44c25e'], [0, -4, 0, '#62db6e']]) fsEll(ctx, lx, ly, 9.5, 6.8, rot, c, 1.4);
  if (stage === 4) for (const [dx, dy] of [[-6, -9], [5, -5], [0, -14]]) fsArc(ctx, dx, dy, 2.3, '#bff4ff', 1, '#1b6d85');
  ctx.restore();
}

function drawSilverLeek(ctx, stage) {
  const h = stage === 2 ? 23 : stage === 3 ? 31 : 38;
  if (stage >= 3) {
    const w = stage === 4 ? 7.5 : 5.5;
    ctx.fillStyle = '#f4f7ec'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    roundRectPath(ctx, -w / 2, -h * 0.4, w, h * 0.52, 3); ctx.fill(); ctx.stroke();
  }
  for (const [dx, dy, c] of [[-13, -h * 0.82, '#3a8c6c'], [13, -h * 0.82, '#3a8c6c'], [-6.5, -h * 0.98, '#54b08a'], [6.5, -h * 0.98, '#54b08a'], [0, -h * 1.08, '#7ed4ae']]) {
    ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.quadraticCurveTo(dx * 0.45, dy * 0.5, dx, dy); ctx.quadraticCurveTo(dx * 0.45 + 4, dy * 0.5, 3, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

function drawSweetBasil(ctx, stage) {
  const sc = stage === 2 ? 0.78 : stage === 3 ? 0.96 : 1.12;
  ctx.save(); ctx.scale(sc, sc);
  ctx.strokeStyle = '#1f6b32'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -22); ctx.stroke();
  for (const [lx, ly, rot, c] of [[-11, -3, -0.5, '#259c3f'], [11, -3, 0.5, '#259c3f'], [-10, -13, -0.35, '#39bd4f'], [10, -13, 0.35, '#39bd4f'], [-6, -22, -0.25, '#59db65'], [6, -22, 0.25, '#59db65'], [0, -26, 0, '#78ed7b']]) fsEll(ctx, lx, ly, 8.2, 5.4, rot, c, 1.4);
  if (stage === 4) for (const [bx, by] of [[-4, -30], [0, -33], [4, -30]]) fsArc(ctx, bx, by, 3, '#fffef2', 1.1);
  ctx.restore();
}

function drawSaffronSnapPea(ctx, stage) {
  const h = stage === 2 ? 26 : stage === 3 ? 34 : 41;
  ctx.strokeStyle = '#a88342'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-11, 7); ctx.lineTo(0, -h); ctx.lineTo(11, 7); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.stroke();
  const nodes = stage === 2 ? 3 : stage === 3 ? 4 : 5;
  for (let i = 0; i < nodes; i++) { const sd = i % 2 === 0 ? -1 : 1; fsEll(ctx, sd * 7, 2 - i * (h / (nodes + 0.3)), 6.8, 4.2, sd * 0.4, i % 2 === 0 ? '#3aa342' : '#58c452', 1.3); }
  if (stage >= 3) for (const [bx, by] of [[-7, -h * 0.56], [7, -h * 0.78], [0, -h * 0.94]]) fsArc(ctx, bx, by, 4.6, '#ffcb2e', 1.2);
  if (stage === 4) for (const [px, py, rot] of [[-9, -12, 0.35], [8, -18, -0.35], [-2, -26, 0.18]]) fsEll(ctx, px, py, 4.4, 9.8, rot, '#92e84f', 1.4);
}

function drawSunMarigold(ctx, stage) {
  for (const [lx, ly, rot] of [[-12, -4, -0.45], [12, -4, 0.45], [-7, -14, -0.25], [7, -14, 0.25]]) fsEll(ctx, lx, ly, 9.5, 4.8, rot, '#339940', 1.3);
  if (stage >= 3) {
    for (const [bx, by, r] of stage === 4 ? [[-9, -15, 8.2], [9, -16, 8], [0, -26, 9.5]] : [[0, -21, 5.5]]) {
      for (let i = 0; i < 8; i++) { const a = (Math.PI * 2 * i) / 8; fsArc(ctx, bx + Math.cos(a) * r * 0.48, by + Math.sin(a) * r * 0.48, r * 0.48, '#ff8c12', 1.4); }
      fsArc(ctx, bx, by, r * 0.56, '#ffd633', 1.4);
    }
  }
}

function drawEmberTomato(ctx, stage) {
  const h = stage === 2 ? 26 : stage === 3 ? 34 : 40;
  ctx.fillStyle = '#855432'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.fillRect(-2, -h, 4, h + 7); ctx.strokeRect(-2, -h, 4, h + 7);
  for (const [lx, ly] of stage === 2 ? [[-7, -11], [7, -14], [0, -21]] : [[-10, -10], [10, -12], [-8, -22], [8, -24], [0, -31]]) fsArc(ctx, lx, ly, 8.8, '#2c7d36', 1.4);
  if (stage === 3) {
    for (const [gx, gy] of [[-9, -12], [9, -15]]) fsArc(ctx, gx, gy, 4.8, '#85cc45', 1.3);
    for (const [fx, fy] of [[-7, -21], [8, -24], [0, -31]]) fsArc(ctx, fx, fy, 4.6, '#ffe13b', 1.25);
  }
  if (stage === 4) {
    for (const [fx, fy, r, c] of [[-9, -11, 7.6, '#f2331b'], [9, -14, 7.4, '#ff531f'], [-2, -24, 7.8, '#e62314'], [8, -28, 6.2, '#ff8d1c']]) {
      fsArc(ctx, fx, fy, r, c, 1.6); fsArc(ctx, fx - r * 0.32, fy - r * 0.3, r * 0.3, 'rgba(255,248,224,0.78)', 0);
    }
  }
}

function drawRubyBerry(ctx, stage) {
  for (const [lx, ly, r] of [[-11, -7, 8], [11, -7, 8], [0, -15, 9], [-6, -13, 7], [6, -13, 7]]) fsArc(ctx, lx, ly, r, '#2d8f40', 1.4);
  if (stage === 3) for (const [fx, fy] of [[-8, -14], [8, -12], [0, -21]]) { fsArc(ctx, fx, fy, 4.5, '#fff', 1.2); fsArc(ctx, fx, fy, 2, '#ffcf24', 0); }
  if (stage === 4) {
    for (const [bx, by] of [[-10, -4], [10, -5], [0, -12], [-5, -18], [6, -17]]) {
      ctx.fillStyle = '#f21d48'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bx, by + 7); ctx.quadraticCurveTo(bx - 7, by + 1, bx - 5.5, by - 4.5);
      ctx.quadraticCurveTo(bx, by - 7.5, bx + 5.5, by - 4.5); ctx.quadraticCurveTo(bx + 7, by + 1, bx, by + 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffdf70'; ctx.fillRect(bx - 2, by - 1, 1.5, 1.5); ctx.fillRect(bx + 1.2, by + 1, 1.5, 1.5);
    }
  }
}

function drawVelvetAubergine(ctx, stage) {
  for (const [lx, ly, rot] of [[-12, -10, -0.4], [12, -10, 0.4], [0, -21, 0]]) fsEll(ctx, lx, ly, 11, 7.5, rot, '#338547', 1.4);
  if (stage === 3) for (const [fx, fy] of [[-7, -14], [7, -16]]) fsArc(ctx, fx, fy, 4.8, '#b478ff', 1.2);
  if (stage === 4) {
    for (const [ax, ay, rot] of [[-8, -5, 0.22], [8, -6, -0.22], [0, -14, 0]]) {
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(rot);
      const g = ctx.createRadialGradient(-2, -2, 1, 0, 2, 11);
      g.addColorStop(0, '#b563ff'); g.addColorStop(0.55, '#6a22b0'); g.addColorStop(1, '#3b0e6b');
      fsEll(ctx, 0, 2, 6.8, 10.5, 0, g, 1.6); fsEll(ctx, 0, -7, 5.5, 3, 0, '#47a64d', 1.5);
      fsEll(ctx, -2.5, -1, 1.8, 4.2, -0.2, 'rgba(242,224,255,0.65)', 0); ctx.restore();
    }
  }
}

function drawSovereignSunflower(ctx, stage) {
  const h = stage === 2 ? 20 : stage === 3 ? 28 : 34;
  ctx.strokeStyle = INK; ctx.lineWidth = 5.8; ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(2, -h * 0.5, 0, -h); ctx.stroke();
  ctx.strokeStyle = '#47a844'; ctx.lineWidth = 3; ctx.stroke();
  for (const [lx, ly, rot] of [[-10, -8, -0.45], [10, -14, 0.45]]) fsEll(ctx, lx, ly, 9.5, 5.4, rot, '#3d9940', 1.4);
  if (stage >= 3) {
    const r = stage === 4 ? 12.2 : 7.8, petals = stage === 4 ? 12 : 8;
    for (let i = 0; i < petals; i++) {
      const a = (Math.PI * 2 * i) / petals;
      fsEll(ctx, Math.cos(a) * r * 0.72, -h + Math.sin(a) * r * 0.72, r * 0.52, r * 0.26, a, stage === 4 ? '#ffc81c' : '#ffe259', 1.25);
    }
    fsArc(ctx, 0, -h, r * 0.52, '#5c3416', 1.5);
    if (stage === 4) fsArc(ctx, -1.5, -h - 1.5, r * 0.22, '#995b26', 0);
  }
}

function drawLanternSquash(ctx, stage) {
  const dirs = [[-14, -4, -0.45], [14, -4, 0.45], [0, -14, 0], [-11, -14, -0.25]];
  for (let i = 0; i < (stage === 2 ? 3 : 4); i++) fsEll(ctx, dirs[i][0], dirs[i][1], 12.5, 9, dirs[i][2], i % 2 === 0 ? '#2e7d3b' : '#46a34a', 1.5);
  if (stage === 3) {
    fsEll(ctx, 0, -1, 7.5, 6.2, 0, '#75b842', 1.5);
    for (const [bx, by, rot] of [[-8, -14, -0.35], [7, -15, 0.3]]) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(rot); ctx.fillStyle = '#ffc929'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-7.5, -8); ctx.quadraticCurveTo(0, -11, 7.5, -8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
  if (stage === 4) {
    fsEll(ctx, -7.5, -2, 10.5, 12, 0, '#eb6c12', 1.8); fsEll(ctx, 7.5, -2, 10.5, 12, 0, '#eb6c12', 1.8);
    fsEll(ctx, 0, -1.5, 10, 13, 0, '#ff9c24', 1.8); fsEll(ctx, -3, -6, 3.5, 5.5, -0.2, 'rgba(255,244,186,0.78)', 0);
    ctx.strokeStyle = '#2d6629'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(3, -22, 8, -19); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
  }
}

function drawFrostbellOrchid(ctx, stage) {
  for (const [lx, ly, rot] of [[-13, -10, -0.55], [13, -10, 0.55], [-6, -15, -0.25], [6, -15, 0.25]]) {
    ctx.save(); ctx.rotate(rot); ctx.fillStyle = '#2e8a8a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(-5, ly * 0.6, lx * 0.5, ly - 5); ctx.quadraticCurveTo(5, ly * 0.6, 0, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (stage >= 3) {
    ctx.strokeStyle = '#245d6e'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-5, -25, 9, -35); ctx.stroke();
    for (const [bx, by, sz] of stage === 4 ? [[-1, -20, 8], [4, -29, 8.8], [11, -34, 7.6]] : [[2, -24, 4.6], [8, -31, 4.4]]) {
      ctx.fillStyle = stage === 4 ? '#8a68ff' : '#b29eff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bx, by - sz * 0.6); ctx.quadraticCurveTo(bx - sz, by + sz * 0.5, bx - sz * 0.65, by + sz);
      ctx.lineTo(bx + sz * 0.65, by + sz); ctx.quadraticCurveTo(bx + sz, by + sz * 0.5, bx, by - sz * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (stage === 4) fsArc(ctx, bx, by + sz * 0.35, sz * 0.34, '#f2f7ff', 0);
    }
  }
}

function drawWiltedPlant(ctx) {
  ctx.strokeStyle = '#6b4e34'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(-4, -8, -13, -3); ctx.moveTo(0, 6); ctx.quadraticCurveTo(5, -6, 12, 1); ctx.stroke();
  fsEll(ctx, -13, -1, 6, 3.2, 0.5, '#8a6b48', 1.3); fsEll(ctx, 12, 2, 5.5, 3, -0.4, '#8a6b48', 1.3);
}

const CROP_DRAWERS = {
  radish: drawCrimsonRadish, spinach: drawDewSpinach, leek: drawSilverLeek, basil: drawSweetBasil,
  snappea: drawSaffronSnapPea, marigold: drawSunMarigold, tomato: drawEmberTomato, berry: drawRubyBerry,
  aubergine: drawVelvetAubergine, sunflower: drawSovereignSunflower, squash: drawLanternSquash, orchid: drawFrostbellOrchid,
};

export function drawCropIcon(ctx, cropId, cx, cy, scale = 0.85) {
  drawCropAtStage(ctx, cropId, 4, cx, cy + 8 * scale, scale, false, 0, 0);
}
