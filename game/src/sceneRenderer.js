// Living sunlit canal-side garden world renderer for Emberbrook Allotments:
// Seasonal sky & rolling hills, shimmering Emberbrook Canal, white picket rose fence,
// stone Canal Fountain ([F] refill), striped emerald meadow lawn, terracotta footpath,
// Plot #7 Scarecrow, Maren's Market Stall, Compost Bin, 20 raised terraced beds & Maren.

import { getSeasonForDay, getWeatherForDay } from './seasons.js';
import { getBedCompanionSynergy } from './soil.js';
import { BED_GEOMETRY, getBedBounds } from './gardenState.js';
import { drawSoilBed } from './plantRenderer.js';
import { drawGardenerWithTool, drawParticles } from './gardenerRenderer.js';

const INK = '#261710';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const CISTERN_RECT = { x: 528, y: 92, w: 124, h: 64 };
export const MARKET_STALL_RECT = { x: 10, y: 266, w: 98, h: 158 };
export const COMPOST_BIN_RECT = { x: 12, y: 448, w: 94, h: 132 };

export function getBedRect(bedIndex) {
  return getBedBounds(bedIndex);
}

export function renderGardenScene(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  const weather = getWeatherForDay(state.day);

  // 1. Lush mowed striped emerald meadow lawn (y = 124..608)
  drawMeadowLawn(ctx, season, state.time);

  // 2. Sunlit seasonal sky, rolling distant hills & vivid Emberbrook Canal (y = 46..126)
  drawSkyHillsAndCanal(ctx, season, state.time);

  // 3. White picket canal-side garden fence + blooming climbing roses
  drawPicketFenceAndRoses(ctx, season);

  // 4. Warm terracotta brick central footpath & raised-bed terrace aprons
  drawTerracottaPathways(ctx, season);

  // 5. Stone Canal Fountain & clickable [F] Refill plaque at head of central path
  drawCanalFountain(ctx, state.time, state.cisternRefillsLeft);

  // 6. Left Meadow World Landmarks: Scarecrow, Maren's Market Stall, Compost Bin & Wheelbarrow
  drawScarecrow(ctx, state.time);
  drawMarketStall(ctx, state);
  drawCompostBinAndWheelbarrow(ctx, state);

  // 7. 20 Raised Terraced Beds (5 cols x 4 rows) depth-sorted with Gardener Maren
  const gardenerRow = Math.max(
    0,
    Math.min(
      BED_GEOMETRY.rows - 1,
      Math.floor((state.gardener.y - BED_GEOMETRY.startY + 20) / (BED_GEOMETRY.height + BED_GEOMETRY.gapY)),
    ),
  );
  let drewGardener = false;
  const pouringBed = state.activeTool === 'water' && state.gardener.pourTimer > 0 ? state.selectedBed : -1;

  for (let row = 0; row < BED_GEOMETRY.rows; row++) {
    for (let col = 0; col < BED_GEOMETRY.cols; col++) {
      const idx = row * BED_GEOMETRY.cols + col;
      const rect = getBedRect(idx);
      const bed = state.beds[idx];
      const synergy = getBedCompanionSynergy(state.beds, idx);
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
        synergy,
        pouringBed === idx,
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

  // Draw clickable Fountain plaque ON TOP of rows so sunflowers never obscure [F]!
  drawFountainPlaque(ctx, state.cisternRefillsLeft);

  // 8. Particles & floating harvest/water feedback pills
  drawParticles(ctx, state);

  // 9. Atmospheric sunlight tint & weather particles
  ctx.fillStyle = season.ambientTint;
  ctx.fillRect(0, 46, 922, 562);

  if (weather.id === 'rain') {
    ctx.save();
    ctx.strokeStyle = 'rgba(185, 238, 255, 0.48)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 42; i++) {
      const rx = (i * 73 + state.time * 140) % 920;
      const ry = 52 + ((i * 59 + state.time * 320) % 548);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
    ctx.restore();
  } else if (weather.id === 'frost') {
    ctx.save();
    ctx.fillStyle = 'rgba(240, 250, 255, 0.65)';
    for (let i = 0; i < 30; i++) {
      const sx = (i * 97 + Math.sin(state.time + i) * 18 + 920) % 920;
      const sy = 56 + ((i * 61 + state.time * 24) % 545);
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (state.dayTransition > 0) {
    ctx.fillStyle = `rgba(26, 20, 32, ${state.dayTransition * 0.48})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function drawMeadowLawn(ctx, season, time) {
  ctx.save();
  // Alternating vertical sunlit mowed meadow lawn stripes
  const stripeW = 58;
  for (let x = 0; x < 928; x += stripeW) {
    ctx.fillStyle = Math.floor(x / stripeW) % 2 === 0 ? season.lawnA : season.lawnB;
    ctx.fillRect(x, 122, stripeW, 490);
  }

  // Cheerful scattered meadow wildflowers & grass tufts around margins
  const flowers = [
    [24, 152, '#fffef2'], [86, 148, '#ffd93b'], [18, 248, '#ff7aa2'],
    [98, 434, '#fffef2'], [28, 592, '#ffd93b'], [156, 596, '#fffef2'],
    [320, 595, '#ff7aa2'], [475, 597, '#ffd93b'], [680, 595, '#fffef2'],
    [840, 596, '#ff7aa2'], [910, 220, '#ffd93b'], [912, 412, '#fffef2'],
    [134, 154, '#ffd93b'], [352, 152, '#ff7aa2'], [720, 154, '#fffef2'],
  ];
  for (let i = 0; i < flowers.length; i++) {
    const [fx, fy, col] = flowers[i];
    const sway = Math.sin(time * 2 + i) * 1.2;
    ctx.fillStyle = col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(fx + sway, fy, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f5b318';
    ctx.beginPath();
    ctx.arc(fx + sway, fy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSkyHillsAndCanal(ctx, season, time) {
  ctx.save();
  // Sunlit gradient sky strip (y = 46..84)
  const skyGrad = ctx.createLinearGradient(0, 46, 0, 86);
  skyGrad.addColorStop(0, season.skyTop);
  skyGrad.addColorStop(1, season.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 46, 922, 40);

  // Soft sunlit clouds
  ctx.fillStyle = 'rgba(255, 253, 245, 0.85)';
  for (const [cx, cy, r] of [[120, 60, 12], [134, 58, 14], [148, 61, 10], [430, 58, 13], [446, 56, 15], [462, 59, 11], [760, 60, 12], [776, 58, 14]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Layered rolling sunlit hills & willow trees along far bank
  ctx.fillStyle = season.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 84);
  ctx.quadraticCurveTo(160, 56, 340, 78);
  ctx.quadraticCurveTo(560, 52, 740, 76);
  ctx.quadraticCurveTo(850, 62, 922, 78);
  ctx.lineTo(922, 86);
  ctx.lineTo(0, 86);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = season.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 86);
  ctx.quadraticCurveTo(110, 68, 250, 83);
  ctx.quadraticCurveTo(440, 64, 650, 83);
  ctx.quadraticCurveTo(800, 66, 922, 82);
  ctx.lineTo(922, 88);
  ctx.lineTo(0, 88);
  ctx.closePath();
  ctx.fill();

  // Charming sunlit trees along the distant canal bank
  for (const [tx, tr] of [[68, 12], [295, 11], [492, 13], [705, 11], [866, 13]]) {
    ctx.fillStyle = '#6e4527';
    ctx.fillRect(tx - 2, 73, 4, 12);
    ctx.fillStyle = season.id === 'amberfall' ? '#e37724' : season.id === 'frostwatch' ? '#6ca89e' : '#2f8f3d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(tx, 68, tr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = season.id === 'amberfall' ? '#ffb833' : season.id === 'frostwatch' ? '#a5d8d0' : '#58c44f';
    ctx.beginPath();
    ctx.arc(tx - 3, 65, tr * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sparkling Emberbrook Canal (y = 84..122)
  const canalGrad = ctx.createLinearGradient(0, 84, 0, 122);
  canalGrad.addColorStop(0, season.canalTop);
  canalGrad.addColorStop(1, season.canalBot);
  ctx.fillStyle = canalGrad;
  ctx.fillRect(0, 84, 922, 38);

  // Shimmering water highlights
  ctx.strokeStyle = 'rgba(235, 253, 255, 0.42)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 12; i++) {
    const rx = ((i * 84 + time * 20) % 880) + 12;
    const ry = 92 + (i % 3) * 9;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + 14, ry - 2.5, rx + 28, ry);
    ctx.stroke();
  }

  // Canal lotus lily pads / autumn leaves / frost edge
  if (season.id === 'thaw' || season.id === 'highsun') {
    for (const [px, py, pink] of [[155, 102, true], [345, 96, false], [450, 106, true], [748, 98, true]]) {
      const ox = px + Math.sin(time + px) * 3;
      ctx.fillStyle = '#47b854';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(ox, py, 9, 0.3, Math.PI * 1.9);
      ctx.lineTo(ox, py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (pink) {
        ctx.fillStyle = '#ff94b8';
        ctx.beginPath();
        ctx.arc(ox + 1.5, py - 1.5, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe566';
        ctx.beginPath();
        ctx.arc(ox + 1.5, py - 1.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (season.id === 'amberfall') {
    for (const [lx, ly, col] of [[160, 99, '#f06e1f'], [320, 106, '#ffba2e'], [470, 96, '#d94d1e'], [740, 104, '#ffba2e']]) {
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 6.5, 3.6, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(232, 248, 255, 0.62)';
    ctx.fillRect(0, 84, 922, 7);
    ctx.fillRect(0, 113, 922, 6);
  }

  // Cute docked wooden skiff rowboat on right edge of canal
  ctx.fillStyle = '#b06434';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(815, 104);
  ctx.quadraticCurveTo(855, 92, 898, 97);
  ctx.lineTo(895, 112);
  ctx.quadraticCurveTo(852, 115, 815, 104);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7c4120';
  ctx.fillRect(852, 98, 6, 13);
  ctx.fillRect(874, 97, 6, 14);

  // Cut-stone canal coping wall
  ctx.fillStyle = '#d9c5a0';
  ctx.fillRect(0, 118, 922, 11);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 118);
  ctx.lineTo(922, 118);
  ctx.moveTo(0, 129);
  ctx.lineTo(922, 129);
  ctx.stroke();
  for (let bx = 0; bx < 922; bx += 46) {
    ctx.beginPath();
    ctx.moveTo(bx, 118);
    ctx.lineTo(bx, 129);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPicketFenceAndRoses(ctx, season) {
  ctx.save();
  // Horizontal fence rails (leaving opening at central Fountain x=536..644)
  const segments = [[0, 536], [644, 922]];
  for (const [x1, x2] of segments) {
    ctx.fillStyle = '#fff9ed';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.fillRect(x1, 133, x2 - x1, 4);
    ctx.strokeRect(x1, 133, x2 - x1, 4);
    ctx.fillRect(x1, 142, x2 - x1, 4);
    ctx.strokeRect(x1, 142, x2 - x1, 4);

    for (let px = x1 + 6; px < x2 - 6; px += 16) {
      ctx.fillStyle = '#fffdf7';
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

  // Lush blooming rose bushes along the white picket fence!
  const roseColor = season.id === 'amberfall' ? '#ff9d2e' : season.id === 'frostwatch' ? '#a6c8ff' : '#ff4f79';
  for (const rx of [128, 286, 444, 700, 868]) {
    ctx.fillStyle = '#2d8a3e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(rx - 7, 145, 7, 0, Math.PI * 2);
    ctx.arc(rx + 7, 145, 7, 0, Math.PI * 2);
    ctx.arc(rx, 141, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = roseColor;
    for (const [bx, by] of [[-5, 141], [5, 143], [0, 137]]) {
      ctx.beginPath();
      ctx.arc(rx + bx, by, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawTerracottaPathways(ctx, season) {
  ctx.save();
  // Warm sandy garden court border framing West (3x4) & East (2x4) terraces
  ctx.fillStyle = 'rgba(244, 224, 184, 0.72)';
  ctx.strokeStyle = '#9c7c52';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(110, 159, 466, 432, 12);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(604, 159, 310, 432, 12);
  ctx.fill();
  ctx.stroke();

  // Warm terracotta brick central footpath leading straight up to the Canal Fountain!
  const px = 576;
  const pw = 28;
  ctx.fillStyle = season.pathGrout;
  ctx.fillRect(px, 148, pw, 460);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px, 148);
  ctx.lineTo(px, 608);
  ctx.moveTo(px + pw, 148);
  ctx.lineTo(px + pw, 608);
  ctx.stroke();

  for (let by = 152; by < 606; by += 16) {
    ctx.fillStyle = by % 32 === 0 ? season.pathBrick : '#cc7447';
    ctx.fillRect(px + 2, by, pw - 4, 12);
    ctx.strokeStyle = 'rgba(46, 24, 14, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 2, by, pw - 4, 12);
  }
  ctx.restore();
}

function drawCanalFountain(ctx, time, refillsLeft) {
  ctx.save();
  const cx = 590;
  const cy = 117;

  // Carved stone circular fountain basin
  ctx.fillStyle = '#d9cfb8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, 42, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sparkling azure fountain pool
  ctx.fillStyle = refillsLeft > 0 ? '#32c5eb' : '#6c7a80';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 33, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (refillsLeft > 0) {
    const rr = 8 + ((time * 16) % 16);
    ctx.strokeStyle = 'rgba(230, 252, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, rr, rr * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#c9b896';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cx - 10, cy - 17, 20, 20, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0ba3c';
  ctx.beginPath();
  ctx.arc(cx, cy - 10, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (refillsLeft > 0) {
    ctx.strokeStyle = '#d9fbff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.quadraticCurveTo(cx, cy + 2, cx, cy + 7);
    ctx.stroke();
  }

  ctx.restore();
}

function drawFountainPlaque(ctx, refillsLeft) {
  ctx.save();
  const cx = 590;
  const cy = 117;
  ctx.fillStyle = refillsLeft > 0 ? '#e6faff' : '#ded6c6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 58, cy + 16, 116, 16, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = refillsLeft > 0 ? '#0c5973' : '#6b5c4d';
  ctx.font = `bold 8.8px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(refillsLeft > 0 ? 'FOUNTAIN · REFILL [F]' : 'FOUNTAIN · DAWN', cx, cy + 24.5);
  ctx.restore();
}

function drawScarecrow(ctx, time) {
  ctx.save();
  const x = 58;
  const y = 204;
  const tilt = Math.sin(time * 1.8) * 0.03;

  // Ground shadow
  ctx.fillStyle = 'rgba(26, 48, 16, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 40, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y + 36);
  ctx.rotate(tilt);
  ctx.translate(0, -36);

  // Wooden post
  ctx.fillStyle = '#85532f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(-3.5, -18, 7, 58);
  ctx.strokeRect(-3.5, -18, 7, 58);
  // Crossbar arms + straw tufts
  ctx.fillRect(-26, -6, 52, 5.5);
  ctx.strokeRect(-26, -6, 52, 5.5);
  ctx.strokeStyle = '#f2c84b';
  ctx.lineWidth = 2;
  for (const sx of [-28, 28]) {
    for (const dy of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(sx, -3);
      ctx.lineTo(sx + (sx < 0 ? -7 : 7), -3 + dy);
      ctx.stroke();
    }
  }

  // Cheerful red-and-cream striped gardener shirt
  ctx.fillStyle = '#e04836';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-14, -10, 28, 28, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5db';
  ctx.fillRect(-13, -3, 26, 5);
  ctx.fillRect(-13, 7, 26, 5);

  // Burlap smiling head
  ctx.fillStyle = '#edd19c';
  ctx.beginPath();
  ctx.arc(0, -21, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-3.5, -22, 1.6, 0, Math.PI * 2);
  ctx.arc(3.5, -22, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -19, 4, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Blue sunhat with gold band
  ctx.fillStyle = '#2d8aa6';
  ctx.beginPath();
  ctx.ellipse(0, -30, 18, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -31, 9.5, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffcb38';
  ctx.fillRect(-9, -33, 18, 3.2);

  // Perched little robin on right arm!
  ctx.fillStyle = '#4094e8';
  ctx.beginPath();
  ctx.arc(20, -11, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff8c24';
  ctx.beginPath();
  ctx.moveTo(24, -12);
  ctx.lineTo(28, -10.5);
  ctx.lineTo(24, -9);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawMarketStall(ctx, state) {
  ctx.save();
  const r = MARKET_STALL_RECT;
  // Meadow shadow
  ctx.fillStyle = 'rgba(26, 48, 16, 0.28)';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + r.h - 4, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back wooden stall posts
  ctx.fillStyle = '#8c5328';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(r.x + 10, r.y + 30, 6, 86);
  ctx.strokeRect(r.x + 10, r.y + 30, 6, 86);
  ctx.fillRect(r.x + r.w - 16, r.y + 30, 6, 86);
  ctx.strokeRect(r.x + r.w - 16, r.y + 30, 6, 86);

  // Iconic red-and-cream striped market awning!
  const stripes = 6;
  const sw = (r.w - 4) / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e6472e' : '#fff8e6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(r.x + 2 + i * sw, r.y + 6);
    ctx.lineTo(r.x + 2 + (i + 1) * sw, r.y + 6);
    ctx.lineTo(r.x + 2 + (i + 1) * sw, r.y + 38);
    ctx.arc(r.x + 2 + (i + 0.5) * sw, r.y + 38, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Colorful produce crates piled on the market cart counter!
  const produce = [
    [r.x + 20, r.y + 78, '#f2331b'], [r.x + 31, r.y + 76, '#ff9d1c'],
    [r.x + 42, r.y + 78, '#ffd426'], [r.x + 54, r.y + 76, '#58c94b'],
    [r.x + 65, r.y + 78, '#9044d6'], [r.x + 76, r.y + 77, '#f22454'],
    [r.x + 26, r.y + 70, '#ff6a24'], [r.x + 48, r.y + 69, '#ffe038'],
    [r.x + 70, r.y + 70, '#f2331b'],
  ];
  for (const [px, py, col] of produce) {
    ctx.fillStyle = col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Wooden cart counter front + sign plaque
  ctx.fillStyle = '#cf8948';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(r.x + 6, r.y + 82, r.w - 12, 48, 6);
  ctx.fill();
  ctx.stroke();

  // Sign plaque
  ctx.fillStyle = '#fff5d9';
  ctx.beginPath();
  ctx.roundRect(r.x + 12, r.y + 90, r.w - 24, 32, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `bold 9.5px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText("MAREN'S", r.x + r.w / 2, r.y + 102);
  ctx.fillStyle = '#b8421e';
  ctx.fillText('MARKET [B]', r.x + r.w / 2, r.y + 115);

  // Wooden spoked wheels
  for (const wx of [r.x + 24, r.x + r.w - 24]) {
    ctx.fillStyle = '#7c4824';
    ctx.beginPath();
    ctx.arc(wx, r.y + 138, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8c484';
    ctx.beginPath();
    ctx.arc(wx, r.y + 138, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawCompostBinAndWheelbarrow(ctx, state) {
  ctx.save();
  const r = COMPOST_BIN_RECT;
  // Shadow
  ctx.fillStyle = 'rgba(26, 48, 16, 0.25)';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + 62, 40, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rich dark compost heap mound
  ctx.fillStyle = '#5c381c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + 10, r.y + 56);
  ctx.quadraticCurveTo(r.x + r.w / 2, r.y + 6, r.x + r.w - 10, r.y + 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wooden slatted front crib planks
  ctx.fillStyle = '#9c6234';
  for (const py of [r.y + 38, r.y + 49]) {
    ctx.fillRect(r.x + 12, py, r.w - 24, 8);
    ctx.strokeRect(r.x + 12, py, r.w - 24, 8);
  }
  // Happy green sprout atop compost heap
  ctx.fillStyle = '#5bd454';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2 - 6, r.y + 24, 7, 3.6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2 + 6, r.y + 24, 7, 3.6, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Compost plaque
  ctx.fillStyle = '#fff5d9';
  ctx.beginPath();
  ctx.roundRect(r.x + 8, r.y + 64, r.w - 16, 20, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4d3214';
  ctx.font = `bold 9.5px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(`COMPOST x${state.compostCount}`, r.x + r.w / 2, r.y + 77);

  // Cute wooden garden wheelbarrow beneath compost bin!
  const wx = r.x + 48;
  const wy = r.y + 108;
  ctx.fillStyle = '#2d8a42';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(wx - 6, wy - 6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff921c';
  ctx.beginPath();
  ctx.arc(wx + 5, wy - 7, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c46a33';
  ctx.beginPath();
  ctx.moveTo(wx - 22, wy - 4);
  ctx.lineTo(wx + 18, wy - 4);
  ctx.lineTo(wx + 12, wy + 10);
  ctx.lineTo(wx - 16, wy + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5e3b22';
  ctx.beginPath();
  ctx.arc(wx - 22, wy + 10, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
