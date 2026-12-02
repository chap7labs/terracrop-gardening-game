import { BED_DEFS, getBedOuterRect, getPlotRect } from './gardenLayout.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderPlotCrop } from './renderCropStages.js';
import { FERTILITY, MOISTURE } from './soilCarryover.js';

export function renderRaisedBeds(ctx, state, palette, time) {
  for (const bed of BED_DEFS) {
    drawRaisedBedFrame(ctx, bed, palette);
  }
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const rect = getPlotRect(i);
    drawSoilTile(ctx, plot, rect, palette, state, i);
    if (plot.cropId) {
      renderPlotCrop(ctx, plot, rect, time);
    }
  }
}

function drawRaisedBedFrame(ctx, bed, palette) {
  const outer = getBedOuterRect(bed);
  // Ground shadow
  ctx.fillStyle = 'rgba(30, 36, 30, 0.18)';
  ctx.beginPath();
  ctx.roundRect(outer.x + 6, outer.y + 10, outer.w, outer.h + 6, 12);
  ctx.fill();

  // Extruded cedar side wall
  ctx.fillStyle = palette.cedarSide;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(outer.x, outer.y + 8, outer.w, outer.h, 11);
  ctx.fill();
  ctx.stroke();

  // Sunlit cedar top frame
  ctx.fillStyle = palette.cedarTop;
  ctx.beginPath();
  ctx.roundRect(outer.x, outer.y, outer.w, outer.h - 2, 11);
  ctx.fill();
  ctx.stroke();

  // Terracotta corner caps
  const corners = [
    [outer.x - 2, outer.y - 2],
    [outer.x + outer.w - 14, outer.y - 2],
    [outer.x - 2, outer.y + outer.h - 16],
    [outer.x + outer.w - 14, outer.y + outer.h - 16],
  ];
  ctx.fillStyle = palette.terracottaRim;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.roundRect(cx, cy, 16, 16, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Bed stake tag
  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.beginPath();
  ctx.roundRect(outer.x + 18, outer.y - 10, 62, 18, 5);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(bed.label, outer.x + 49, outer.y + 3);
}

function drawSoilTile(ctx, plot, rect, palette, state, index) {
  const soilColor =
    plot.moisture === MOISTURE.SOAKED
      ? palette.soakedSoil
      : plot.moisture === MOISTURE.DAMP
        ? palette.dampSoil
        : palette.drySoil;

  ctx.fillStyle = soilColor;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();

  // Subtle furrow texture lines
  ctx.strokeStyle =
    plot.moisture === MOISTURE.DRY ? 'rgba(92, 60, 32, 0.28)' : 'rgba(255, 240, 210, 0.14)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 3; row++) {
    const ly = rect.y + 24 + row * 24;
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, ly);
    ctx.lineTo(rect.x + rect.w - 12, ly);
    ctx.stroke();
  }

  // Rich compost golden humus flecks
  if (plot.fertility === FERTILITY.RICH) {
    ctx.fillStyle = '#F5C445';
    const pts = [
      [18, 18], [94, 24], [32, 74], [88, 72], [58, 42],
    ];
    for (const [dx, dy] of pts) {
      ctx.beginPath();
      ctx.arc(rect.x + dx, rect.y + dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    drawRichBadge(ctx, rect.x + 7, rect.y + rect.h - 19);
  }

  // Water moisture droplets in top-right corner
  if (plot.moisture >= MOISTURE.DAMP) {
    drawMoistureDrops(ctx, rect.x + rect.w - 14, rect.y + 14, plot.moisture === MOISTURE.SOAKED ? 2 : 1);
  }

  // Highlight hovered or keyboard-active tile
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

function drawMoistureDrops(ctx, x, y, count) {
  for (let i = 0; i < count; i++) {
    const dx = x - i * 13;
    ctx.fillStyle = HUD_PARCHMENT_THEME.tealLight;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(dx, y - 7);
    ctx.quadraticCurveTo(dx + 6, y + 1, dx, y + 6);
    ctx.quadraticCurveTo(dx - 6, y + 1, dx, y - 7);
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
