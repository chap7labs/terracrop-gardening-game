import {
  CANVAS_H,
  CANVAS_W,
  COMPOST_CRATE_RECT,
  GLASSHOUSE_RECT,
  HORIZON_Y,
  MARKET_CRATE_RECT,
  RAIN_BARREL_RECT,
  TERRACE_TOP_Y,
  WELL_RECT,
} from './gardenLayout.js';
import { getTotalHarvestCount } from './inventoryLedger.js';
import { HUD_PARCHMENT_THEME } from './palette.js';

function roundBox(ctx, x, y, w, h, r, fill, stroke, lw = 1.8) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function disc(ctx, x, y, rad, fill, stroke = null, lw = 1.6) {
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function oval(ctx, x, y, rx, ry, fill, stroke = null, lw = 1.6) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function renderCourtyardScene(ctx, state, palette, time) {
  ctx.save();
  drawSkyAndCelestials(ctx, state, palette, time);
  drawRollingHillsAndTrees(ctx, state, palette);
  drawTerraceWallAndFence(ctx, state, palette);
  drawGlasshouseBackdrop(ctx, state, palette);
  drawFlagstoneTerrace(ctx, palette);
  drawPerimeterLawnAndCobbles(ctx, palette);
  drawSteppingPaths(ctx, palette);
  drawSunlightOverlay(ctx, state, palette);

  if (state.season === 'spring') {
    drawSpringSunbeamsAndWildflowers(ctx, palette);
  }
  drawCornerPlanters(ctx, state, palette);
  drawRefillWell(ctx, state, palette);
  drawRainBarrel(ctx, state, palette);
  drawCompostCrate(ctx, state, palette);
  drawMarketCrate(ctx, state, palette);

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

function drawSkyAndCelestials(ctx, state, palette, time) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, TERRACE_TOP_Y);
  skyGrad.addColorStop(0, palette.skyTop);
  if (palette.skyMid) skyGrad.addColorStop(0.55, palette.skyMid);
  skyGrad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_W, TERRACE_TOP_Y);

  if (state.season === 'spring') {
    const sunGrad = ctx.createRadialGradient(420, 74, 8, 420, 74, 145);
    sunGrad.addColorStop(0, 'rgba(255, 250, 200, 0.95)');
    sunGrad.addColorStop(1, 'rgba(255, 250, 200, 0)');
    disc(ctx, 420, 74, 145, sunGrad);
    drawCloud(ctx, 330, 86, 1.0, 'rgba(255, 255, 250, 0.88)');
    drawCloud(ctx, 640, 78, 1.15, 'rgba(255, 255, 250, 0.86)');
    drawCloud(ctx, 830, 96, 0.85, 'rgba(255, 255, 250, 0.8)');
  } else if (state.season === 'summer') {
    drawCloud(ctx, 320, 82, 1.25, 'rgba(54, 96, 102, 0.82)');
    drawCloud(ctx, 590, 74, 1.35, 'rgba(46, 86, 92, 0.85)');
    drawCloud(ctx, 840, 88, 1.1, 'rgba(54, 96, 102, 0.8)');
  } else if (state.season === 'autumn') {
    const sunGrad = ctx.createRadialGradient(610, 128, 14, 610, 128, 195);
    sunGrad.addColorStop(0, 'rgba(255, 232, 138, 0.95)');
    sunGrad.addColorStop(0.35, 'rgba(255, 166, 68, 0.55)');
    sunGrad.addColorStop(1, 'rgba(255, 140, 50, 0)');
    disc(ctx, 610, 128, 195, sunGrad);
    disc(ctx, 610, 128, 28, '#FFE89E');
  } else {
    const stars = [
      [278, 74], [340, 96], [412, 68], [488, 88], [566, 72],
      [648, 94], [730, 70], [810, 86], [888, 72], [308, 114], [768, 106],
    ];
    for (let i = 0; i < stars.length; i++) {
      disc(ctx, stars[i][0], stars[i][1], 1.6 + 0.7 * Math.sin(time * 2.5 + i), '#F8FAFF');
    }
    disc(ctx, 540, 92, 17, '#FEF3C7');
    disc(ctx, 547, 88, 14, palette.skyTop);
  }
}

