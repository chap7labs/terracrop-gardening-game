import { CANVAS_H, CANVAS_W, WELL_RECT } from './gardenLayout.js';
import { HUD_PARCHMENT_THEME } from './palette.js';

export function renderCourtyardScene(ctx, state, palette, time) {
  ctx.save();
  drawFlagstoneFloor(ctx, palette);
  drawSunlightOverlay(ctx, state, palette);
  if (state.season === 'spring' && state.phase !== 'dayend') {
    drawSpringGrassAndBlossoms(ctx, palette);
  }
  drawCornerPlanters(ctx, palette);
  drawRefillWell(ctx, state, palette);
  if (state.season === 'autumn' && state.phase !== 'dayend') {
    drawAutumnMapleLeaves(ctx, time);
  }
  if (state.phase === 'dayend') {
    drawDuskLanterns(ctx);
  }
  ctx.restore();
}

function drawFlagstoneFloor(ctx, palette) {
  ctx.fillStyle = palette.stoneMid;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const tileW = 80;
  const tileH = 56;
  for (let row = 0; row < Math.ceil(CANVAS_H / tileH); row++) {
    const offset = (row % 2) * 38;
    for (let col = -1; col < Math.ceil(CANVAS_W / tileW) + 1; col++) {
      const x = col * tileW + offset;
      const y = row * tileH;
      const shade = (row * 7 + col * 13) % 3;
      ctx.fillStyle = shade === 0 ? palette.stoneLight : shade === 1 ? palette.stoneMid : palette.stoneDark;
      roundRect(ctx, x + 2, y + 2, tileW - 4, tileH - 4, 6);
      ctx.fill();
      ctx.strokeStyle = palette.mortar;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
}

function drawSunlightOverlay(ctx, state, palette) {
  const grad = ctx.createRadialGradient(540, 180, 60, 640, 360, 820);
  grad.addColorStop(0, palette.sunGlow);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  if (state.weather === 'RAIN' && state.phase !== 'dayend') {
    ctx.strokeStyle = 'rgba(85, 155, 175, 0.25)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 48; i++) {
      const rx = ((i * 97 + 40) % (CANVAS_W - 40)) + 20;
      const ry = ((i * 61 + 90) % 500) + 80;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }
}

function drawCornerPlanters(ctx, palette) {
  const pots = [
    { x: 56, y: 112 },
    { x: 1224, y: 112 },
    { x: 56, y: 564 },
    { x: 1224, y: 564 },
  ];
  for (const pot of pots) {
    ctx.fillStyle = 'rgba(30, 36, 30, 0.14)';
    ctx.beginPath();
    ctx.ellipse(pot.x + 2, pot.y + 18, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.terracottaRim;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pot.x - 16, pot.y - 2);
    ctx.lineTo(pot.x + 16, pot.y - 2);
    ctx.lineTo(pot.x + 12, pot.y + 18);
    ctx.lineTo(pot.x - 12, pot.y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.foliageB;
    ctx.beginPath();
    ctx.arc(pot.x - 7, pot.y - 10, 11, 0, Math.PI * 2);
    ctx.arc(pot.x + 8, pot.y - 9, 10, 0, Math.PI * 2);
    ctx.arc(pot.x, pot.y - 17, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.foliageA;
    ctx.beginPath();
    ctx.arc(pot.x - 2, pot.y - 15, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRefillWell(ctx, state, palette) {
  const r = WELL_RECT;
  const cx = r.x + r.w * 0.5;
  const cy = r.y + r.h * 0.58;

  ctx.fillStyle = 'rgba(30, 36, 30, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx + 3, cy + 28, 42, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stone well base
  ctx.fillStyle = '#B8AEA0';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;
  roundRect(ctx, cx - 34, cy - 4, 68, 34, 10);
  ctx.fill();
  ctx.stroke();

  // Water pool
  ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 4, 30, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Well posts & cedar roof
  ctx.fillStyle = palette.cedarSide;
  ctx.fillRect(cx - 28, cy - 52, 7, 48);
  ctx.strokeRect(cx - 28, cy - 52, 7, 48);
  ctx.fillRect(cx + 21, cy - 52, 7, 48);
  ctx.strokeRect(cx + 21, cy - 52, 7, 48);

  ctx.fillStyle = palette.terracottaRim;
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy - 46);
  ctx.lineTo(cx, cy - 72);
  ctx.lineTo(cx + 42, cy - 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hanging badge
  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  roundRect(ctx, r.x + 6, r.y + r.h - 24, r.w - 12, 22, 6);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`WELL ${state.inventory.water}/${state.inventory.maxWater}`, cx, r.y + r.h - 9);
}

function drawSpringGrassAndBlossoms(ctx, palette) {
  const tufts = [
    [98, 178], [118, 492], [642, 134], [648, 524],
    [1192, 198], [1198, 460], [280, 336], [992, 336],
    [114, 232], [1184, 342],
  ];
  for (let i = 0; i < tufts.length; i++) {
    const [tx, ty] = tufts[i];
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.4;
    ctx.fillStyle = palette.grassTuft || '#5D9B56';
    for (const [dx, rot] of [[-5, -0.35], [0, 0], [5, 0.35]]) {
      ctx.beginPath();
      ctx.ellipse(tx + dx, ty, 3, 8, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (i % 2 === 0) {
      ctx.fillStyle = palette.blossom || '#FFFFFF';
      ctx.beginPath();
      ctx.arc(tx + 7, ty - 5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
      ctx.beginPath();
      ctx.arc(tx + 7, ty - 5, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawAutumnMapleLeaves(ctx, time) {
  const leaves = [
    { x: 94, y: 150, c: '#B83322', r: 0.4, s: 1.25 },
    { x: 118, y: 224, c: '#E68A1E', r: -0.4, s: 1.15 },
    { x: 632, y: 158, c: '#C43820', r: 0.5, s: 1.3 },
    { x: 654, y: 274, c: '#EB9B28', r: -0.5, s: 1.2 },
    { x: 642, y: 418, c: '#B83322', r: 0.7, s: 1.3 },
    { x: 1190, y: 185, c: '#E68A1E', r: 0.2, s: 1.25 },
    { x: 1196, y: 315, c: '#C43820', r: -0.3, s: 1.2 },
    { x: 1178, y: 472, c: '#EB9B28', r: 0.5, s: 1.3 },
    { x: 92, y: 465, c: '#C43820', r: -0.6, s: 1.25 },
    { x: 116, y: 540, c: '#E68A1E', r: 0.4, s: 1.15 },
    { x: 245, y: 336, c: '#B83322', r: -0.2, s: 1.25 },
    { x: 430, y: 332, c: '#EB9B28', r: 0.8, s: 1.2 },
    { x: 560, y: 338, c: '#C43820', r: 0.9, s: 1.25 },
    { x: 830, y: 336, c: '#E68A1E', r: -0.7, s: 1.2 },
    { x: 1015, y: 334, c: '#B83322', r: 0.3, s: 1.25 },
    { x: 650, y: 540, c: '#EB9B28', r: -0.4, s: 1.2 },
  ];
  for (let i = 0; i < leaves.length; i++) {
    const lf = leaves[i];
    const dx = Math.sin(time * 0.9 + i) * 5;
    const dy = Math.cos(time * 0.7 + i) * 3;
    ctx.save();
    ctx.translate(lf.x + dx, lf.y + dy);
    ctx.rotate(lf.r + Math.sin(time + i) * 0.1);
    ctx.scale(lf.s, lf.s);
    ctx.fillStyle = lf.c;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(6, -2);
    ctx.lineTo(10, 2);
    ctx.lineTo(3, 5);
    ctx.lineTo(0, 9);
    ctx.lineTo(-3, 5);
    ctx.lineTo(-10, 2);
    ctx.lineTo(-6, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawDuskLanterns(ctx) {
  const points = [
    { x: 108, y: 140 },
    { x: 108, y: 500 },
  ];
  for (const pt of points) {
    const glow = ctx.createRadialGradient(pt.x, pt.y, 4, pt.x, pt.y, 130);
    glow.addColorStop(0, 'rgba(255, 205, 92, 0.42)');
    glow.addColorStop(1, 'rgba(255, 205, 92, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 130, 0, Math.PI * 2);
    ctx.fill();

    // Wrought-iron post + lantern cap
    ctx.fillStyle = '#3E3A35';
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.8;
    ctx.fillRect(pt.x - 3, pt.y + 10, 6, 18);
    ctx.strokeRect(pt.x - 3, pt.y + 10, 6, 18);

    ctx.fillStyle = '#F7C948';
    roundRect(ctx, pt.x - 9, pt.y - 10, 18, 22, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3E3A35';
    ctx.beginPath();
    ctx.moveTo(pt.x - 13, pt.y - 10);
    ctx.lineTo(pt.x, pt.y - 20);
    ctx.lineTo(pt.x + 13, pt.y - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
