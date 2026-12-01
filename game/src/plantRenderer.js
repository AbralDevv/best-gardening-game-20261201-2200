// Hand-crafted botanical Canvas2D renderer for Emberbrook Allotments:
// Raised cedar beds with live moisture/tilth soil texture, and 6 distinct heirloom
// crops drawn across all 5 growth stages (Seeded -> Sprout -> Leafy -> Budding -> Ripe) + Wilted.

import { CROP_CATALOG } from './crops.js';

const INK = '#2b1b14';

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function lerpColor(hexA, hexB, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * clamped);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * clamped);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * clamped);
  return `rgb(${r},${g},${bl})`;
}

export function getSoilFillColor(moisture) {
  if (moisture <= 25) return lerpColor('#c2996a', '#8c603f', moisture / 25);
  if (moisture <= 65) return lerpColor('#8c603f', '#4f3120', (moisture - 25) / 40);
  return lerpColor('#4f3120', '#2e1b13', (moisture - 65) / 35);
}

export function drawSoilBed(ctx, bed, x, y, w, h, isSelected, isHovered, time) {
  ctx.save();

  // Cast warm ground shadow on sandstone courtyard
  ctx.fillStyle = 'rgba(43, 27, 20, 0.24)';
  roundRectPath(ctx, x + 5, y + 8, w, h + 3, 9);
  ctx.fill();

  // Raised cedar timber front wall (2.5D depth)
  ctx.fillStyle = '#6c4127';
  roundRectPath(ctx, x, y + 6, w, h, 8);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Top cedar timber frame
  const frameGrad = ctx.createLinearGradient(x, y, x, y + h);
  frameGrad.addColorStop(0, '#b57b50');
  frameGrad.addColorStop(1, '#8c5736');
  ctx.fillStyle = frameGrad;
  roundRectPath(ctx, x, y, w, h - 4, 8);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Corner iron brackets on raised bed frame
  ctx.fillStyle = '#4a3d36';
  const corners = [
    [x + 4, y + 4],
    [x + w - 9, y + 4],
    [x + 4, y + h - 13],
    [x + w - 9, y + h - 13],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillRect(cx, cy, 5, 5);
  }

  // Inner recessed soil box
  const pad = 9;
  const sx = x + pad;
  const sy = y + pad;
  const sw = w - pad * 2;
  const sh = h - pad * 2 - 4;

  ctx.fillStyle = getSoilFillColor(bed.moisture);
  roundRectPath(ctx, sx, sy, sw, sh, 5);
  ctx.fill();

  // Inner top shadow along cedar lip
  ctx.fillStyle = 'rgba(20, 10, 6, 0.28)';
  ctx.fillRect(sx + 1, sy + 1, sw - 2, 7);

  // Plowed horizontal soil furrow lines
  ctx.strokeStyle = bed.moisture >= 55 ? 'rgba(24, 12, 8, 0.36)' : 'rgba(65, 39, 22, 0.34)';
  ctx.lineWidth = 1.6;
  for (let row = 1; row <= 3; row++) {
    const fy = sy + (sh * row) / 4;
    ctx.beginPath();
    ctx.moveTo(sx + 8, fy);
    ctx.lineTo(sx + sw - 8, fy);
    ctx.stroke();
  }

  // Parched soil crack marks when moisture < 28%
  if (bed.moisture < 28) {
    ctx.strokeStyle = 'rgba(72, 45, 24, 0.62)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(sx + 24, sy + 15);
    ctx.lineTo(sx + 36, sy + 27);
    ctx.lineTo(sx + 30, sy + 40);
    ctx.moveTo(sx + 36, sy + 27);
    ctx.lineTo(sx + 48, sy + 30);
    ctx.moveTo(sx + sw - 42, sy + 42);
    ctx.lineTo(sx + sw - 26, sy + 54);
    ctx.lineTo(sx + sw - 34, sy + 66);
    ctx.stroke();
  }

  // Rich soil golden humus flecks when tilth >= 75
  if (bed.tilth >= 75) {
    ctx.fillStyle = 'rgba(229, 194, 107, 0.45)';
    for (let i = 0; i < 10; i++) {
      const fx = sx + 14 + ((bed.id * 37 + i * 29) % Math.max(10, sw - 28));
      const fy = sy + 12 + ((bed.id * 19 + i * 17) % Math.max(10, sh - 22));
      ctx.beginPath();
      ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Straw/compost mulch rim when mulched
  if (bed.mulched) {
    ctx.strokeStyle = '#c89b44';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 4]);
    roundRectPath(ctx, sx + 2, sy + 2, sw - 4, sh - 4, 4);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Damp sheen droplets when freshly watered or deeply soaked
  if (bed.moisture >= 65) {
    ctx.fillStyle = 'rgba(135, 218, 236, 0.35)';
    for (let i = 0; i < 6; i++) {
      const dx = sx + 18 + ((bed.id * 43 + i * 31) % Math.max(12, sw - 36));
      const dy = sy + 14 + ((bed.id * 23 + i * 19) % Math.max(12, sh - 28));
      ctx.beginPath();
      ctx.ellipse(dx, dy, 4.5, 2.2, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Animated water splash ring
  if (bed.animSplash > 0) {
    const progress = 1 - bed.animSplash;
    ctx.strokeStyle = `rgba(116, 220, 242, ${bed.animSplash * 0.9})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(sx + sw / 2, sy + sh / 2, 16 + progress * 56, 8 + progress * 24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#3a2216';
  roundRectPath(ctx, sx, sy, sw, sh, 5);
  ctx.stroke();

  // Ripe warm golden aura inside bed
  if (bed.cropId && !bed.wilted && bed.stage === 4) {
    const pulse = 0.55 + 0.35 * Math.sin(time * 3.8 + bed.id);
    ctx.strokeStyle = `rgba(244, 198, 72, ${pulse})`;
    ctx.lineWidth = 3;
    roundRectPath(ctx, sx + 1.5, sy + 1.5, sw - 3, sh - 3, 4);
    ctx.stroke();
  }

  // Draw the 3 clustered botanical specimens inside the bed
  if (bed.cropId) {
    const bounce = 1 + Math.sin(bed.animPop * Math.PI) * 0.14;
    const spots = [
      { ox: -48, oy: 4, sc: 0.92, ph: 0.0 },
      { ox: 46, oy: 6, sc: 0.92, ph: 1.7 },
      { ox: 0, oy: 12, sc: 1.05, ph: 3.1 },
    ];
    for (const sp of spots) {
      drawCropAtStage(
        ctx,
        bed.cropId,
        bed.stage,
        sx + sw / 2 + sp.ox,
        sy + sh / 2 + sp.oy,
        sp.sc * bounce,
        bed.wilted,
        time,
        bed.id + sp.ph,
      );
    }
  }

  // Compact moisture micro-bar at top-left corner of bed frame
  const barX = x + 13;
  const barY = y + 3;
  const barW = 46;
  const barH = 5;
  ctx.fillStyle = '#2e1d15';
  roundRectPath(ctx, barX, barY, barW, barH, 2.5);
  ctx.fill();
  const fillW = Math.max(2, Math.round((barW - 2) * (bed.moisture / 100)));
  ctx.fillStyle = bed.moisture < 28 ? '#e06443' : bed.moisture < 60 ? '#4ea6c4' : '#32c5db';
  roundRectPath(ctx, barX + 1, barY + 1, fillW, barH - 2, 1.5);
  ctx.fill();

  // Tilth quality pip at top-right corner of bed frame
  const tilthColor = bed.tilth >= 75 ? '#f2c144' : bed.tilth >= 40 ? '#78b85a' : '#b85c3a';
  ctx.fillStyle = tilthColor;
  ctx.beginPath();
  ctx.arc(x + w - 16, y + 5.5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Status badges (Ripe star / Thirsty drop / Wilted icon)
  if (bed.cropId && bed.wilted) {
    drawBadgePill(ctx, x + w - 48, y + h - 22, 40, 15, 'WILT', '#694433', '#f5d6b8');
  } else if (bed.cropId && bed.stage === 4) {
    drawBadgePill(ctx, x + w - 48, y + h - 22, 40, 15, 'RIPE', '#c98816', '#fff9e0');
  } else if (bed.cropId && bed.moisture < 30) {
    // Crisp pulsing water-droplet alert
    const bob = Math.sin(time * 5 + bed.id) * 2;
    drawWaterDropAlert(ctx, x + w - 20, y + 26 + bob);
  }

  // Hover / Selection crisp botanical frame
  if (isSelected || isHovered) {
    ctx.strokeStyle = isSelected ? '#fff2c2' : 'rgba(255, 245, 208, 0.72)';
    ctx.lineWidth = isSelected ? 3.2 : 2;
    roundRectPath(ctx, x - 3, y - 3, w + 6, h + 3, 10);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBadgePill(ctx, x, y, w, h, label, bg, fg) {
  ctx.fillStyle = bg;
  roundRectPath(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = 'bold 9.5px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
}

function drawWaterDropAlert(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = '#36b7db';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 10);
  ctx.bezierCurveTo(cx + 8, cy, cx + 8, cy + 8, cx, cy + 9);
  ctx.bezierCurveTo(cx - 8, cy + 8, cx - 8, cy, cx, cy - 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#dff8ff';
  ctx.beginPath();
  ctx.arc(cx - 2, cy + 2, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCropAtStage(ctx, cropId, stage, cx, cy, scale = 1, wilted = false, time = 0, phase = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  const sway = wilted ? 0.12 : Math.sin(time * 2.1 + phase) * 0.045;
  ctx.rotate(sway);
  ctx.scale(scale, scale);

  if (wilted) {
    drawWiltedPlant(ctx);
    ctx.restore();
    return;
  }

  // Stage 0: Seeded mound with distinct species seeds
  if (stage === 0) {
    drawSeededMound(ctx, cropId);
    ctx.restore();
    return;
  }

  // Stage 1: Tender sprout with subtle species tint
  if (stage === 1) {
    drawSprout(ctx, cropId);
    ctx.restore();
    return;
  }

  // Stages 2, 3, 4: Fully distinct botanical species illustrations!
  switch (cropId) {
    case 'radish':
      drawCrimsonRadish(ctx, stage);
      break;
    case 'leek':
      drawSilverLeek(ctx, stage);
      break;
    case 'snappea':
      drawSaffronSnapPea(ctx, stage);
      break;
    case 'tomato':
      drawEmberTomato(ctx, stage);
      break;
    case 'squash':
      drawLanternSquash(ctx, stage);
      break;
    case 'orchid':
      drawFrostbellOrchid(ctx, stage);
      break;
    default:
      drawSprout(ctx, cropId);
  }
  ctx.restore();
}

function drawSeededMound(ctx, cropId) {
  const crop = CROP_CATALOG[cropId];
  ctx.fillStyle = '#5c3a23';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 4, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const seedColor = cropId === 'leek' ? '#2c2925' : cropId === 'squash' ? '#f2dfba' : crop ? crop.accentColor : '#e8d5a8';
  ctx.fillStyle = seedColor;
  const pts = [[-6, 3], [0, 1], [6, 4], [-2, 6]];
  for (const [px, py] of pts) {
    ctx.beginPath();
    ctx.ellipse(px, py, 2.7, 1.9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
}

function drawSprout(ctx, cropId) {
  const crop = CROP_CATALOG[cropId];
  const leaf = crop ? crop.leafColor : '#54964c';
  // Tiny mound base
  ctx.fillStyle = 'rgba(35, 18, 10, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stem
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.quadraticCurveTo(1, -4, 0, -10);
  ctx.stroke();
  ctx.strokeStyle = '#75b557';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Twin cotyledon leaves
  ctx.fillStyle = leaf;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-6, -10, 6.5, 3.6, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(6, -10, 6.5, 3.6, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawCrimsonRadish(ctx, stage) {
  // Foliage tufts (grow fuller from stage 2 -> 4)
  const leafScale = stage === 2 ? 0.78 : stage === 3 ? 0.95 : 1.1;
  ctx.save();
  ctx.translate(0, stage >= 3 ? -6 : 0);
  ctx.scale(leafScale, leafScale);
  const leaves = [
    { a: -0.75, len: 22, w: 7, c: '#38753e' },
    { a: 0.75, len: 22, w: 7, c: '#38753e' },
    { a: -0.32, len: 26, w: 7.5, c: '#4c944d' },
    { a: 0.32, len: 26, w: 7.5, c: '#4c944d' },
    { a: 0, len: 24, w: 6.5, c: '#66ad58' },
  ];
  for (const lf of leaves) {
    ctx.save();
    ctx.rotate(lf.a);
    ctx.fillStyle = lf.c;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-lf.w, -lf.len * 0.55, 0, -lf.len);
    ctx.quadraticCurveTo(lf.w, -lf.len * 0.55, 0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Swelling crimson root shoulder peeking out of soil at stage 3 & 4
  if (stage >= 3) {
    const r = stage === 4 ? 12.5 : 8.5;
    const grad = ctx.createRadialGradient(-3, -1, 1, 0, 2, r + 3);
    grad.addColorStop(0, '#f0546e');
    grad.addColorStop(0.65, '#c42142');
    grad.addColorStop(1, '#f3e7d9');
    ctx.fillStyle = grad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 3, r, r * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crisp white specular gleam on ripe radish
    if (stage === 4) {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(-4, -1, 3.2, 1.8, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSilverLeek(ctx, stage) {
  const height = stage === 2 ? 22 : stage === 3 ? 30 : 37;
  // Blanched creamy-white shaft base
  if (stage >= 3) {
    const w = stage === 4 ? 7 : 5;
    ctx.fillStyle = '#eef1e4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, -w / 2, -height * 0.38, w, height * 0.52, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Fanned silver-sage ribbon spears
  const blades = [
    { dx: -12, dy: -height * 0.82, c: '#4d7c68' },
    { dx: 12, dy: -height * 0.82, c: '#4d7c68' },
    { dx: -6, dy: -height * 0.98, c: '#669b82' },
    { dx: 6, dy: -height * 0.98, c: '#669b82' },
    { dx: 0, dy: -height * 1.06, c: '#86b89e' },
  ];
  for (const b of blades) {
    ctx.fillStyle = b.c;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-3, 2);
    ctx.quadraticCurveTo(b.dx * 0.45, b.dy * 0.5, b.dx, b.dy);
    ctx.quadraticCurveTo(b.dx * 0.45 + 4, b.dy * 0.5, 3, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Delicate pearl-green umbel gleam at Stage 4
  if (stage === 4) {
    ctx.fillStyle = '#dfede0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -height * 0.42, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawSaffronSnapPea(ctx, stage) {
  const h = stage === 2 ? 26 : stage === 3 ? 34 : 40;
  // Miniature bamboo tripod trellis
  ctx.strokeStyle = '#9e7c44';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-11, 7);
  ctx.lineTo(0, -h);
  ctx.lineTo(11, 7);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Climbing vine & lush rounded pea leaflets
  const nodes = stage === 2 ? 3 : stage === 3 ? 4 : 5;
  for (let i = 0; i < nodes; i++) {
    const ny = 2 - i * (h / (nodes + 0.3));
    const side = i % 2 === 0 ? -1 : 1;
    ctx.fillStyle = i % 2 === 0 ? '#468a46' : '#61a854';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(side * 7, ny, 6.5, 4, side * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Stage 3: Saffron butterfly blossoms
  if (stage >= 3) {
    const blooms = [[-7, -h * 0.55], [7, -h * 0.78], [0, -h * 0.92]];
    for (const [bx, by] of blooms) {
      ctx.fillStyle = '#f2b82e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Stage 4: Plump curved jade snap-pea pods hanging
  if (stage === 4) {
    const pods = [[-9, -12, 0.35], [8, -18, -0.35], [-2, -26, 0.18]];
    for (const [px, py, rot] of pods) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = '#8ad450';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawEmberTomato(ctx, stage) {
  const h = stage === 2 ? 26 : stage === 3 ? 33 : 39;
  // Cedar support stake
  ctx.fillStyle = '#7e5232';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.fillRect(-2, -h, 4, h + 7);
  ctx.strokeRect(-2, -h, 4, h + 7);

  // Bushy serrated dark-emerald vine clusters
  const canopy = stage === 2 ? [[-7, -11], [7, -14], [0, -21]] : [[-10, -10], [10, -12], [-8, -22], [8, -24], [0, -31]];
  for (const [lx, ly] of canopy) {
    ctx.fillStyle = '#336b38';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(lx, ly, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Stage 3: Yellow star tomato blossoms & baby green tomatoes
  if (stage === 3) {
    const buds = [[-9, -12], [9, -15]];
    for (const [gx, gy] of buds) {
      ctx.fillStyle = '#7bb846';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(gx, gy, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    const fl = [[-7, -21], [8, -24], [0, -31]];
    for (const [fx, fy] of fl) {
      ctx.fillStyle = '#ffd93b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(fx, fy, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Stage 4: Glossy vermilion-red & amber-gold ember tomatoes!
  if (stage === 4) {
    const fruits = [
      [-9, -11, 7.2, '#df3f22'],
      [9, -14, 7.0, '#ea5b26'],
      [-2, -24, 7.5, '#d62f1c'],
      [8, -27, 5.8, '#f08a24'],
    ];
    for (const [fx, fy, r, col] of fruits) {
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,244,214,0.72)';
      ctx.beginPath();
      ctx.arc(fx - r * 0.32, fy - r * 0.3, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLanternSquash(ctx, stage) {
  // Broad sprawling scalloped heart leaves
  const leafCount = stage === 2 ? 3 : 4;
  const dirs = [
    [-14, -4, -0.45],
    [14, -4, 0.45],
    [0, -14, 0],
    [-11, -14, -0.25],
  ];
  for (let i = 0; i < leafCount; i++) {
    const [lx, ly, rot] = dirs[i];
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = i % 2 === 0 ? '#36693f' : '#4a854c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Stage 3: Bright golden trumpet blossoms & young swelling gourd
  if (stage === 3) {
    ctx.fillStyle = '#6da344';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -1, 7.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const blooms = [[-8, -14, -0.35], [7, -15, 0.3]];
    for (const [bx, by, rot] of blooms) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(rot);
      ctx.fillStyle = '#ffbe2b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(-7.5, -8);
      ctx.quadraticCurveTo(0, -11, 7.5, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Stage 4: Iconic ribbed glowing marigold Lantern Squash!
  if (stage === 4) {
    // Ribbed gourd lobes
    ctx.fillStyle = '#df6f19';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-7, -2, 10, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(7, -2, 10, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f59227';
    ctx.beginPath();
    ctx.ellipse(0, -1.5, 9.5, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm lantern glow highlight
    ctx.fillStyle = 'rgba(255, 238, 178, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-3, -6, 3.2, 5.2, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Curled green stem crown
    ctx.strokeStyle = '#335c2d';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.quadraticCurveTo(3, -21, 8, -19);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

function drawFrostbellOrchid(ctx, stage) {
  // Rosette of arching silver-teal lance leaves
  const leaves = [[-13, -10, -0.55], [13, -10, 0.55], [-6, -15, -0.25], [6, -15, 0.25]];
  for (const [lx, ly, rot] of leaves) {
    ctx.save();
    ctx.rotate(rot);
    ctx.fillStyle = '#3b7375';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(-5, ly * 0.6, lx * 0.5, ly - 5);
    ctx.quadraticCurveTo(5, ly * 0.6, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Graceful arching flower stalk at Stage 3 & 4
  if (stage >= 3) {
    ctx.strokeStyle = '#2d5863';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-5, -24, 9, -34);
    ctx.stroke();

    const bells = stage === 4
      ? [[-1, -20, 7.5], [4, -28, 8.2], [11, -33, 7.2]]
      : [[2, -24, 4.5], [8, -31, 4.2]];
    for (const [bx, by, sz] of bells) {
      ctx.fillStyle = stage === 4 ? '#7c6ee6' : '#a89ee8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx, by - sz * 0.6);
      ctx.quadraticCurveTo(bx - sz, by + sz * 0.5, bx - sz * 0.65, by + sz);
      ctx.lineTo(bx + sz * 0.65, by + sz);
      ctx.quadraticCurveTo(bx + sz, by + sz * 0.5, bx, by - sz * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (stage === 4) {
        ctx.fillStyle = '#eef4ff';
        ctx.beginPath();
        ctx.arc(bx, by + sz * 0.35, sz * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawWiltedPlant(ctx) {
  ctx.strokeStyle = '#6b4e34';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(-4, -8, -13, -3);
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(5, -6, 12, 1);
  ctx.stroke();

  ctx.fillStyle = '#8a6b48';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(-13, -1, 6, 3.2, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(12, 2, 5.5, 3, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawCropIcon(ctx, cropId, cx, cy, scale = 0.85) {
  drawCropAtStage(ctx, cropId, 4, cx, cy + 8 * scale, scale, false, 0, 0);
}
