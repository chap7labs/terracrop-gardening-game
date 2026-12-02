import { getCropSpec } from './cropCatalog.js';
import { HUD_PARCHMENT_THEME } from './palette.js';

export function renderPlotCrop(ctx, plot, rect, time) {
  const spec = getCropSpec(plot.cropId);
  if (!spec) return;
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.53;
  const sway = plot.wilted ? 0 : Math.sin(time * 2.2 + plot.index * 0.9) * (plot.stage >= 2 ? 2.2 : 0.8);

  ctx.save();
  ctx.translate(cx + sway * 0.35, cy);
  ctx.scale(1.22, 1.22);
  if (plot.wilted) {
    drawWiltedCrop(ctx, spec);
  } else if (plot.stage === 0) {
    drawSeedMound(ctx, spec);
  } else if (plot.stage === 1) {
    drawSproutStage(ctx, spec, sway);
  } else if (plot.stage === 2) {
    drawLeafyBudStage(ctx, spec, sway);
  } else {
    drawRipeHarvestStage(ctx, spec, sway, time);
  }
  ctx.restore();
}

export function renderCropIcon(ctx, cropId, cx, cy, scale = 1) {
  const spec = getCropSpec(cropId);
  if (!spec) return;
  ctx.save();
  ctx.translate(cx, cy + 3 * scale);
  ctx.scale(scale, scale);
  drawRipeSpecimen(ctx, spec, 0);
  ctx.restore();
}