function drawCloud(ctx, x, y, s, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, 16 * s, 0, Math.PI * 2);
  ctx.arc(x + 18 * s, y - 5 * s, 20 * s, 0, Math.PI * 2);
  ctx.arc(x + 38 * s, y, 15 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawRollingHillsAndTrees(ctx, state, palette) {
  ctx.fillStyle = palette.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, TERRACE_TOP_Y);
  ctx.lineTo(0, HORIZON_Y - 12);
  ctx.quadraticCurveTo(220, HORIZON_Y - 46, 460, HORIZON_Y - 14);
  ctx.quadraticCurveTo(720, HORIZON_Y - 48, 980, HORIZON_Y - 18);
  ctx.lineTo(CANVAS_W, HORIZON_Y - 26);
  ctx.lineTo(CANVAS_W, TERRACE_TOP_Y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = palette.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, TERRACE_TOP_Y);
  ctx.lineTo(0, HORIZON_Y + 8);
  ctx.quadraticCurveTo(310, HORIZON_Y - 22, 620, HORIZON_Y + 6);
  ctx.quadraticCurveTo(860, HORIZON_Y - 16, CANVAS_W, HORIZON_Y + 4);
  ctx.lineTo(CANVAS_W, TERRACE_TOP_Y);
  ctx.closePath();
  ctx.fill();

  const ink = HUD_PARCHMENT_THEME.woodInk;
  const trees = [
    [266, 158, 46, 1], [300, 162, 36, 0], [472, 156, 48, 1],
    [504, 164, 32, 0], [696, 158, 42, 0], [740, 155, 50, 1], [896, 160, 38, 0],
  ];
  for (const [tx, ty, th, isCyp] of trees) {
    ctx.fillStyle = '#6B4226';
    ctx.fillRect(tx - 3, ty - 8, 6, 16);
    if (isCyp) {
      oval(ctx, tx, ty - th * 0.48, 10, th * 0.48, palette.foliageB, ink, 1.5);
    } else {
      disc(ctx, tx, ty - 20, 16, palette.foliageA, ink, 1.5);
    }
    if (state.season === 'spring' && !isCyp) {
      for (const [bx, by] of [[-6, -24], [5, -20], [0, -14]]) {
        disc(ctx, tx + bx, ty + by, 2.8, '#FFF7F9');
      }
    } else if (state.season === 'winter') {
      oval(ctx, tx, ty - (isCyp ? th * 0.8 : 30), 9, 4, '#F0F6FF');
    }
  }
}

function drawTerraceWallAndFence(ctx, state, palette) {
  const ink = HUD_PARCHMENT_THEME.woodInk;
  roundBox(ctx, 240, 168, 694, 5, 0, palette.fenceColor, ink, 1.3);
  for (let fx = 248; fx <= 924; fx += 20) {
    roundBox(ctx, fx, 158, 9, 26, 3, palette.fenceColor, ink, 1.3);
  }

  ctx.fillStyle = 'rgba(42, 26, 14, 0.22)';
  ctx.fillRect(0, 202, CANVAS_W, 8);
  ctx.fillStyle = palette.stoneDark;
  ctx.fillRect(0, 182, CANVAS_W, 20);
  ctx.fillStyle = palette.stoneLight;
  ctx.fillRect(0, 180, CANVAS_W, 7);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 180);
  ctx.lineTo(CANVAS_W, 180);
  ctx.moveTo(0, 202);
  ctx.lineTo(CANVAS_W, 202);
  ctx.stroke();

  if (state.season === 'winter') {
    ctx.fillStyle = '#E8F2FF';
    ctx.fillRect(0, 179, 936, 4);
  }
}

