// Full canal-side terrace environment renderer for Emberbrook Allotments:
// Shimmering canal with seasonal motifs, rainwater cistern pump, warm flagstone
// courtyard, 16 raised beds as the hero centerpiece, and Maren layered naturally by depth.

import { getSeasonForDay, getWeatherForDay } from './seasons.js';
import { drawSoilBed } from './plantRenderer.js';
import { drawGardenerWithTool, drawParticles } from './gardenerRenderer.js';

const INK = '#2b1b14';

export const BED_LAYOUT = {
  startX: 52,
  startY: 144,
  width: 192,
  height: 98,
  gapX: 22,
  gapY: 14,
  cols: 4,
  rows: 4,
};

export const CISTERN_RECT = { x: 46, y: 66, w: 122, h: 58 };

export function getBedRect(bedIndex) {
  const col = bedIndex % BED_LAYOUT.cols;
  const row = Math.floor(bedIndex / BED_LAYOUT.cols);
  return {
    x: BED_LAYOUT.startX + col * (BED_LAYOUT.width + BED_LAYOUT.gapX),
    y: BED_LAYOUT.startY + row * (BED_LAYOUT.height + BED_LAYOUT.gapY),
    w: BED_LAYOUT.width,
    h: BED_LAYOUT.height,
  };
}

