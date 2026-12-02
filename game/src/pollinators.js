// Living ambient wildlife for Emberbrook Allotments:
// Golden honeybees with dotted flight loops over blooming companion/prize beds,
// sunlit butterflies drifting across the garden, and a red-breasted canal robin by the fountain.

import { getBedBounds } from './gardenState.js';

const INK = '#241710';

export function renderGardenWildlife(ctx, state) {
  const time = state.time ?? 0;
  drawHoneybees(ctx, state, time);
  drawButterflies(ctx, time);
  drawCanalRobin(ctx, time);
}

function drawHoneybees(ctx, state, time) {
  const targets = [];
  for (let i = 0; i < state.beds.length && targets.length < 4; i++) {
    const b = state.beds[i];
    if (b.cropId && !b.wilted && b.stage >= 3 && ['marigold', 'basil', 'sunflower', 'berry'].includes(b.cropId)) targets.push(i);
  }
  if (!targets.length) targets.push(3, 6, 12);

  ctx.save();
  for (let i = 0; i < targets.length; i++) {
    const rect = getBedBounds(targets[i]), cx = rect.x + rect.w * 0.5, cy = rect.y + rect.h * 0.28;
    const angle = time * (2.1 + (i % 2) * 0.45) + i * 2.1, rx = 34 + (i % 2) * 12, ry = 13 + (i % 3) * 3;
    const bx = cx + Math.cos(angle) * rx, by = cy + Math.sin(angle * 2) * ry * 0.65;

    ctx.strokeStyle = 'rgba(255,232,138,0.72)'; ctx.lineWidth = 1.3; ctx.setLineDash([2.5, 4.5]);
    ctx.beginPath();
    for (let s = 4; s >= 0; s--) {
      const a = angle - s * 0.22, tx = cx + Math.cos(a) * rx, ty = cy + Math.sin(a * 2) * ry * 0.65;
      if (s === 4) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
    }
    ctx.stroke(); ctx.setLineDash([]);

    const flap = Math.sin(time * 32 + i) * 1.4;
    ctx.save(); ctx.translate(bx, by);
    ctx.fillStyle = 'rgba(245,252,255,0.85)'; ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(-1.5, -4 - flap * 0.4, 3.6, 2.2, -0.45, 0, Math.PI * 2); ctx.ellipse(2, -4 + flap * 0.4, 3.4, 2.1, 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f5be2c'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(0, 0, 5.2, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-1.5, -3); ctx.lineTo(-1.5, 3); ctx.moveTo(1.5, -3); ctx.lineTo(1.5, 3); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawButterflies(ctx, time) {
  const flyers = [
    { x0: 326, y0: 298, ax: 62, ay: 22, sp: 0.9, wing: '#f5b838', trim: '#c2522d' },
    { x0: 760, y0: 368, ax: 56, ay: 26, sp: 1.1, wing: '#faf0d7', trim: '#d98a26' },
  ];
  ctx.save();
  for (let i = 0; i < flyers.length; i++) {
    const f = flyers[i], t = time * f.sp + i * 2.4;
    const x = f.x0 + Math.sin(t) * f.ax, y = f.y0 + Math.sin(t * 2.1) * f.ay;
    const w = 4.2 + Math.abs(Math.cos(time * 9.5 + i)) * 4.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(t) * 0.25);
    ctx.strokeStyle = INK; ctx.lineWidth = 1;
    for (const d of [-1, 1]) {
      ctx.fillStyle = f.wing; ctx.beginPath(); ctx.ellipse(d * w * 0.65, -2.5, w * 0.72, 4.6, d * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = f.trim; ctx.beginPath(); ctx.ellipse(d * w * 0.45, 2.8, w * 0.46, 3.1, d * -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = INK; ctx.fillRect(-0.9, -4.5, 1.8, 9);
    ctx.restore();
  }
  ctx.restore();
}

function drawCanalRobin(ctx, time) {
  const rx = 682 + Math.sin(time * 0.55) * 14, ry = 132 - Math.abs(Math.sin(time * 3.2)) * 3.5;
  ctx.save(); ctx.translate(rx, ry); ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.fillStyle = '#5c4636'; ctx.beginPath(); ctx.moveTo(5, 1); ctx.lineTo(14, -3); ctx.lineTo(12, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6e503b'; ctx.beginPath(); ctx.ellipse(0, 0, 7.2, 5.4, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9522e'; ctx.beginPath(); ctx.arc(-3.2, 0.8, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e503b'; ctx.beginPath(); ctx.arc(-5.5, -4.2, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2b830'; ctx.beginPath(); ctx.moveTo(-9, -4.8); ctx.lineTo(-13.5, -3.5); ctx.lineTo(-9, -2.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-6.6, -5, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