function drawGlasshouseBackdrop(ctx, state, palette) {
  const g = GLASSHOUSE_RECT;
  const cx = g.x + g.w * 0.5;
  const cy = g.y + g.h * 0.55;
  const glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 220);
  glow.addColorStop(0, palette.glassGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  disc(ctx, cx, cy, 220, glow);

  oval(ctx, cx + 4, g.y + g.h + 4, g.w * 0.49, 9, 'rgba(42, 26, 14, 0.24)');

  ctx.fillStyle = state.season === 'winter' ? '#4E3924' : state.season === 'autumn' ? '#6D4325' : '#3E5F4C';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(g.x + 8, g.y + g.h);
  ctx.lineTo(g.x + 8, g.y + 42);
  ctx.quadraticCurveTo(cx, g.y - 12, g.x + g.w - 8, g.y + 42);
  ctx.lineTo(g.x + g.w - 8, g.y + g.h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.glassGlow;
  ctx.beginPath();
  ctx.moveTo(g.x + 14, g.y + 114);
  ctx.lineTo(g.x + 14, g.y + 45);
  ctx.quadraticCurveTo(cx, g.y - 4, g.x + g.w - 14, g.y + 45);
  ctx.lineTo(g.x + g.w - 14, g.y + 114);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(235, 245, 255, 0.42)';
  ctx.lineWidth = 1.5;
  for (let mx = g.x + 54; mx < g.x + g.w - 30; mx += 54) {
    ctx.beginPath();
    ctx.moveTo(mx, g.y + 24);
    ctx.lineTo(mx, g.y + g.h - 8);
    ctx.stroke();
  }

  roundBox(ctx, g.x + 2, g.y + g.h - 24, g.w - 4, 24, 6, palette.cedarSide, HUD_PARCHMENT_THEME.woodInk, 2);

  if (state.season === 'winter') {
    ctx.strokeStyle = '#EAF3FF';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(g.x + 6, g.y + 42);
    ctx.quadraticCurveTo(cx, g.y - 13, g.x + g.w - 6, g.y + 42);
    ctx.stroke();
  }
}

function drawFlagstoneTerrace(ctx, palette) {
  ctx.fillStyle = palette.stoneMid;
  ctx.fillRect(0, TERRACE_TOP_Y, CANVAS_W, CANVAS_H - TERRACE_TOP_Y);

  const tileW = 78;
  const tileH = 54;
  for (let row = 0; row < Math.ceil((CANVAS_H - TERRACE_TOP_Y) / tileH) + 1; row++) {
    const offset = (row % 2) * 38;
    for (let col = -1; col < Math.ceil(CANVAS_W / tileW) + 1; col++) {
      const shade = (row * 7 + col * 13) % 3;
      const fill = shade === 0 ? palette.stoneLight : shade === 1 ? palette.stoneMid : palette.stoneDark;
      roundBox(ctx, col * tileW + offset + 2, TERRACE_TOP_Y + row * tileH + 2, tileW - 4, tileH - 4, 6, fill, palette.mortar, 1.1);
    }
  }
}

function drawPerimeterLawnAndCobbles(ctx, palette) {
  // Soft mossy garden lawn framing left edge, top terrace parapet fringe, and right prop border
  ctx.fillStyle = palette.lawnDark;
  ctx.fillRect(0, TERRACE_TOP_Y, 34, CANVAS_H - TERRACE_TOP_Y);
  ctx.fillRect(1136, TERRACE_TOP_Y, 144, CANVAS_H - TERRACE_TOP_Y);
  ctx.fillRect(0, TERRACE_TOP_Y, CANVAS_W, 10);

  ctx.fillStyle = palette.lawnLight;
  for (let y = TERRACE_TOP_Y + 18; y < CANVAS_H - 72; y += 28) {
    disc(ctx, 30, y, 13, palette.lawnLight);
    disc(ctx, 1140, y, 14, palette.lawnLight);
  }
  ctx.fillRect(0, TERRACE_TOP_Y, 26, CANVAS_H - TERRACE_TOP_Y);
  ctx.fillRect(1144, TERRACE_TOP_Y, 136, CANVAS_H - TERRACE_TOP_Y);

  // Warm stone cobble pads under world-space props
  for (const r of [WELL_RECT, RAIN_BARREL_RECT, COMPOST_CRATE_RECT, MARKET_CRATE_RECT]) {
    oval(ctx, r.x + r.w * 0.5, r.y + r.h - 24, 38, 14, palette.stoneMid, palette.mortar, 1.3);
  }
}

function drawSteppingPaths(ctx, palette) {
  const fill =
    palette.season === 'autumn' ? '#B46034' : palette.season === 'summer' ? '#456D65' : palette.season === 'winter' ? '#6E79A4' : '#D5C3A5';
  for (let y = 218; y <= 616; y += 44) {
    roundBox(ctx, 568, y, 36, 26, 7, fill, palette.mortar, 1.3);
  }
  for (let x = 58; x <= 1110; x += 52) {
    roundBox(ctx, x, 405, 34, 20, 6, fill, palette.mortar, 1.3);
  }
}

function drawSunlightOverlay(ctx, state, palette) {
  const grad = ctx.createRadialGradient(600, 260, 60, 600, 390, 820);
  grad.addColorStop(0, palette.sunGlow);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, TERRACE_TOP_Y, CANVAS_W, CANVAS_H - TERRACE_TOP_Y);

  if (state.season === 'autumn' || state.season === 'winter') {
    const spill = ctx.createRadialGradient(1100, 206, 10, 1100, 224, 150);
    spill.addColorStop(0, palette.lanternGlow);
    spill.addColorStop(1, 'rgba(0,0,0,0)');
    oval(ctx, 1100, 232, 145, 58, spill);
  }
}

