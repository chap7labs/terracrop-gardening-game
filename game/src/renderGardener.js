import { HUD_PARCHMENT_THEME } from './palette.js';
import { disc, oval, roundBox } from './renderPrimitives.js';

export function renderGardenerAndCallouts(ctx, state, time) {
  drawGardener(ctx, state, time);
  drawGardenerSpeech(ctx, state);
  drawComicCallouts(ctx, state);
}

function drawGardener(ctx, state, time) {
  const g = state.gardener;
  const ink = HUD_PARCHMENT_THEME.ink;
  const bob = Math.sin(time * 3.5) * 1.5 - g.actionBob * 8;
  const pose = g.pose || (state.activeTool === 'water' ? 'pouring' : 'idle');
  const isRainSlicker = state.season === 'summer' || state.weather === 'RAIN';
  const isAutumnVest = state.season === 'autumn';
  const isWinterScarf = state.season === 'winter';

  ctx.save();
  ctx.translate(g.x, g.y + bob);
  oval(ctx, 0, 34 - bob, 22, 8, 'rgba(30, 36, 30, 0.24)');

  ctx.scale(g.facing, 1);

  const bootFill = isRainSlicker ? '#EAB308' : '#5E3D26';
  roundBox(ctx, -12, 22, 10, 12, 3, bootFill, ink, 2.2);
  roundBox(ctx, 2, 22, 10, 12, 3, bootFill, ink, 2.2);

  roundBox(ctx, -14, -4, 28, 28, 7, isRainSlicker ? '#1B7A6E' : isAutumnVest ? '#8C4A27' : '#F7EED8', ink, 2.2);
  roundBox(ctx, -11, 2, 22, 21, 5, isRainSlicker ? '#EAB308' : isAutumnVest ? '#D97724' : HUD_PARCHMENT_THEME.terracotta, ink, 2.2);

  if (isWinterScarf) {
    roundBox(ctx, -13, -5, 26, 8, 4, '#C92A4F', ink, 2.2);
    ctx.fillStyle = '#F5B800';
    ctx.fillRect(-10, -3, 5, 13);
    ctx.strokeRect(-10, -3, 5, 13);
  }

  disc(ctx, 0, -14, 13, '#F4C9A1', ink, 2.2);
  drawGardenerFace(ctx, pose);

  if (isRainSlicker) {
    ctx.fillStyle = '#EAB308';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-1, -17, 15, Math.PI * 0.85, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    oval(ctx, 0, -22, 23, 7, '#E6BD5A', ink, 2.2);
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
    disc(ctx, -18, -32, 9, '#D9482B', ink, 2.2);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', -18, -28);
  }

  roundBox(ctx, 8, -1, 16, 8, 4, '#F4C9A1', ink, 2.2);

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
  } else if (pose === 'pouring' || pose === 'lantern') {
    ctx.arc(6, -11, 4.4, 0.1, Math.PI - 0.1);
  } else {
    ctx.arc(6, -11, 4, 0.15, Math.PI - 0.15);
  }
  ctx.stroke();

  if (pose === 'pouring' || pose === 'lantern') {
    ctx.fillStyle = 'rgba(232, 118, 92, 0.55)';
    ctx.beginPath();
    ctx.arc(2.5, -11.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHeldBrassLantern(ctx) {
  ctx.save();
  ctx.translate(28, 6);
  const ink = HUD_PARCHMENT_THEME.ink;
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
  glow.addColorStop(0, 'rgba(255, 210, 96, 0.68)');
  glow.addColorStop(1, 'rgba(255, 210, 96, 0)');
  disc(ctx, 0, 0, 56, glow);

  roundBox(ctx, -8, -10, 16, 20, 4, '#F7C948', ink, 2);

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
  const ink = HUD_PARCHMENT_THEME.ink;
  ctx.translate(30, 7);
  ctx.scale(1.18, 1.18);
  ctx.rotate(isPouring ? 0.34 : 0.08);

  ctx.beginPath();
  ctx.arc(-6, -6, 13, Math.PI * 0.75, Math.PI * 1.95);
  ctx.strokeStyle = '#D99B16';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.strokeStyle = ink;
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

  roundBox(ctx, -14, -10, 29, 25, 6, '#D47333', ink, 2);

  ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
  ctx.fillRect(-13, -1, 27, 8);
  ctx.strokeRect(-13, -1, 27, 8);

  ctx.fillStyle = 'rgba(255, 245, 220, 0.55)';
  ctx.fillRect(-10, -8, 6, 20);

  if (isPouring) {
    const phase = (time * 5) % 1;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(43, -9);
    ctx.quadraticCurveTo(60, -2, 72, 23);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)';
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.strokeStyle = '#E6FBFF';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < 8; i++) {
      const t = (i / 8 + phase * 0.35) % 1;
      const dx = 43 + t * 29;
      const dy = -8 + t * t * 31 + (i % 3 - 1) * 3.5;
      disc(ctx, dx, dy, 3.8 - t * 0.9, i % 2 === 0 ? '#38BDF8' : '#FFFFFF', '#1B3B48', 1.2);
    }
    for (const [sx, sy] of [[64, 15], [70, 12], [77, 16]]) {
      disc(ctx, sx, sy, 2.1, '#FFFFFF', '#1B3B48', 1.0);
    }
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(70, 23, 15, 6, -0.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(70, 23, 10, 4, -0.15, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeldHarvestBasket(ctx) {
  ctx.save();
  const ink = HUD_PARCHMENT_THEME.ink;
  ctx.translate(26, -6);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(0, -6, 12, Math.PI, 0);
  ctx.stroke();

  disc(ctx, -5, -4, 7, '#E68E1E', ink, 2);
  disc(ctx, 5, -5, 6.5, '#8546C7', ink, 2);
  disc(ctx, 0, -2, 6, '#C92A4F', ink, 2);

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
  const ink = HUD_PARCHMENT_THEME.ink;
  ctx.translate(26, 4);
  ctx.rotate(isScattering ? 0.28 : 0.05);

  roundBox(ctx, -9, -12, 20, 25, 4, '#FDF4DC', ink, 2);
  disc(ctx, 1, 0, 5.5, HUD_PARCHMENT_THEME.leaf, ink, 2);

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
  roundBox(ctx, 0, -8, 20, 16, 5, '#6E4528', HUD_PARCHMENT_THEME.ink, 2);
  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 10, 4);
  ctx.restore();
}

function drawGardenerSpeech(ctx, state) {
  const text = state.gardener?.speech;
  if (!text) return;
  const g = state.gardener;
  ctx.save();
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 12;
  const h = 16;
  const bx = Math.max(16, Math.min(1264 - w, g.x - w * 0.72));
  const by = Math.max(66, g.y - 62);

  roundBox(ctx, bx, by, w, h, 6, HUD_PARCHMENT_THEME.bg, HUD_PARCHMENT_THEME.woodInk, 1.5);

  const tx = Math.max(bx + 8, Math.min(bx + w - 8, g.x - 4));
  ctx.beginPath();
  ctx.moveTo(tx - 3.5, by + h - 1);
  ctx.lineTo(tx, by + h + 4.5);
  ctx.lineTo(tx + 3.5, by + h - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.textAlign = 'center';
  ctx.fillText(text, bx + w * 0.5, by + 11);
  ctx.restore();
}

function drawComicCallouts(ctx, state) {
  for (const c of state.callouts) {
    const isHoney = c.tone === 'honey';
    ctx.save();
    ctx.font = `bold ${isHoney ? 11 : 12}px "Trebuchet MS", sans-serif`;
    const textW = ctx.measureText(c.text).width;
    const w = textW + (isHoney ? 14 : 15);
    const h = isHoney ? 19 : 21;
    const bx = Math.max(18, Math.min(1262 - w, c.x - w * 0.5));
    const by = Math.max(66, Math.min(620, c.y - h));

    roundBox(ctx, bx + 1.5, by + 2.5, w, h, 7, 'rgba(30, 36, 30, 0.14)');
    roundBox(
      ctx,
      bx,
      by,
      w,
      h,
      7,
      isHoney ? 'rgba(255, 240, 170, 0.92)' : 'rgba(253, 248, 236, 0.95)',
      isHoney ? '#B47306' : HUD_PARCHMENT_THEME.woodInk,
      isHoney ? 1.6 : 1.8
    );

    if (!isHoney) {
      const tipX = Math.max(bx + 10, Math.min(bx + w - 10, c.x));
      ctx.beginPath();
      ctx.moveTo(tipX - 4, by + h - 1);
      ctx.lineTo(tipX, by + h + 5.5);
      ctx.lineTo(tipX + 4, by + h - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle =
      c.tone === 'teal'
        ? '#1A6872'
        : c.tone === 'gold'
          ? '#9E6100'
          : isHoney
            ? '#6B3F00'
            : c.tone === 'terracotta'
              ? '#B5381D'
              : HUD_PARCHMENT_THEME.woodInk;
    ctx.textAlign = 'center';
    ctx.fillText(c.text, bx + w * 0.5, by + (isHoney ? 13.5 : 14.5));
    ctx.restore();
  }
}
