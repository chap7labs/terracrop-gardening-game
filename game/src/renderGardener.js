import { HUD_PARCHMENT_THEME } from './palette.js';

export function renderGardenerAndCallouts(ctx, state, time) {
  drawGardener(ctx, state, time);
  drawComicCallouts(ctx, state);
}

function drawGardener(ctx, state, time) {
  const g = state.gardener;
  const bob = Math.sin(time * 3.5) * 1.5 - g.actionBob * 8;
  const pose = g.pose || (state.activeTool === 'water' ? 'pouring' : 'idle');
  const isRainSlicker = state.season === 'summer' || state.weather === 'RAIN';
  const isAutumnVest = state.season === 'autumn';
  const isWinterScarf = state.season === 'winter';

  ctx.save();
  ctx.translate(g.x, g.y + bob);

  // Ground shadow
  ctx.fillStyle = 'rgba(30, 36, 30, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 34 - bob, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(g.facing, 1);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;

  // Boots
  ctx.fillStyle = isRainSlicker ? '#EAB308' : '#5E3D26';
  ctx.beginPath();
  ctx.roundRect(-12, 22, 10, 12, 3);
  ctx.roundRect(2, 22, 10, 12, 3);
  ctx.fill();
  ctx.stroke();

  // Tunic / Rain Slicker / Harvest Vest
  ctx.fillStyle = isRainSlicker ? '#1B7A6E' : isAutumnVest ? '#8C4A27' : '#F7EED8';
  ctx.beginPath();
  ctx.roundRect(-14, -4, 28, 28, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isRainSlicker ? '#EAB308' : isAutumnVest ? '#D97724' : HUD_PARCHMENT_THEME.terracotta;
  ctx.beginPath();
  ctx.roundRect(-11, 2, 22, 21, 5);
  ctx.fill();
  ctx.stroke();

  if (isWinterScarf) {
    ctx.fillStyle = '#C92A4F';
    ctx.beginPath();
    ctx.roundRect(-13, -5, 26, 8, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F5B800';
    ctx.fillRect(-10, -3, 5, 13);
    ctx.strokeRect(-10, -3, 5, 13);
  }

  // Head & face
  ctx.fillStyle = '#F4C9A1';
  ctx.beginPath();
  ctx.arc(0, -14, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawGardenerFace(ctx, pose);

  // Hat / Rain Hood
  if (isRainSlicker) {
    ctx.fillStyle = '#EAB308';
    ctx.beginPath();
    ctx.arc(-1, -17, 15, Math.PI * 0.85, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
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

    ctx.fillStyle = isAutumnVest ? '#C4491D' : HUD_PARCHMENT_THEME.leaf;
    ctx.fillRect(-12, -25, 24, 4);
    ctx.strokeRect(-12, -25, 24, 4);
  }

  if (pose === 'alert') {
    ctx.fillStyle = '#D9482B';
    ctx.beginPath();
    ctx.arc(-18, -32, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', -18, -28);
  }

  // Extended arm & held prop
  ctx.fillStyle = '#F4C9A1';
  ctx.beginPath();
  ctx.roundRect(8, -1, 16, 8, 4);
  ctx.fill();
  ctx.stroke();

  if (isWinterScarf && pose === 'lantern') {
    drawHeldBrassLantern(ctx);
  } else if (pose === 'harvesting') {
    drawHeldHarvestBasket(ctx);
  } else if (pose === 'planting' || state.activeTool === 'seed') {
    drawHeldSeedPacket(ctx, g.pourTimer > 0, time);
  } else if (state.activeTool === 'compost') {
    drawHeldCompostScoop(ctx);
  } else {
    drawHeldWateringCan(ctx, g.pourTimer > 0, time);
  }

  ctx.restore();
}

function drawGardenerFace(ctx, pose) {
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.beginPath();
  ctx.arc(4, -15, 1.8, 0, Math.PI * 2);
  ctx.arc(9, -15, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (pose === 'alert') {
    ctx.moveTo(2, -19);
    ctx.lineTo(10, -17);
    ctx.arc(6, -7, 3, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.arc(6, -11, 4, 0.15, Math.PI - 0.15);
  }
  ctx.stroke();
}

function drawHeldBrassLantern(ctx) {
  ctx.save();
  ctx.translate(28, 6);
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
  glow.addColorStop(0, 'rgba(255, 210, 96, 0.68)');
  glow.addColorStop(1, 'rgba(255, 210, 96, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#F7C948';
  ctx.beginPath();
  ctx.roundRect(-8, -10, 16, 20, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4B3A2C';
  ctx.beginPath();
  ctx.moveTo(-11, -10);
  ctx.lineTo(0, -18);
  ctx.lineTo(11, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawHeldWateringCan(ctx, isPouring, time) {
  ctx.save();
  ctx.translate(30, 7);
  ctx.scale(1.18, 1.18);
  ctx.rotate(isPouring ? 0.34 : 0.08);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;

  ctx.beginPath();
  ctx.arc(-6, -6, 13, Math.PI * 0.75, Math.PI * 1.95);
  ctx.strokeStyle = '#D99B16';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.stroke();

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

  ctx.fillStyle = '#D47333';
  ctx.beginPath();
  ctx.roundRect(-14, -10, 29, 25, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
  ctx.fillRect(-13, -1, 27, 8);
  ctx.strokeRect(-13, -1, 27, 8);

  ctx.fillStyle = 'rgba(255, 245, 220, 0.55)';
  ctx.fillRect(-10, -8, 6, 20);

  if (isPouring) {
    const phase = (time * 5) % 1;
    for (let i = 0; i < 12; i++) {
      const t = (i / 12 + phase * 0.35) % 1;
      const dx = 42 + t * 28;
      const dy = -8 + t * t * 30 + (i % 3 - 1) * 4;
      ctx.fillStyle = i % 2 === 0 ? HUD_PARCHMENT_THEME.tealLight : '#FFFFFF';
      ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.4 - t * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = HUD_PARCHMENT_THEME.tealLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(68, 22, 13, 5, -0.15, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeldHarvestBasket(ctx) {
  ctx.save();
  ctx.translate(26, -6);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(0, -6, 12, Math.PI, 0);
  ctx.stroke();

  ctx.fillStyle = '#E68E1E';
  ctx.beginPath();
  ctx.arc(-5, -4, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8546C7';
  ctx.beginPath();
  ctx.arc(5, -5, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#C92A4F';
  ctx.beginPath();
  ctx.arc(0, -2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C88D4C';
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.lineTo(14, -2);
  ctx.lineTo(10, 14);
  ctx.lineTo(-10, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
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
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    const textW = ctx.measureText(c.text).width;
    const w = textW + 20;
    const h = 26;
    const bx = Math.max(18, Math.min(1262 - w, c.x - w * 0.5));
    const by = Math.max(66, Math.min(620, c.y - h));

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

    const tipX = Math.max(bx + 12, Math.min(bx + w - 12, c.x));
    ctx.beginPath();
    ctx.moveTo(tipX - 5, by + h - 1);
    ctx.lineTo(tipX, by + h + 7);
    ctx.lineTo(tipX + 5, by + h - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle =
      c.tone === 'teal'
        ? '#1A6872'
        : c.tone === 'gold'
          ? '#9E6100'
          : c.tone === 'terracotta'
            ? '#B5381D'
            : HUD_PARCHMENT_THEME.ink;
    ctx.textAlign = 'center';
    ctx.fillText(c.text, bx + w * 0.5, by + 17.5);
    ctx.restore();
  }
}
