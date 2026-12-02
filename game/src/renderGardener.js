import { HUD_PARCHMENT_THEME } from './palette.js';

export function renderGardenerAndCallouts(ctx, state, time) {
  drawGardener(ctx, state, time);
  drawComicCallouts(ctx, state);
}

function drawGardener(ctx, state, time) {
  const g = state.gardener;
  const bob = Math.sin(time * 3.5) * 1.6 - g.actionBob * 8;
  const isPouring = state.activeTool === 'water' && g.pourTimer > 0;

  ctx.save();
  ctx.translate(g.x, g.y + bob);

  // Soft shadow on flagstone/walkway
  ctx.fillStyle = 'rgba(30, 36, 30, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 34 - bob, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(g.facing, 1);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;

  // Boots
  ctx.fillStyle = '#5E3D26';
  ctx.beginPath();
  ctx.roundRect(-12, 22, 10, 12, 3);
  ctx.roundRect(2, 22, 10, 12, 3);
  ctx.fill();
  ctx.stroke();

  // Cream tunic + terracotta apron
  ctx.fillStyle = '#F7EED8';
  ctx.beginPath();
  ctx.roundRect(-14, -4, 28, 28, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.terracotta;
  ctx.beginPath();
  ctx.roundRect(-11, 2, 22, 21, 5);
  ctx.fill();
  ctx.stroke();

  // Head & friendly face
  ctx.fillStyle = '#F4C9A1';
  ctx.beginPath();
  ctx.arc(0, -14, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.beginPath();
  ctx.arc(4, -14, 1.8, 0, Math.PI * 2);
  ctx.arc(9, -14, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Wide woven straw sunhat + green ribbon
  ctx.fillStyle = '#E6BD5A';
  ctx.beginPath();
  ctx.ellipse(0, -22, 23, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -24, 12, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.leaf;
  ctx.fillRect(-12, -25, 24, 4);
  ctx.strokeRect(-12, -25, 24, 4);

  // Extended arm holding tool (Watering Can ALWAYS prominent when selected)
  ctx.fillStyle = '#F4C9A1';
  ctx.beginPath();
  ctx.roundRect(8, -1, 16, 8, 4);
  ctx.fill();
  ctx.stroke();

  if (state.activeTool === 'water') {
    drawHeldWateringCan(ctx, isPouring, time);
  } else if (state.activeTool === 'seed') {
    drawHeldSeedPacket(ctx, g.pourTimer > 0, time);
  } else if (state.activeTool === 'compost') {
    drawHeldCompostScoop(ctx);
  } else {
    drawHeldTrowel(ctx);
  }

  ctx.restore();
}

function drawHeldWateringCan(ctx, isPouring, time) {
  ctx.save();
  ctx.translate(30, 7);
  ctx.scale(1.18, 1.18);
  ctx.rotate(isPouring ? 0.34 : 0.08);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;

  // Curved brass handle
  ctx.beginPath();
  ctx.arc(-6, -6, 13, Math.PI * 0.75, Math.PI * 1.95);
  ctx.strokeStyle = '#D99B16';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Long angled copper spout + perforated rose
  ctx.fillStyle = '#D97B38';
  ctx.beginPath();
  ctx.moveTo(12, 2);
  ctx.lineTo(38, -13);
  ctx.lineTo(41, -7);
  ctx.lineTo(14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F2C14E';
  ctx.beginPath();
  ctx.ellipse(41, -10, 5.5, 8.5, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gleaming copper body + teal band
  ctx.fillStyle = '#D47333';
  ctx.beginPath();
  ctx.roundRect(-14, -10, 29, 25, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
  ctx.fillRect(-13, -1, 27, 8);
  ctx.strokeRect(-13, -1, 27, 8);

  // Specular gleam
  ctx.fillStyle = 'rgba(255, 245, 220, 0.55)';
  ctx.fillRect(-10, -8, 6, 20);

  // Sparkling pouring water droplets stream + landing splash ring
  if (isPouring) {
    const phase = (time * 5) % 1;
    for (let i = 0; i < 10; i++) {
      const t = (i / 10 + phase * 0.35) % 1;
      const dx = 44 + t * 34;
      const dy = -8 + t * t * 36 + (i % 3 - 1) * 5;
      ctx.fillStyle = i % 2 === 0 ? HUD_PARCHMENT_THEME.tealLight : '#FFFFFF';
      ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.4 - t * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = HUD_PARCHMENT_THEME.tealLight;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(76, 30, 12, 5, -0.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeldSeedPacket(ctx, isScattering, time) {
  ctx.save();
  ctx.translate(26, 4);
  ctx.rotate(isScattering ? 0.28 : 0.05);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;

  ctx.fillStyle = '#FDF4DC';
  ctx.beginPath();
  ctx.roundRect(-9, -12, 20, 25, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.leaf;
  ctx.beginPath();
  ctx.arc(1, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (isScattering) {
    const phase = (time * 4) % 1;
    for (let i = 0; i < 7; i++) {
      const t = (i / 7 + phase * 0.35) % 1;
      const sx = 14 + t * 38;
      const sy = -2 + t * t * 32 + (i % 3 - 1) * 4;
      ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3, 2, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawHeldTrowel(ctx) {
  ctx.save();
  ctx.translate(22, 4);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#9E6135';
  ctx.fillRect(-2, -3, 12, 6);
  ctx.strokeRect(-2, -3, 12, 6);
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(10, -5);
  ctx.lineTo(24, 0);
  ctx.lineTo(10, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawHeldCompostScoop(ctx) {
  ctx.save();
  ctx.translate(22, 4);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#6E4528';
  ctx.beginPath();
  ctx.roundRect(0, -8, 20, 16, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 10, 4);
  ctx.restore();
}

function drawComicCallouts(ctx, state) {
  for (const c of state.callouts) {
    ctx.save();
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    const textW = ctx.measureText(c.text).width;
    const w = textW + 24;
    const h = 30;
    const bx = Math.max(20, Math.min(1260 - w, c.x - w * 0.5));
    const by = Math.max(74, Math.min(580, c.y - h));

    ctx.fillStyle = 'rgba(30, 36, 30, 0.16)';
    ctx.beginPath();
    ctx.roundRect(bx + 2, by + 3, w, h, 8);
    ctx.fill();

    ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, h, 8);
    ctx.fill();
    ctx.stroke();

    // Pointer tail
    const tipX = Math.max(bx + 12, Math.min(bx + w - 12, c.x));
    ctx.beginPath();
    ctx.moveTo(tipX - 6, by + h - 1);
    ctx.lineTo(tipX, by + h + 8);
    ctx.lineTo(tipX + 6, by + h - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const textColor =
      c.tone === 'teal'
        ? '#1A6872'
        : c.tone === 'gold'
          ? '#9E6100'
          : c.tone === 'terracotta'
            ? '#9A3F25'
            : HUD_PARCHMENT_THEME.ink;
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.fillText(c.text, bx + w * 0.5, by + 20);
    ctx.restore();
  }
}
