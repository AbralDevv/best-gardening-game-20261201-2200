// Gardener Maren, iconic copper-and-verdigris watering can in hand,
// held tool poses (watering can, seed packet, brass shears, compost trowel), and particles.

const INK = '#2b1b14';

export function drawWateringCan(ctx, x, y, scale = 1, tiltRad = 0, pouring = false, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltRad);
  ctx.scale(scale, scale);

  // Rear curved copper handle
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(-13, -2, 9.5, Math.PI * 0.45, Math.PI * 1.55);
  ctx.stroke();
  ctx.strokeStyle = '#d18447';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Top arched carry handle
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.arc(-1, -12, 11, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.strokeStyle = '#e09a58';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Long angled copper gooseneck spout
  ctx.fillStyle = '#c97a3e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, 5);
  ctx.lineTo(30, -10);
  ctx.lineTo(27, -14);
  ctx.lineTo(6, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass watering rose head at spout tip
  ctx.fillStyle = '#e8b954';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(31, -13, 4.5, 7.2, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tapered hammered-copper can body
  const bodyGrad = ctx.createLinearGradient(-12, -10, 12, 12);
  bodyGrad.addColorStop(0, '#e69b57');
  bodyGrad.addColorStop(0.55, '#c47135');
  bodyGrad.addColorStop(1, '#8c4920');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-11, -11);
  ctx.lineTo(10, -11);
  ctx.lineTo(13, 12);
  ctx.lineTo(-14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Signature verdigris patina band across middle of copper can
  ctx.fillStyle = '#479c92';
  ctx.fillRect(-11.5, -2, 23, 5.5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-11.5, -2, 23, 5.5);

  // Brass top splash guard rim
  ctx.fillStyle = '#e5b855';
  ctx.beginPath();
  ctx.ellipse(-0.5, -11, 10.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Specular gleam
  ctx.fillStyle = 'rgba(255, 244, 212, 0.55)';
  ctx.fillRect(-7, -8, 3.2, 16);

  // Live shimmering arc of water streams pouring from rose head!
  if (pouring) {
    ctx.save();
    for (let s = -2; s <= 2; s++) {
      const spread = s * 5.2;
      const pulse = Math.sin(time * 16 + s * 1.4) * 3;
      ctx.strokeStyle = s % 2 === 0 ? '#5cd2eb' : '#d2f7ff';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 4]);
      ctx.lineDashOffset = -(time * 55 + s * 6);
      ctx.beginPath();
      ctx.moveTo(33, -12 + s * 1.8);
      ctx.quadraticCurveTo(50 + spread * 0.4, -4 + pulse, 58 + spread, 28);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Splash droplets at bottom of stream
    ctx.fillStyle = '#8ae4f7';
    ctx.strokeStyle = '#1b6d85';
    ctx.lineWidth = 1.1;
    for (let d = 0; d < 6; d++) {
      const dx = 46 + d * 5 + Math.sin(time * 12 + d) * 2.5;
      const dy = 24 + ((d * 7) % 10);
      ctx.beginPath();
      ctx.arc(dx, dy, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawShearsIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Blades
  ctx.fillStyle = '#d9dfe3';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(18, -11);
  ctx.lineTo(15, -2);
  ctx.lineTo(-2, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, 2);
  ctx.lineTo(18, 10);
  ctx.lineTo(15, 2);
  ctx.lineTo(-2, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Brass handles
  ctx.strokeStyle = '#c4832c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(-14, -8);
  ctx.moveTo(-2, 2);
  ctx.lineTo(-14, 10);
  ctx.stroke();
  ctx.fillStyle = '#e8b954';
  ctx.beginPath();
  ctx.arc(0, 1, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

export function drawCompostIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Rich compost mound
  ctx.fillStyle = '#5e3c20';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-15, 9);
  ctx.quadraticCurveTo(0, -13, 15, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Golden straw & green leaf sprout on top
  ctx.strokeStyle = '#d9ab43';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.lineTo(-2, -2);
  ctx.moveTo(4, 5);
  ctx.lineTo(9, 1);
  ctx.stroke();
  ctx.fillStyle = '#69b054';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(-3, -6, 6, 3.2, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(4, -6, 6, 3.2, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawGardenerWithTool(ctx, state) {
  const g = state.gardener;
  const bob = Math.sin(state.time * 3.4) * 1.6;
  const pouring = state.activeTool === 'water' && g.pourTimer > 0;

  ctx.save();
  ctx.translate(g.x, g.y + bob);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(43, 27, 20, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const dir = g.facing >= 0 ? 1 : -1;
  ctx.scale(dir, 1);

  // Garden boots
  ctx.fillStyle = '#472d1f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.ellipse(-6, 23, 6.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(7, 23, 6.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Olive garden trousers
  ctx.fillStyle = '#4c5c43';
  ctx.fillRect(-10, 8, 8, 14);
  ctx.fillRect(2, 8, 8, 14);
  ctx.strokeRect(-10, 8, 8, 14);
  ctx.strokeRect(2, 8, 8, 14);

  // Cream linen tunic + terracotta apron
  ctx.fillStyle = '#f2e6cf';
  ctx.beginPath();
  ctx.roundRect(-14, -15, 28, 25, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b95132';
  ctx.beginPath();
  ctx.roundRect(-11, -10, 22, 24, 5);
  ctx.fill();
  ctx.stroke();

  // Apron front pocket with seed packet peeking out
  ctx.fillStyle = '#963d23';
  ctx.fillRect(-7, 0, 14, 9);
  ctx.strokeRect(-7, 0, 14, 9);
  ctx.fillStyle = '#f6ecd2';
  ctx.fillRect(-4, -3, 6, 5);
  ctx.strokeRect(-4, -3, 6, 5);

  // Head & warm skin
  ctx.fillStyle = '#efc09b';
  ctx.beginPath();
  ctx.arc(0, -25, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Auburn braid & warm face
  ctx.fillStyle = '#7e3b24';
  ctx.beginPath();
  ctx.arc(-9, -22, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(4.5, -26, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(4, -22, 3.2, 0.1, Math.PI * 0.8);
  ctx.stroke();

  // Woven straw sunhat with signature teal canal ribbon
  ctx.fillStyle = '#e5be6c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -33, 21, 6.2, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d7ad57';
  ctx.beginPath();
  ctx.arc(0, -34, 11, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2e767d';
  ctx.fillRect(-10.5, -36.5, 21, 4);
  ctx.strokeRect(-10.5, -36.5, 21, 4);

  // Gloved arm holding the active tool prominently forward!
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(9, -8);
  ctx.lineTo(24, -1);
  ctx.stroke();
  ctx.strokeStyle = '#f2e6cf';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Dark garden glove gripping tool handle
  ctx.fillStyle = '#473428';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(25, -1, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Active tool held IN HAND!
  if (state.activeTool === 'water') {
    const tilt = pouring ? 0.38 : 0.14;
    drawWateringCan(ctx, 43, 0, 1.24, tilt, pouring, state.time);
  } else if (state.activeTool === 'harvest') {
    drawShearsIcon(ctx, 36, -3, 1.15);
  } else if (state.activeTool === 'compost') {
    drawCompostIcon(ctx, 36, -1, 1.0);
  } else {
    // Seed packet in hand
    ctx.save();
    ctx.translate(34, -2);
    ctx.rotate(0.28);
    ctx.fillStyle = '#faf0d7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.fillRect(-9, -12, 18, 22);
    ctx.strokeRect(-9, -12, 18, 22);
    ctx.fillStyle = '#4c8653';
    ctx.fillRect(-7, -10, 14, 6);
    ctx.fillStyle = '#d65336';
    ctx.beginPath();
    ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function drawParticles(ctx, state) {
  ctx.save();
  for (const p of state.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const f of state.floatingTexts) {
    const alpha = Math.max(0, Math.min(1, f.life / (f.maxLife * 0.45)));
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
    const w = ctx.measureText(f.text).width + 18;
    const h = 24;
    ctx.fillStyle = f.bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(f.x - w / 2, f.y - h / 2, w, h, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = f.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.text, f.x, f.y + 0.5);
  }
  ctx.restore();
}
