import { getPlotSquashScale } from './animation.js';
import { evaluateBedSynergies, isPlotFrostGuarded } from './companionSynergy.js';
import { BED_DEFS, getBedOuterRect, getPlotRect, GLASSHOUSE_RECT, TOTAL_PLOT_COUNT } from './gardenLayout.js';
import { hasUpgrade } from './gardenUpgrades.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderPlotCrop } from './renderCropStages.js';
import { FERTILITY, getDaysRemaining, MOISTURE } from './soilCarryover.js';

export function renderRaisedBeds(ctx, state, palette, time) {
  const showOlla = hasUpgrade(state, 'clay_olla');
  const bedSynergies = evaluateBedSynergies(state.plots);
  const isWinter = state.season === 'winter';

  for (let b = 0; b < BED_DEFS.length; b++) {
    drawRaisedBedFrame25D(ctx, BED_DEFS[b], palette, bedSynergies[b] ?? []);
  }

  for (let i = 0; i < TOTAL_PLOT_COUNT; i++) {
    const plot = state.plots[i];
    if (!plot) continue;
    const rect = getPlotRect(i);
    drawSoilTile(ctx, plot, rect, palette, state, i);
    if (plot.cropId) {
      const guarded = isWinter && isPlotFrostGuarded(state.plots, i);
      renderPlotCrop(ctx, plot, rect, time, getPlotSquashScale(state, i));
      if (plot.cloched || (guarded && !plot.inGlasshouse && plot.cropId !== 'frost_berry')) {
        drawFrostCloche(ctx, rect);
      }
      drawPlotStatusBadge(ctx, plot, rect, guarded || plot.inGlasshouse);
    }
  }

  if (showOlla) {
    for (const bed of BED_DEFS) {
      drawClayOllaPot(ctx, bed);
    }
  }

  drawGlasshouseGlassOverlay(ctx);
}

