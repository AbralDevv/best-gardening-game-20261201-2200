// Gardener Maren, iconic copper-and-verdigris watering can in hand,
// held tool poses (watering can, seed packet, brass shears, compost trowel), and particles.

const INK = '#2b1b14';

function strokeArc(ctx, x, y, r, sA, eA, lw, col) {
  ctx.strokeStyle = col; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.arc(x, y, r, sA, eA); ctx.stroke();
}

function dot(ctx, x, y, r, fill, lw = 1.6, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function ell(ctx, x, y, rx, ry, rot, fill, lw = 1.6, stroke = INK) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function rectFS(ctx, x, y, w, h, fill, lw = 1.6, stroke = INK) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  if (lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
}

export function drawWateringCan(ctx, x, y, scale = 1, tiltRad = 0, pouring = false, time = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tiltRad); ctx.scale(scale, scale);

  strokeArc(ctx, -13, -2, 9.5, Math.PI * 0.45, Math.PI * 1.55, 5.5, INK);
  strokeArc(ctx, -13, -2, 9.5, Math.PI * 0.45, Math.PI * 1.55, 2.8, '#d18447');
  strokeArc(ctx, -1, -12, 11, Math.PI * 1.05, Math.PI * 1.95, 5.2, INK);
  strokeArc(ctx, -1, -12, 11, Math.PI * 1.05, Math.PI * 1.95, 2.6, '#e09a58');

  ctx.fillStyle = '#c97a3e'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(8, 5); ctx.lineTo(30, -10); ctx.lineTo(27, -14); ctx.lineTo(6, -2); ctx.closePath();
  ctx.fill(); ctx.stroke();

  ell(ctx, 31, -13, 4.5, 7.2, 0.55, '#e8b954', 1.8);

  const g = ctx.createLinearGradient(-12, -10, 12, 12);
  g.addColorStop(0, '#e69b57'); g.addColorStop(0.55, '#c47135'); g.addColorStop(1, '#8c4920');
  ctx.fillStyle = g; ctx.lineWidth = 2.1;
  ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(10, -11); ctx.lineTo(13, 12); ctx.lineTo(-14, 12); ctx.closePath();
  ctx.fill(); ctx.stroke();

  rectFS(ctx, -11.5, -2, 23, 5.5, '#479c92', 1.2);
  ell(ctx, -0.5, -11, 10.5, 3.2, 0, '#e5b855', 1.5);
  ctx.fillStyle = 'rgba(255,244,212,0.55)'; ctx.fillRect(-7, -8, 3.2, 16);

  if (pouring) {
    for (let s = -2; s <= 2; s++) {
      const spread = s * 5.8, pulse = Math.sin(time * 16 + s * 1.4) * 2.8;
      ctx.strokeStyle = s % 2 === 0 ? '#5cd4e3' : '#e6fbff';
      ctx.lineWidth = s === 0 ? 2.8 : 2.2;
      ctx.setLineDash([8, 4]); ctx.lineDashOffset = -(time * 58 + s * 6);
      ctx.beginPath(); ctx.moveTo(33, -12 + s * 1.9); ctx.quadraticCurveTo(52 + spread * 0.45, -3 + pulse, 62 + spread, 30); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(218,250,255,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(62, 31, 16, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    for (let d = 0; d < 8; d++) {
      dot(ctx, 46 + d * 4.5 + Math.sin(time * 12 + d) * 2.5, 22 + ((d * 7) % 12), 2.3 + (d % 2) * 0.7, '#8ce6f2', 1.05, '#1b5d66');
    }
  }
  ctx.restore();
}

export function drawShearsIcon(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#d9dfe3'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(18, -11); ctx.lineTo(15, -2); ctx.lineTo(-2, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2, 2); ctx.lineTo(18, 10); ctx.lineTo(15, 2); ctx.lineTo(-2, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c4832c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-14, -8); ctx.moveTo(-2, 2); ctx.lineTo(-14, 10); ctx.stroke();
  dot(ctx, 0, 1, 3, '#e8b954', 1.4);
  ctx.restore();
}

export function drawCompostIcon(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#5e3c20'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-15, 9); ctx.quadraticCurveTo(0, -13, 15, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#d9ab43'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-8, 4); ctx.lineTo(-2, -2); ctx.moveTo(4, 5); ctx.lineTo(9, 1); ctx.stroke();
  ell(ctx, -3, -6, 6, 3.2, -0.45, '#69b054', 1.3);
  ell(ctx, 4, -6, 6, 3.2, 0.45, '#69b054', 1.3);
  ctx.restore();
}

export function drawGardenerWithTool(ctx, state) {
  const g = state.gardener;
  const pouring = state.activeTool === 'water' && g.pourTimer > 0;

  ctx.save();
  ctx.translate(g.x, g.y + Math.sin(state.time * 3.4) * 1.6);
  ell(ctx, 0, 26, 22, 8, 0, 'rgba(43,27,20,0.28)', 0);
  ctx.scale(g.facing >= 0 ? 1 : -1, 1);

  ell(ctx, -6, 23, 6.5, 4.2, 0, '#472d1f', 1.9);
  ell(ctx, 7, 23, 6.5, 4.2, 0, '#472d1f', 1.9);
  rectFS(ctx, -10, 8, 8, 14, '#4c5c43', 1.9);
  rectFS(ctx, 2, 8, 8, 14, '#4c5c43', 1.9);

  ctx.fillStyle = '#f2e6cf'; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
  ctx.beginPath(); ctx.roundRect(-14, -15, 28, 25, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b95132';
  ctx.beginPath(); ctx.roundRect(-11, -10, 22, 24, 5); ctx.fill(); ctx.stroke();
  rectFS(ctx, -7, 0, 14, 9, '#963d23', 1.6);
  rectFS(ctx, -4, -3, 6, 5, '#f6ecd2', 1.4);

  dot(ctx, 0, -25, 11.5, '#efc09b', 1.9);
  dot(ctx, -9, -22, 5.5, '#7e3b24', 1.8);
  dot(ctx, 4.5, -26, 1.8, INK, 0);
  strokeArc(ctx, 4, -22, 3.2, 0.1, Math.PI * 0.8, 1.5, INK);

  ell(ctx, 0, -33, 21, 6.2, -0.06, '#e5be6c', 2);
  ctx.fillStyle = '#d7ad57'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -34, 11, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  rectFS(ctx, -10.5, -36.5, 21, 4, '#1d4d44', 1.6);

  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
  ctx.beginPath(); ctx.moveTo(9, -8); ctx.lineTo(24, -1); ctx.stroke();
  ctx.strokeStyle = '#f2e6cf'; ctx.lineWidth = 4.2; ctx.stroke();
  dot(ctx, 25, -1, 4.8, '#473428', 1.6);

  if (state.activeTool === 'water') drawWateringCan(ctx, 43, 0, 1.24, pouring ? 0.38 : 0.14, pouring, state.time);
  else if (state.activeTool === 'harvest') drawShearsIcon(ctx, 36, -3, 1.15);
  else if (state.activeTool === 'compost') drawCompostIcon(ctx, 36, -1, 1.0);
  else {
    ctx.save(); ctx.translate(34, -2); ctx.rotate(0.28);
    rectFS(ctx, -9, -12, 18, 22, '#faf0d7', 1.8);
    ctx.fillStyle = '#4c8653'; ctx.fillRect(-7, -10, 14, 6);
    dot(ctx, 0, 2, 4.5, '#d65336', 0);
    ctx.restore();
  }
  ctx.restore();
}

export function drawParticles(ctx, state) {
  ctx.save();
  for (const p of state.particles) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.globalAlpha = a;
    dot(ctx, p.x, p.y, p.size * (0.5 + 0.5 * a), p.color, 1.1);
  }
  ctx.globalAlpha = 1;
  for (const f of state.floatingTexts) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life / (f.maxLife * 0.45)));
    ctx.font = 'bold 12.5px system-ui,-apple-system,sans-serif';
    const w = ctx.measureText(f.text).width + 18, h = 23;
    ctx.fillStyle = f.bg; ctx.strokeStyle = '#c4962c'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(f.x - w / 2, f.y - h / 2, w, h, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = f.color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(f.text, f.x, f.y + 0.5);
  }
  ctx.restore();
}
