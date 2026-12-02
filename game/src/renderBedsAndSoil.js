import { evaluateBedSynergies, isPlotFrostGuarded } from './companionSynergy.js';
import { BED_DEFS, getBedOuterRect, getPlotRect } from './gardenLayout.js';
import { hasUpgrade } from './gardenUpgrades.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderPlotCrop } from './renderCropStages.js';
import { FERTILITY, getDaysRemaining, MOISTURE } from './soilCarryover.js';

export function renderRaisedBeds(ctx, state, palette, time) {
  const showOlla = hasUpgrade(state, 'clay_olla');
  const bedSynergies = evaluateBedSynergies(state.plots);
  const isWinter = state.season === 'winter';

  for (let b = 0; b < BED_DEFS.length; b++) {
    drawRaisedBedFrame(ctx, BED_DEFS[b], palette, bedSynergies[b] ?? []);
  }
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const rect = getPlotRect(i);
    drawSoilTile(ctx, plot, rect, palette, state, i);
    if (plot.cropId) {
      const guarded = isWinter && isPlotFrostGuarded(state.plots, i);
      renderPlotCrop(ctx, plot, rect, time);
      if (guarded && plot.cropId !== 'frost_berry') {
        drawFrostCloche(ctx, rect);
      }
      drawPlotStatusBadge(ctx, plot, rect, guarded);
    }
  }
  if (showOlla) {
    for (const bed of BED_DEFS) {
      drawClayOllaPot(ctx, bed);
    }
  }
}

function drawRaisedBedFrame(ctx, bed, palette, synergies) {
  const outer = getBedOuterRect(bed);
  ctx.fillStyle = 'rgba(30, 36, 30, 0.18)';
  ctx.beginPath();
  ctx.roundRect(outer.x + 5, outer.y + 9, outer.w, outer.h + 6, 12);
  ctx.fill();

  ctx.fillStyle = palette.cedarSide;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(outer.x, outer.y + 7, outer.w, outer.h, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.cedarTop;
  ctx.beginPath();
  ctx.roundRect(outer.x, outer.y, outer.w, outer.h - 2, 11);
  ctx.fill();
  ctx.stroke();

  // Frosted pale-blue rim dust in Winter
  if (palette.frostTrim) {
    ctx.strokeStyle = palette.frostTrim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(outer.x + 4, outer.y + 3, outer.w - 8, 6, 4);
    ctx.stroke();
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 2.2;
  }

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

  // Bed label + optional crisp Synergy Badge right on wooden rail (zero soil clutter)
  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.beginPath();
  ctx.roundRect(outer.x + 16, outer.y - 10, 56, 17, 5);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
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
    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.fillText(syn.label, outer.x + 78 + sw * 0.5, outer.y + 2);
  }
}

function drawFrostCloche(ctx, rect) {
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.52;
  ctx.save();
  ctx.fillStyle = 'rgba(214, 236, 255, 0.24)';
  ctx.strokeStyle = 'rgba(235, 246, 255, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 34, 26, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawClayOllaPot(ctx, bed) {
  const cx = bed.x + bed.pad + bed.plotW + bed.gap * 0.5;
  const cy = bed.y + bed.pad + bed.plotH + bed.gap * 0.5;

  ctx.fillStyle = 'rgba(43, 140, 150, 0.25)';
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#C9633F';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.tealLight;
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawSoilTile(ctx, plot, rect, palette, state, index) {
  const soilColor =
    plot.moisture === MOISTURE.SOAKED
      ? palette.soakedSoil
      : plot.moisture === MOISTURE.DAMP
        ? palette.dampSoil
        : palette.drySoil;

  ctx.fillStyle = soilColor;
  ctx.strokeStyle =
    plot.wilted || (plot.cropId && plot.stage < 3 && plot.moisture === MOISTURE.DRY)
      ? '#A3321D'
      : HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = plot.wilted ? 2.4 : 1.8;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle =
    plot.moisture === MOISTURE.DRY ? 'rgba(92, 60, 32, 0.34)' : 'rgba(255, 240, 210, 0.14)';
  ctx.lineWidth = 1.3;
  for (let row = 0; row < 3; row++) {
    const ly = rect.y + 22 + row * 22;
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, ly);
    ctx.lineTo(rect.x + rect.w - 12, ly);
    ctx.stroke();
  }

  if (plot.fertility === FERTILITY.RICH) {
    ctx.fillStyle = '#F5C445';
    for (const [dx, dy] of [[18, 16], [92, 22], [30, 68], [86, 66], [58, 38]]) {
      ctx.beginPath();
      ctx.arc(rect.x + dx, rect.y + dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    drawRichBadge(ctx, rect.x + 6, rect.y + rect.h - 19);
  }

  if (plot.moisture >= MOISTURE.DAMP) {
    drawMoistureDrops(ctx, rect.x + rect.w - 13, rect.y + 13, plot.moisture === MOISTURE.SOAKED ? 2 : 1);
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
  let ink = HUD_PARCHMENT_THEME.ink;
  let w = 32;

  if (plot.wilted) {
    text = 'WILT!';
    fill = '#D9482B';
    ink = '#FFFFFF';
    w = 40;
  } else if (plot.stage >= 3) {
    text = 'RIPE!';
    fill = HUD_PARCHMENT_THEME.goldBright;
    ink = HUD_PARCHMENT_THEME.ink;
    w = 40;
  } else if (frostGuarded) {
    text = 'SAFE';
    fill = '#DCEBFF';
    ink = '#283B6B';
    w = 36;
  } else if (plot.moisture === MOISTURE.DRY) {
    text = 'DRY!';
    fill = '#F28B30';
    ink = '#FFFFFF';
    w = 38;
  } else {
    text = `${getDaysRemaining(plot)}D`;
    fill = '#E5F2DB';
    ink = HUD_PARCHMENT_THEME.ink;
    w = 28;
  }

  const bx = rect.x + rect.w - w - 5;
  const by = rect.y + rect.h - 19;
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, 14, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = ink;
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, bx + w * 0.5, by + 10.5);
}

function drawMoistureDrops(ctx, x, y, count) {
  for (let i = 0; i < count; i++) {
    const dx = x - i * 13;
    ctx.fillStyle = HUD_PARCHMENT_THEME.tealLight;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(dx, y - 6);
    ctx.quadraticCurveTo(dx + 5.5, y + 1, dx, y + 6);
    ctx.quadraticCurveTo(dx - 5.5, y + 1, dx, y - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawRichBadge(ctx, x, y) {
  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(x, y, 36, 14, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#C97B00';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★★★', x + 18, y + 10.5);
}