function drawRaisedBedFrame25D(ctx, bed, palette, synergies) {
  const outer = getBedOuterRect(bed);
  const ink = HUD_PARCHMENT_THEME.woodInk;

  // Warm directional 2.5D drop shadow
  ctx.fillStyle = palette.bedShadow;
  ctx.beginPath();
  ctx.roundRect(outer.x + 7, outer.y + 13, outer.w, outer.h + 15, 12);
  ctx.fill();

  // Visible 14px shaded 3D front timber wall
  ctx.fillStyle = palette.bedFrontDark;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(outer.x, outer.y + 12, outer.w, outer.h + 2, 11);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = palette.bedFrontLight;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(outer.x + 10, outer.y + outer.h + 5);
  ctx.lineTo(outer.x + outer.w - 10, outer.y + outer.h + 5);
  ctx.stroke();

  ctx.fillStyle = palette.cedarTop;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(outer.x, outer.y, outer.w, outer.h - 2, 11);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 245, 220, 0.36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(outer.x + 12, outer.y + 3);
  ctx.lineTo(outer.x + outer.w - 12, outer.y + 3);
  ctx.stroke();

  if (palette.frostTrim) {
    ctx.strokeStyle = palette.frostTrim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(outer.x + 4, outer.y + 3, outer.w - 8, 5, 4);
    ctx.stroke();
  }

  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  const corners = [
    [outer.x - 2, outer.y - 2],
    [outer.x + outer.w - 14, outer.y - 2],
    [outer.x - 2, outer.y + outer.h - 15],
    [outer.x + outer.w - 14, outer.y + outer.h - 15],
  ];
  ctx.fillStyle = palette.terracottaRim;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.roundRect(cx, cy, 16, 16, 4);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.beginPath();
  ctx.roundRect(outer.x + 16, outer.y - 10, 56, 17, 5);
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(bed.label, outer.x + 44, outer.y + 2);

  if (synergies.length > 0) {
    const syn = synergies[0];
    const pillFill =
      syn.tone === 'frost' ? '#DCEBFF' : syn.tone === 'gold' ? '#FBE6A2' : '#D9F0CE';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    const sw = ctx.measureText(syn.label).width + 16;
    ctx.fillStyle = pillFill;
    ctx.beginPath();
    ctx.roundRect(outer.x + 78, outer.y - 10, sw, 17, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.fillText(syn.label, outer.x + 78 + sw * 0.5, outer.y + 2);
  }
}

function drawGlasshouseGlassOverlay(ctx) {
  const g = GLASSHOUSE_RECT;
  const cx = g.x + g.w * 0.5;
  ctx.save();
  ctx.strokeStyle = 'rgba(235, 248, 255, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(g.x + 8, g.y + g.h - 24);
  ctx.lineTo(g.x + 8, g.y + 42);
  ctx.quadraticCurveTo(cx, g.y - 12, g.x + g.w - 8, g.y + 42);
  ctx.lineTo(g.x + g.w - 8, g.y + g.h - 24);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(g.x + 34, g.y + 34);
  ctx.lineTo(g.x + 76, g.y + 22);
  ctx.lineTo(g.x + 48, g.y + g.h - 24);
  ctx.lineTo(g.x + 16, g.y + g.h - 24);
  ctx.closePath();
  ctx.fill();

  // Centered brass plaque positioned cleanly inside roof arch (never clipped)
  ctx.fillStyle = HUD_PARCHMENT_THEME.activeCard;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - 89, g.y + 28, 178, 19, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GLASSHOUSE · FROST SAFE', cx, g.y + 41);
  ctx.restore();
}

function drawFrostCloche(ctx, rect) {
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.58;
  ctx.save();
  ctx.fillStyle = 'rgba(214, 238, 255, 0.28)';
  ctx.strokeStyle = 'rgba(242, 250, 255, 0.92)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 36, 27, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy - 28, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.arc(cx - 12, cy - 11, 12, Math.PI * 1.1, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();
}

function drawClayOllaPot(ctx, bed) {
  const cx = bed.x + bed.pad + bed.plotW + bed.gap * 0.5;
  const cy = bed.y + bed.pad + bed.plotH + bed.gap * 0.5;
  const ink = HUD_PARCHMENT_THEME.woodInk;

  ctx.fillStyle = 'rgba(43, 140, 150, 0.25)';
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#C9633F';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.tealLight;
  ctx.beginPath();
  ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawSoilTile(ctx, plot, rect, palette, state, index) {
  const ink = HUD_PARCHMENT_THEME.woodInk;
  const soilColor =
    plot.moisture === MOISTURE.SOAKED
      ? palette.soakedSoil
      : plot.moisture === MOISTURE.DAMP
        ? palette.dampSoil
        : palette.drySoil;

  ctx.fillStyle = soilColor;
  ctx.strokeStyle =
    plot.wilted || (plot.cropId && plot.stage < 3 && plot.moisture === MOISTURE.DRY && !plot.inGlasshouse)
      ? '#A3321D'
      : ink;
  ctx.lineWidth = plot.wilted ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(20, 14, 8, 0.24)';
  ctx.beginPath();
  ctx.roundRect(rect.x + 2, rect.y + 1, rect.w - 4, 6, 4);
  ctx.fill();

  ctx.strokeStyle =
    plot.moisture === MOISTURE.DRY ? 'rgba(92, 60, 32, 0.34)' : 'rgba(255, 240, 210, 0.14)';
  ctx.lineWidth = 1.2;
  for (let row = 0; row < 2; row++) {
    const ly = rect.y + 24 + row * 22;
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, ly);
    ctx.lineTo(rect.x + rect.w - 12, ly);
    ctx.stroke();
  }

  if (plot.pollinated) {
    ctx.fillStyle = 'rgba(255, 224, 96, 0.22)';
    ctx.beginPath();
    ctx.roundRect(rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 7);
    ctx.fill();
  }

  if (plot.fertility === FERTILITY.RICH && !plot.inGlasshouse) {
    ctx.fillStyle = '#F5C445';
    for (const [dx, dy] of [[18, 16], [102, 20], [32, 62], [96, 60], [64, 34]]) {
      ctx.beginPath();
      ctx.arc(rect.x + dx, rect.y + dy, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    drawMiniTag(ctx, rect.x + 5, rect.y + rect.h - 17, 34, HUD_PARCHMENT_THEME.bg, '#C97B00', '★★★');
  } else if (plot.rotated) {
    drawMiniTag(ctx, rect.x + 5, rect.y + rect.h - 17, 32, '#D9F0CE', '#1F5C2A', 'ROT+');
  }

  if (plot.pollinated) {
    drawMiniTag(ctx, rect.x + 5, rect.y + 5, 36, '#FEF08A', '#854D0E', '+40%');
  }

  if (plot.moisture >= MOISTURE.DAMP) {
    drawMoistureDrops(ctx, rect.x + rect.w - 12, rect.y + 12, plot.moisture === MOISTURE.SOAKED ? 2 : 1);
  }

  const isSelected = state.phase === 'playing' && (state.hoverPlot === index || state.cursorPlot === index);
  if (isSelected) {
    ctx.save();
    ctx.strokeStyle = HUD_PARCHMENT_THEME.goldBright;
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    ctx.roundRect(rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 7);
    ctx.stroke();
    ctx.restore();
  }
}

function drawPlotStatusBadge(ctx, plot, rect, frostGuarded) {
  let text = '';
  let fill = HUD_PARCHMENT_THEME.bg;
  let ink = HUD_PARCHMENT_THEME.woodInk;
  let w = 32;

  if (plot.wilted) {
    text = 'THIRSTY';
    fill = '#D9482B';
    ink = '#FFFFFF';
    w = 46;
  } else if (plot.stage >= 3) {
    text = 'RIPE!';
    fill = HUD_PARCHMENT_THEME.goldBright;
    ink = HUD_PARCHMENT_THEME.woodInk;
    w = 38;
  } else if (plot.inGlasshouse || frostGuarded) {
    text = 'SAFE';
    fill = '#DCEBFF';
    ink = '#283B6B';
    w = 36;
  } else if (plot.moisture === MOISTURE.DRY) {
    text = 'DRY!';
    fill = '#F28B30';
    ink = '#FFFFFF';
    w = 36;
  } else {
    text = `${getDaysRemaining(plot)}D`;
    fill = '#E5F2DB';
    ink = HUD_PARCHMENT_THEME.woodInk;
    w = 27;
  }

  drawMiniTag(ctx, rect.x + rect.w - w - 5, rect.y + rect.h - 17, w, fill, ink, text);
}

function drawMiniTag(ctx, x, y, w, fill, ink, text) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w * 0.5, y + 9.8);
}

function drawMoistureDrops(ctx, x, y, count) {
  for (let i = 0; i < count; i++) {
    const dx = x - i * 12;
    ctx.fillStyle = HUD_PARCHMENT_THEME.tealLight;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(dx, y - 5.5);
    ctx.quadraticCurveTo(dx + 5, y + 1, dx, y + 5.5);
    ctx.quadraticCurveTo(dx - 5, y + 1, dx, y - 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