function drawSpringSunbeamsAndWildflowers(ctx, palette) {
  ctx.fillStyle = 'rgba(255, 246, 185, 0.2)';
  for (const bx of [240, 610, 960]) {
    ctx.beginPath();
    ctx.moveTo(bx, 60);
    ctx.lineTo(bx + 120, 60);
    ctx.lineTo(bx - 50, 630);
    ctx.lineTo(bx - 170, 630);
    ctx.closePath();
    ctx.fill();
  }

  const tufts = [
    [548, 250], [622, 340], [548, 490], [622, 570],
    [280, 415], [880, 415], [1142, 326], [1142, 444],
  ];
  for (let i = 0; i < tufts.length; i++) {
    const [tx, ty] = tufts[i];
    ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
    ctx.lineWidth = 1.2;
    ctx.fillStyle = palette.grassTuft || '#5D9B56';
    for (const [dx, rot] of [[-5, -0.35], [0, 0], [5, 0.35]]) {
      ctx.beginPath();
      ctx.ellipse(tx + dx, ty, 3, 8, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (i % 2 === 0) {
      disc(ctx, tx + 7, ty - 5, 3.6, i % 4 === 0 ? '#FFFFFF' : '#FDE047', HUD_PARCHMENT_THEME.woodInk, 1.2);
    }
  }
}

function drawRainStreaksAndRipples(ctx, time) {
  for (const [rx, ry] of [[586, 260], [586, 490], [290, 414], [890, 414], [1140, 350]]) {
    oval(ctx, rx, ry, 24, 9, 'rgba(182, 238, 244, 0.16)');
    const r = 8 + ((time * 14) % 8);
    oval(ctx, rx, ry, r, r * 0.45, null, 'rgba(218, 248, 252, 0.78)', 1.6);
    oval(ctx, rx, ry, r * 0.55, r * 0.24, null, 'rgba(218, 248, 252, 0.78)', 1.6);
  }
  ctx.strokeStyle = 'rgba(224, 248, 255, 0.58)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 92; i++) {
    const rx = (i * 79 + 20) % CANVAS_W;
    const ry = ((i * 53 + Math.floor(time * 90)) % 560) + 58;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 10, ry + 24);
    ctx.stroke();
  }
}