function drawWiltedCrop(ctx, spec) {
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.fillStyle = '#9D8E4E';
  // Drooping parched stem + curled leaves
  ctx.beginPath();
  ctx.moveTo(0, 11);
  ctx.quadraticCurveTo(6, -4, 14, 4);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(-10, 3, 9, 4.5, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(11, 5, 9, 4.5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = spec.accent;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.arc(13, 6, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.stroke();
}

function drawSeedMound(ctx, spec) {
  ctx.fillStyle = '#6A4226';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 10, 22, 10, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = spec.accent;
  for (const sx of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.ellipse(sx, 2, 3.8, 2.6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawSproutStage(ctx, spec, sway) {
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.fillStyle = spec.leafTint;

  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.quadraticCurveTo(sway * 0.5, 0, 0, -10);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(-10 + sway * 0.3, -8, 10.5, 5.8, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(10 + sway * 0.3, -8, 10.5, 5.8, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawLeafyBudStage(ctx, spec, sway) {
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;

  if (spec.id === 'sun_radish') {
    ctx.fillStyle = spec.leafTint;
    for (const [lx, ly, rot] of [[-13, -12, -0.45], [0, -17, 0], [13, -12, 0.45]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.3, ly, 7.5, 11.5, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#DE3E34';
    ctx.beginPath();
    ctx.ellipse(0, 5, 12, 8.5, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (spec.id === 'azure_tulip') {
    ctx.fillStyle = spec.leafTint;
    for (const [lx, ly, rot] of [[-11, -3, -0.35], [11, -3, 0.35]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.3, ly, 6.5, 14, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#2D67C2';
    ctx.beginPath();
    ctx.ellipse(sway * 0.3, -13, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (spec.id === 'saffron_crocus') {
    ctx.fillStyle = spec.leafTint;
    for (const dx of [-13, -5, 5, 13]) {
      ctx.beginPath();
      ctx.moveTo(dx * 0.35, 12);
      ctx.lineTo(dx + sway * 0.3, -13);
      ctx.lineTo(dx * 0.35 + 4, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#8546C7';
    for (const [bx, by] of [[-7, -11], [0, -16], [7, -11]]) {
      ctx.beginPath();
      ctx.ellipse(bx + sway * 0.3, by, 4.8, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  if (spec.id === 'amber_pumpkin') {
    ctx.fillStyle = spec.leafTint;
    for (const [lx, ly, rot] of [[-15, 2, -0.4], [15, 2, 0.4], [0, -8, 0]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.3, ly, 11.5, 7, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#E69222';
    ctx.beginPath();
    ctx.ellipse(0, 3, 12.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7B742';
    ctx.beginPath();
    ctx.ellipse(0, 3, 5.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  // Frost Berry Stage 2
  ctx.fillStyle = spec.leafTint;
  for (const [lx, ly] of [[-12, 2], [12, 2], [0, -8]]) {
    ctx.beginPath();
    ctx.arc(lx + sway * 0.3, ly, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#C92A4F';
  for (const [bx, by] of [[-9, -3], [9, -4], [0, -11], [2, 3]]) {
    ctx.beginPath();
    ctx.arc(bx + sway * 0.3, by, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawRipeHarvestStage(ctx, spec, sway, time) {
  const pulse = 0.72 + 0.28 * Math.sin(time * 4.2);
  ctx.fillStyle = `rgba(255, 224, 110, ${0.34 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(0, -3, 34, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  drawRipeSpecimen(ctx, spec, sway);
}

function drawRipeSpecimen(ctx, spec, sway) {
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;

  if (spec.id === 'sun_radish') {
    ctx.fillStyle = '#3D9448';
    for (const [lx, ly, rot] of [[-14, -17, -0.45], [0, -23, 0], [14, -17, 0.45]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.4, ly, 7.5, 13.5, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#DE3E34';
    ctx.beginPath();
    ctx.arc(0, 1, 16.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDF4E3';
    ctx.beginPath();
    ctx.arc(0, 9.5, 9.5, 0.15, Math.PI - 0.15);
    ctx.fill();
    return;
  }

  if (spec.id === 'azure_tulip') {
    ctx.fillStyle = '#489652';
    for (const [lx, ly, rot] of [[-14, 0, -0.4], [14, 0, 0.4]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.3, ly, 7, 16, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Layered cobalt tulip blooms
    for (const [tx, ty] of [[-9, -11], [9, -11], [0, -16]]) {
      ctx.fillStyle = '#2B64C4';
      ctx.beginPath();
      ctx.moveTo(tx - 8, ty - 6);
      ctx.quadraticCurveTo(tx, ty + 14, tx + 8, ty - 6);
      ctx.lineTo(tx + 4, ty - 2);
      ctx.lineTo(tx, ty - 8);
      ctx.lineTo(tx - 4, ty - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  if (spec.id === 'saffron_crocus') {
    ctx.fillStyle = '#3B7F50';
    for (const dx of [-16, -8, 8, 16]) {
      ctx.beginPath();
      ctx.moveTo(dx * 0.4, 13);
      ctx.lineTo(dx, -16);
      ctx.lineTo(dx * 0.4 + 4, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#8546C7';
    for (const [px, py, rot] of [[-10, -8, -0.45], [10, -8, 0.45], [0, -13, 0]]) {
      ctx.beginPath();
      ctx.ellipse(px + sway * 0.3, py, 8.5, 15.5, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = '#FFB703';
    ctx.lineWidth = 3;
    for (const sx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.quadraticCurveTo(sx, -20, sx * 1.4, -24);
      ctx.stroke();
    }
    return;
  }

  if (spec.id === 'amber_pumpkin') {
    ctx.fillStyle = '#4C853C';
    ctx.beginPath();
    ctx.ellipse(-19, 4, 11.5, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(19, 4, 11.5, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#E68E1E';
    ctx.beginPath();
    ctx.ellipse(0, 2, 23, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7B742';
    ctx.beginPath();
    ctx.ellipse(0, 2, 11.5, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5B7A32';
    ctx.fillRect(-3.5, -18, 7, 8);
    ctx.strokeRect(-3.5, -18, 7, 8);
    return;
  }

  // Frost Berry
  ctx.fillStyle = '#4D947E';
  ctx.beginPath();
  ctx.arc(-10, -4, 13.5, 0, Math.PI * 2);
  ctx.arc(10, -4, 13.5, 0, Math.PI * 2);
  ctx.arc(0, -14, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C92A4F';
  for (const [bx, by] of [[-9, -6], [8, -8], [0, 2], [-3, -14], [10, 2], [-12, 2]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