export function renderGardenScene(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  const weather = getWeatherForDay(state.day);

  // 1. Warm sandstone flagstone terrace courtyard
  ctx.fillStyle = season.flagstoneA;
  ctx.fillRect(0, 0, 1280, 720);

  // Alternating stone slab paving tiles for rich tactile craft
  const tileW = 64;
  const tileH = 44;
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(72, 50, 32, 0.14)';
  for (let row = 2; row < 16; row++) {
    const offset = (row % 2) * 32;
    for (let col = -1; col < 21; col++) {
      const tx = col * tileW + offset;
      const ty = row * tileH;
      if ((row + col) % 3 === 0) {
        ctx.fillStyle = season.flagstoneB;
        ctx.fillRect(tx, ty, tileW, tileH);
      }
      ctx.strokeRect(tx, ty, tileW, tileH);
    }
  }

  // Subtle creeping moss accents in courtyard corners
  ctx.fillStyle = season.id === 'frostwatch' ? 'rgba(180, 206, 224, 0.45)' : 'rgba(92, 134, 78, 0.25)';
  const mossSpots = [
    [22, 165, 18, 9],
    [34, 380, 15, 8],
    [24, 560, 22, 10],
    [892, 265, 12, 8],
    [894, 510, 14, 9],
  ];
  for (const [mx, my, rx, ry] of mossSpots) {
    ctx.beginPath();
    ctx.ellipse(mx, my, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Emberbrook Canal along northern edge (y = 54..120)
  drawEmberbrookCanal(ctx, season, state.time, state.cisternRefillsLeft);

  // 3. Raised allotment beds (4 rows) with Maren depth-sorted among rows
  const gardenerRow = Math.max(
    0,
    Math.min(3, Math.floor((state.gardener.y - BED_LAYOUT.startY + 20) / (BED_LAYOUT.height + BED_LAYOUT.gapY))),
  );
  let drewGardener = false;

  for (let row = 0; row < BED_LAYOUT.rows; row++) {
    for (let col = 0; col < BED_LAYOUT.cols; col++) {
      const idx = row * BED_LAYOUT.cols + col;
      const rect = getBedRect(idx);
      const bed = state.beds[idx];
      drawSoilBed(
        ctx,
        bed,
        rect.x,
        rect.y,
        rect.w,
        rect.h,
        state.selectedBed === idx,
        state.hoveredBed === idx,
        state.time,
      );
    }
    if (row === gardenerRow && !drewGardener) {
      drawGardenerWithTool(ctx, state);
      drewGardener = true;
    }
  }
  if (!drewGardener) {
    drawGardenerWithTool(ctx, state);
  }

  // 4. Particles & floating harvest/water feedback pills
  drawParticles(ctx, state);

  // 5. Subtle seasonal atmospheric light & weather streaks (rain or frost sparkles)
  ctx.fillStyle = season.ambientTint;
  ctx.fillRect(0, 56, 1280, 542);

  if (weather.id === 'rain') {
    ctx.save();
    ctx.strokeStyle = 'rgba(185, 232, 245, 0.42)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 73 + state.time * 140) % 1280);
      const ry = 60 + ((i * 59 + state.time * 320) % 530);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
    ctx.restore();
  } else if (weather.id === 'frost') {
    ctx.save();
    ctx.fillStyle = 'rgba(235, 246, 255, 0.55)';
    for (let i = 0; i < 28; i++) {
      const sx = (i * 97 + Math.sin(state.time + i) * 18 + 1280) % 1280;
      const sy = 65 + ((i * 61 + state.time * 24) % 525);
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 6. Clean twilight-to-dawn curtain flash on day advance
  if (state.dayTransition > 0) {
    ctx.fillStyle = `rgba(28, 22, 34, ${state.dayTransition * 0.48})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function drawEmberbrookCanal(ctx, season, time, refillsLeft) {
  ctx.save();
  // Water channel
  const grad = ctx.createLinearGradient(0, 56, 0, 120);
  grad.addColorStop(0, season.canalTop);
  grad.addColorStop(1, season.canalBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 54, 906, 66);

  // Rippling cream water highlights
  ctx.strokeStyle = 'rgba(240, 248, 246, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const rx = ((i * 88 + time * 18) % 860) + 18;
    const ry = 66 + (i % 3) * 16;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + 18, ry - 3, rx + 36, ry);
    ctx.stroke();
  }

  // Seasonal floating canal details
  if (season.id === 'thaw' || season.id === 'highsun') {
    const pads = [240, 420, 610, 780];
    for (let i = 0; i < pads.length; i++) {
      const px = pads[i] + Math.sin(time * 0.8 + i) * 4;
      const py = 82 + (i % 2) * 14;
      ctx.fillStyle = '#4c8e58';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0.3, Math.PI * 1.9);
      ctx.lineTo(px, py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (i % 2 === 0) {
        ctx.fillStyle = '#f8e6b4';
        ctx.beginPath();
        ctx.arc(px + 2, py - 2, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (season.id === 'amberfall') {
    const leaves = [230, 380, 540, 710, 820];
    for (let i = 0; i < leaves.length; i++) {
      const lx = ((leaves[i] + time * 12) % 690) + 185;
      const ly = 75 + (i % 3) * 14;
      ctx.fillStyle = i % 2 === 0 ? '#d96926' : '#e6a82e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 7, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Frostwatch ice rim plates
    ctx.fillStyle = 'rgba(220, 238, 250, 0.55)';
    ctx.fillRect(190, 56, 700, 12);
    ctx.fillRect(210, 104, 670, 10);
  }

  // Cut-stone canal coping wall
  ctx.fillStyle = '#cbb898';
  ctx.fillRect(0, 116, 906, 13);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 116);
  ctx.lineTo(906, 116);
  ctx.moveTo(0, 129);
  ctx.lineTo(906, 129);
  ctx.stroke();
  for (let bx = 0; bx < 906; bx += 54) {
    ctx.beginPath();
    ctx.moveTo(bx, 116);
    ctx.lineTo(bx, 129);
    ctx.stroke();
  }

  // Charming wooden canal mooring posts along northern coping
  const posts = [208, 495, 868];
  for (const px of posts) {
    ctx.fillStyle = '#7c5134';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(px, 102, 12, 20, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a3714d';
    ctx.beginPath();
    ctx.ellipse(px + 6, 103, 6, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Stone Rainwater Cistern & Brass Hand-Pump (clickable to refill!)
  const c = CISTERN_RECT;
  ctx.fillStyle = '#9e8f7b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(c.x, c.y + 10, 48, 44, 7);
  ctx.fill();
  ctx.stroke();

  // Water shimmer inside cistern barrel
  ctx.fillStyle = refillsLeft > 0 ? '#4ab4cc' : '#585049';
  ctx.beginPath();
  ctx.ellipse(c.x + 24, c.y + 14, 18, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Brass hand-pump spout
  ctx.fillStyle = '#d99e3e';
  ctx.fillRect(c.x + 19, c.y + 1, 10, 14);
  ctx.strokeRect(c.x + 19, c.y + 1, 10, 14);
  ctx.beginPath();
  ctx.moveTo(c.x + 29, c.y + 5);
  ctx.lineTo(c.x + 41, c.y + 11);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Neat cistern label badge
  ctx.fillStyle = refillsLeft > 0 ? '#faf3e3' : '#d8cfc0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(c.x + 52, c.y + 14, 78, 34, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 10.5px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CISTERN [F]', c.x + 91, c.y + 27);
  ctx.fillStyle = refillsLeft > 0 ? '#1b6d85' : '#7a695c';
  ctx.font = 'bold 10px system-ui, -apple-system, sans-serif';
  ctx.fillText(refillsLeft > 0 ? `+4 Water (${refillsLeft})` : 'Refills Dawn', c.x + 91, c.y + 41);

  ctx.restore();
}