function drawCornerPlanters(ctx, state, palette) {
  const ink = HUD_PARCHMENT_THEME.woodInk;
  for (const [px, py] of [[24, 224], [24, 604], [526, 224], [646, 604]]) {
    oval(ctx, px + 3, py + 13, 14, 5, 'rgba(42, 26, 14, 0.24)');
    ctx.fillStyle = palette.terracottaRim;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(px - 13, py - 2);
    ctx.lineTo(px + 13, py - 2);
    ctx.lineTo(px + 10, py + 13);
    ctx.lineTo(px - 10, py + 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    disc(ctx, px - 6, py - 8, 9, palette.foliageB, ink, 1.7);
    disc(ctx, px + 6, py - 8, 9, palette.foliageB, ink, 1.7);
    disc(ctx, px, py - 14, 10, palette.foliageB, ink, 1.7);
    if (state.season === 'winter') {
      oval(ctx, px, py - 16, 10, 4, '#E8F2FF', ink, 1.5);
    }
  }
}

function drawRefillWell(ctx, state, palette) {
  const r = WELL_RECT;
  const cx = r.x + r.w * 0.5;
  const cy = r.y + 52;
  const ink = HUD_PARCHMENT_THEME.woodInk;
  oval(ctx, cx + 4, cy + 25, 35, 12, 'rgba(42, 26, 14, 0.25)');
  roundBox(ctx, cx - 26, cy - 4, 52, 26, 8, state.season === 'winter' ? '#95A2C4' : '#B8AEA0', ink, 1.9);
  oval(ctx, cx, cy - 4, 22, 9, HUD_PARCHMENT_THEME.teal, ink, 1.8);
  roundBox(ctx, cx - 21, cy - 38, 6, 34, 0, palette.cedarSide, ink, 1.7);
  roundBox(ctx, cx + 15, cy - 38, 6, 34, 0, palette.cedarSide, ink, 1.7);

  ctx.fillStyle = state.season === 'winter' ? '#DCE8FA' : palette.terracottaRim;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(cx - 32, cy - 34);
  ctx.lineTo(cx, cy - 52);
  ctx.lineTo(cx + 32, cy - 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawPropLabel(ctx, cx, r.y + r.h - 10, `WELL ${state.inventory.water}/${state.inventory.maxWater}`);
}

function drawRainBarrel(ctx, state, palette) {
  const r = RAIN_BARREL_RECT;
  const cx = r.x + r.w * 0.5;
  const cy = r.y + 42;
  const ink = HUD_PARCHMENT_THEME.woodInk;
  oval(ctx, cx + 4, cy + 28, 28, 10, 'rgba(42, 26, 14, 0.24)');
  roundBox(ctx, cx - 22, cy - 24, 44, 50, 9, palette.cedarTop, ink, 1.9);
  ctx.fillStyle = '#52525B';
  ctx.fillRect(cx - 22, cy - 10, 44, 4);
  ctx.fillRect(cx - 22, cy + 10, 44, 4);

  const pct = state.inventory.rainBarrel / state.inventory.maxRainBarrel;
  oval(ctx, cx, cy - 22, 18, 6, '#E4DFD1', ink, 1.7);
  if (pct > 0) {
    oval(ctx, cx, cy - 22, 15 * Math.max(0.4, pct), 4.5, HUD_PARCHMENT_THEME.tealLight);
  }
  drawPropLabel(ctx, cx, r.y + r.h - 10, `RAIN ${state.inventory.rainBarrel}/${state.inventory.maxRainBarrel}`);
}

function drawCompostCrate(ctx, state, palette) {
  const r = COMPOST_CRATE_RECT;
  const cx = r.x + r.w * 0.5;
  const cy = r.y + 36;
  const ink = HUD_PARCHMENT_THEME.woodInk;
  oval(ctx, cx + 4, cy + 23, 28, 9, 'rgba(42, 26, 14, 0.24)');
  roundBox(ctx, cx - 25, cy - 18, 50, 38, 7, palette.cedarSide, ink, 1.9);
  roundBox(ctx, cx - 19, cy - 14, 38, 12, 4, '#59371E', ink, 1.6);
  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★★★', cx, cy + 12);
  drawPropLabel(ctx, cx, r.y + r.h - 10, `RICH x${state.inventory.compost}`);
}

function drawMarketCrate(ctx, state, palette) {
  const r = MARKET_CRATE_RECT;
  const cx = r.x + r.w * 0.5;
  const cy = r.y + 34;
  const ink = HUD_PARCHMENT_THEME.woodInk;
  oval(ctx, cx + 4, cy + 21, 29, 9, 'rgba(42, 26, 14, 0.24)');
  roundBox(ctx, cx - 26, cy - 12, 52, 30, 6, palette.cedarTop, ink, 1.9);
  for (const [px, py, c] of [[-12, -14, '#E03A32'], [0, -16, '#E3781E'], [12, -14, '#49B64E']]) {
    disc(ctx, cx + px, cy + py, 7, c, ink, 1.7);
  }
  const count = getTotalHarvestCount(state.inventory);
  drawPropLabel(ctx, cx, r.y + r.h - 10, count > 0 ? `SELL (${count})` : 'CRATE');
}

function drawPropLabel(ctx, cx, y, text) {
  roundBox(ctx, cx - 41, y - 9, 82, 18, 6, 'rgba(58, 38, 24, 0.92)', '#D6B88A', 1.4);
  ctx.fillStyle = '#FDF8EC';
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, y + 3.5);
}

function drawAutumnMapleLeaves(ctx, time) {
  const leaves = [
    [560, 248, '#C43820', 0.5], [616, 344, '#EB9B28', -0.5], [564, 510, '#B83322', 0.7],
    [1142, 246, '#E68A1E', 0.2], [1142, 422, '#C43820', -0.3], [1142, 540, '#EB9B28', 0.5],
    [185, 414, '#B83322', -0.2], [388, 414, '#EB9B28', 0.8], [785, 414, '#C43820', 0.9], [995, 414, '#E68A1E', -0.7],
  ];
  for (let i = 0; i < leaves.length; i++) {
    const [lx, ly, color, rot] = leaves[i];
    ctx.save();
    ctx.translate(lx + Math.sin(time * 0.9 + i) * 4, ly + Math.cos(time * 0.7 + i) * 3);
    ctx.rotate(rot + Math.sin(time + i) * 0.1);
    ctx.scale(1.22, 1.22);
    ctx.fillStyle = color;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
    ctx.lineWidth = 1.2;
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
  for (let i = 0; i < 48; i++) {
    const sx = (i * 97 + 40) % CANVAS_W;
    const sy = ((i * 67 + Math.floor(time * 18)) % 560) + 58;
    disc(ctx, sx, sy, i % 4 === 0 ? 3.5 : 2.3, i % 3 === 0 ? '#FFFFFF' : '#DCEBFF');
  }
}

function drawCourtyardLanterns(ctx, includeRightSide = false) {
  const points = [[30, 414], [586, 414]];
  if (includeRightSide) points.push([1138, 414]);
  const ink = HUD_PARCHMENT_THEME.woodInk;
  for (const [lx, ly] of points) {
    const glow = ctx.createRadialGradient(lx, ly, 6, lx, ly, 165);
    glow.addColorStop(0, 'rgba(255, 200, 82, 0.44)');
    glow.addColorStop(0.55, 'rgba(255, 184, 72, 0.16)');
    glow.addColorStop(1, 'rgba(255, 200, 82, 0)');
    disc(ctx, lx, ly, 165, glow);

    roundBox(ctx, lx - 3, ly + 10, 6, 16, 0, '#3E3A35', ink, 1.7);
    roundBox(ctx, lx - 9, ly - 10, 18, 22, 4, '#F7C948', ink, 1.7);
    ctx.fillStyle = '#3E3A35';
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.moveTo(lx - 13, ly - 10);
    ctx.lineTo(lx, ly - 20);
    ctx.lineTo(lx + 13, ly - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
