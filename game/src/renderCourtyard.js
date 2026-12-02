import {
  CANVAS_H,
  CANVAS_W,
  COMPOST_CRATE_RECT,
  RAIN_BARREL_RECT,
  WELL_RECT,
} from './gardenLayout.js';
import { HUD_PARCHMENT_THEME } from './palette.js';

export function renderCourtyardScene(ctx, state, palette, time) {
  ctx.save();
  drawFlagstoneFloor(ctx, palette);
  drawSteppingPaths(ctx, palette);
  drawSunlightOverlay(ctx, state, palette);
  if (state.season === 'spring') {
    drawSpringSunbeamsAndWildflowers(ctx, palette);
  }
  drawCornerPlanters(ctx, state, palette);
  drawRefillWell(ctx, state, palette);
  drawRainBarrel(ctx, state, palette);
  drawCompostCrate(ctx, state, palette);
  if (state.season === 'summer' || state.weather === 'RAIN') {
    drawRainStreaksAndRipples(ctx, time);
  }
  if (state.season === 'autumn') {
    drawAutumnMapleLeaves(ctx, time);
    drawCourtyardLanterns(ctx, true);
  }
  if (state.season === 'winter') {
    drawWinterSnowfall(ctx, time);
    drawCourtyardLanterns(ctx, true);
  }
  ctx.restore();
}

function drawFlagstoneFloor(ctx, palette) {
  ctx.fillStyle = palette.stoneMid;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const tileW = 78;
  const tileH = 54;
  for (let row = 0; row < Math.ceil(CANVAS_H / tileH); row++) {
    const offset = (row % 2) * 38;
    for (let col = -1; col < Math.ceil(CANVAS_W / tileW) + 1; col++) {
      const x = col * tileW + offset;
      const y = row * tileH;
      const shade = (row * 7 + col * 13) % 3;
      ctx.fillStyle = shade === 0 ? palette.stoneLight : shade === 1 ? palette.stoneMid : palette.stoneDark;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, tileW - 4, tileH - 4, 6);
      ctx.fill();
      ctx.strokeStyle = palette.mortar;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
}

function drawSteppingPaths(ctx, palette) {
  ctx.fillStyle =
    palette.season === 'autumn'
      ? '#B96438'
      : palette.season === 'summer'
        ? '#456D65'
        : palette.season === 'winter'
          ? '#6E79A4'
          : '#D5C3A5';
  ctx.strokeStyle = palette.mortar;
  ctx.lineWidth = 1.4;
  for (let y = 96; y <= 556; y += 44) {
    ctx.beginPath();
    ctx.roundRect(682, y, 36, 26, 7);
    ctx.fill();
    ctx.stroke();
  }
  for (let x = 256; x <= 1106; x += 52) {
    ctx.beginPath();
    ctx.roundRect(x, 324, 34, 22, 6);
    ctx.fill();
    ctx.stroke();
  }
}

function drawSunlightOverlay(ctx, state, palette) {
  const grad = ctx.createRadialGradient(640, 220, 60, 640, 360, 820);
  grad.addColorStop(0, palette.sunGlow);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function drawSpringSunbeamsAndWildflowers(ctx, palette) {
  // Warm diagonal sunlit beams
  ctx.save();
  ctx.fillStyle = 'rgba(255, 246, 185, 0.22)';
  for (const bx of [280, 620, 920]) {
    ctx.beginPath();
    ctx.moveTo(bx, 70);
    ctx.lineTo(bx + 120, 70);
    ctx.lineTo(bx - 40, 610);
    ctx.lineTo(bx - 160, 610);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const tufts = [
    [668, 184], [728, 492], [380, 336], [964, 336],
    [1190, 250], [1190, 400], [670, 420], [726, 240],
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
      ctx.fillStyle = i % 4 === 0 ? '#FFFFFF' : '#FDE047';
      ctx.beginPath();
      ctx.arc(tx + 7, ty - 5, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawRainStreaksAndRipples(ctx, time) {
  // Concentric rain puddles/ripples on stone paths
  ctx.strokeStyle = 'rgba(218, 248, 252, 0.65)';
  ctx.lineWidth = 1.5;
  for (const [rx, ry] of [[700, 224], [700, 444], [472, 336], [912, 336], [1220, 258]]) {
    const r = 8 + ((time * 14) % 8);
    ctx.beginPath();
    ctx.ellipse(rx, ry, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(rx, ry, r * 0.55, r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Diagonal shimmering silver rain streaks
  ctx.strokeStyle = 'rgba(224, 248, 255, 0.52)';
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 64; i++) {
    const rx = ((i * 73 + 224) % 1020) + 220;
    const ry = ((i * 53 + Math.floor(time * 90)) % 520) + 74;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 9, ry + 22);
    ctx.stroke();
  }
}

function drawCornerPlanters(ctx, state, palette) {
  const pots = [
    { x: 1222, y: 94 },
    { x: 1222, y: 564 },
    { x: 244, y: 598 },
    { x: 1148, y: 598 },
  ];
  for (const pot of pots) {
    ctx.fillStyle = palette.terracottaRim;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pot.x - 13, pot.y - 2);
    ctx.lineTo(pot.x + 13, pot.y - 2);
    ctx.lineTo(pot.x + 10, pot.y + 13);
    ctx.lineTo(pot.x - 10, pot.y + 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.foliageB;
    ctx.beginPath();
    ctx.arc(pot.x - 6, pot.y - 8, 9, 0, Math.PI * 2);
    ctx.arc(pot.x + 6, pot.y - 8, 9, 0, Math.PI * 2);
    ctx.arc(pot.x, pot.y - 14, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (state.season === 'winter') {
      ctx.fillStyle = '#E8F2FF';
      ctx.beginPath();
      ctx.ellipse(pot.x, pot.y - 16, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawRefillWell(ctx, state, palette) {
  const r = WELL_RECT;
  const cx = r.x + r.w * 0.5;
  const cy = r.y + 62;

  ctx.fillStyle = 'rgba(30, 36, 30, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy + 26, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = state.season === 'winter' ? '#95A2C4' : '#B8AEA0';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 28, cy - 4, 56, 28, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 4, 24, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.cedarSide;
  ctx.fillRect(cx - 22, cy - 44, 6, 40);
  ctx.strokeRect(cx - 22, cy - 44, 6, 40);
  ctx.fillRect(cx + 16, cy - 44, 6, 40);
  ctx.strokeRect(cx + 16, cy - 44, 6, 40);

  ctx.fillStyle = state.season === 'winter' ? '#DCE8FA' : palette.terracottaRim;
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy - 39);
  ctx.lineTo(cx, cy - 60);
  ctx.lineTo(cx + 34, cy - 39);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawPropLabel(ctx, cx, r.y + r.h - 14, `WELL ${state.inventory.water}/${state.inventory.maxWater}`);
}

function drawRainBarrel(ctx, state, palette) {
  const r = RAIN_BARREL_RECT;
  const cx = r.x + r.w * 0.5;
  const cy = r.y + 48;

  ctx.fillStyle = 'rgba(30, 36, 30, 0.15)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy + 32, 28, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.cedarTop;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 24, cy - 26, 48, 56, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#52525B';
  ctx.fillRect(cx - 24, cy - 12, 48, 5);
  ctx.fillRect(cx - 24, cy + 12, 48, 5);

  const pct = state.inventory.rainBarrel / state.inventory.maxRainBarrel;
  ctx.fillStyle = '#E4DFD1';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 24, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (pct > 0) {
    ctx.fillStyle = HUD_PARCHMENT_THEME.tealLight;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 24, 17 * Math.max(0.4, pct), 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPropLabel(ctx, cx, r.y + r.h - 14, `RAIN ${state.inventory.rainBarrel}/${state.inventory.maxRainBarrel}`);
}

function drawCompostCrate(ctx, state, palette) {
  const r = COMPOST_CRATE_RECT;
  const cx = r.x + r.w * 0.5;
  const cy = r.y + 42;

  ctx.fillStyle = palette.cedarSide;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 26, cy - 20, 52, 44, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#59371E';
  ctx.beginPath();
  ctx.roundRect(cx - 20, cy - 16, 40, 14, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★★★', cx, cy + 14);

  drawPropLabel(ctx, cx, r.y + r.h - 14, `RICH x${state.inventory.compost}`);
}

function drawPropLabel(ctx, cx, y, text) {
  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - 38, y - 9, 76, 20, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, y + 4.5);
}

function drawAutumnMapleLeaves(ctx, time) {
  const leaves = [
    { x: 668, y: 158, c: '#C43820', r: 0.5, s: 1.25 },
    { x: 724, y: 266, c: '#EB9B28', r: -0.5, s: 1.2 },
    { x: 672, y: 422, c: '#B83322', r: 0.7, s: 1.3 },
    { x: 1188, y: 162, c: '#E68A1E', r: 0.2, s: 1.25 },
    { x: 1196, y: 392, c: '#C43820', r: -0.3, s: 1.2 },
    { x: 1182, y: 528, c: '#EB9B28', r: 0.5, s: 1.3 },
    { x: 295, y: 336, c: '#B83322', r: -0.2, s: 1.25 },
    { x: 468, y: 332, c: '#EB9B28', r: 0.8, s: 1.2 },
    { x: 598, y: 338, c: '#C43820', r: 0.9, s: 1.25 },
    { x: 842, y: 336, c: '#E68A1E', r: -0.7, s: 1.2 },
    { x: 1025, y: 334, c: '#B83322', r: 0.3, s: 1.25 },
    { x: 722, y: 540, c: '#EB9B28', r: -0.4, s: 1.2 },
  ];
  for (let i = 0; i < leaves.length; i++) {
    const lf = leaves[i];
    const dx = Math.sin(time * 0.9 + i) * 4;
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

function drawWinterSnowfall(ctx, time) {
  for (let i = 0; i < 42; i++) {
    const sx = ((i * 97 + 230) % 1010) + 225;
    const sy = ((i * 67 + Math.floor(time * 18)) % 520) + 74;
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : '#DCEBFF';
    ctx.beginPath();
    ctx.arc(sx, sy, i % 4 === 0 ? 3.5 : 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCourtyardLanterns(ctx, includeRightSide = false) {
  const points = [
    { x: 234, y: 334 },
    { x: 668, y: 334 },
  ];
  if (includeRightSide) {
    points.push({ x: 1166, y: 334 });
  }
  for (const pt of points) {
    const glow = ctx.createRadialGradient(pt.x, pt.y, 4, pt.x, pt.y, 130);
    glow.addColorStop(0, 'rgba(255, 205, 92, 0.45)');
    glow.addColorStop(1, 'rgba(255, 205, 92, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3E3A35';
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.8;
    ctx.fillRect(pt.x - 3, pt.y + 10, 6, 16);
    ctx.strokeRect(pt.x - 3, pt.y + 10, 6, 16);

    ctx.fillStyle = '#F7C948';
    ctx.beginPath();
    ctx.roundRect(pt.x - 9, pt.y - 10, 18, 22, 4);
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
