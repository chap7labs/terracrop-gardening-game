import { getCropSpec } from './cropCatalog.js';
import { HUD_PARCHMENT_THEME } from './palette.js';

export function renderPlotCrop(ctx, plot, rect, time) {
  const spec = getCropSpec(plot.cropId);
  if (!spec) return;
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.54;
  const sway = Math.sin(time * 2.2 + plot.index * 0.9) * (plot.stage >= 2 ? 2.2 : 0.8);

  ctx.save();
  ctx.translate(cx + sway * 0.4, cy);
  if (plot.stage === 0) {
    drawSeedMound(ctx, spec);
  } else if (plot.stage === 1) {
    drawSproutStage(ctx, spec, sway);
  } else if (plot.stage === 2) {
    drawLeafyBudStage(ctx, spec, sway);
  } else {
    drawRipeHarvestStage(ctx, spec, sway, time);
  }
  ctx.restore();

  drawStagePips(ctx, plot, rect);
}

export function renderCropIcon(ctx, cropId, cx, cy, scale = 1) {
  const spec = getCropSpec(cropId);
  if (!spec) return;
  ctx.save();
  ctx.translate(cx, cy + 4 * scale);
  ctx.scale(scale, scale);
  drawRipeSpecimen(ctx, spec, 0);
  ctx.restore();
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

  if (spec.id === 'bluebell_pea') {
    drawMiniTrellis(ctx, 22);
  }

  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.6;
  ctx.fillStyle = spec.accent;
  for (const sx of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.ellipse(sx, 2, 3.8, 2.6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawSproutStage(ctx, spec, sway) {
  if (spec.id === 'bluebell_pea') drawMiniTrellis(ctx, 28);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;

  ctx.fillStyle = spec.leafTint;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.quadraticCurveTo(sway * 0.5, 0, 0, -10);
  ctx.stroke();

  // Two bright cotyledon leaves
  ctx.beginPath();
  ctx.ellipse(-10 + sway * 0.3, -8, 10, 5.5, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(10 + sway * 0.3, -8, 10, 5.5, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawLeafyBudStage(ctx, spec, sway) {
  if (spec.id === 'bluebell_pea') drawMiniTrellis(ctx, 38);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;

  if (spec.id === 'sun_radish') {
    ctx.fillStyle = spec.leafTint;
    for (const [lx, ly, rot] of [[-13, -12, -0.45], [0, -16, 0], [13, -12, 0.45]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.3, ly, 7.5, 11, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Scarlet radish shoulder peeking out
    ctx.fillStyle = '#DE3E34';
    ctx.beginPath();
    ctx.ellipse(0, 4, 11, 8, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (spec.id === 'bluebell_pea') {
    ctx.fillStyle = spec.leafTint;
    for (const [lx, ly, rot] of [[-12, -4, -0.4], [12, -6, 0.4], [-8, -16, -0.25]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.3, ly, 10, 6, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#2E6AD1';
    for (const [bx, by] of [[-10, -2], [2, -12], [11, -3]]) {
      ctx.beginPath();
      ctx.arc(bx + sway * 0.3, by, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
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
      ctx.ellipse(bx + sway * 0.3, by, 4.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  if (spec.id === 'amber_squash') {
    ctx.fillStyle = spec.leafTint;
    for (const [lx, ly, rot] of [[-15, 2, -0.4], [15, 2, 0.4], [0, -8, 0]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.3, ly, 11, 7, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Small ribbed ochre baby gourd
    ctx.fillStyle = '#E69222';
    ctx.beginPath();
    ctx.ellipse(0, 3, 12, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7B742';
    ctx.beginPath();
    ctx.ellipse(0, 3, 5.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  // Frost Berry Stage 2: frosty shrub + ruby berry buds
  ctx.fillStyle = spec.leafTint;
  for (const [lx, ly] of [[-12, 2], [12, 2], [0, -8]]) {
    ctx.beginPath();
    ctx.arc(lx + sway * 0.3, ly, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#C92A4F';
  for (const [bx, by] of [[-9, -3], [9, -4], [0, -11], [2, 3]]) {
    ctx.beginPath();
    ctx.arc(bx + sway * 0.3, by, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawRipeHarvestStage(ctx, spec, sway, time) {
  const pulse = 0.72 + 0.28 * Math.sin(time * 4.2);
  ctx.fillStyle = `rgba(255, 224, 110, ${0.32 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(0, -4, 34, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  drawRipeSpecimen(ctx, spec, sway);
}

function drawRipeSpecimen(ctx, spec, sway) {
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;

  if (spec.id === 'sun_radish') {
    // Fanned leaves
    ctx.fillStyle = '#3D9448';
    for (const [lx, ly, rot] of [[-12, -18, -0.4], [0, -24, 0], [12, -18, 0.4]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.4, ly, 7, 13, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Scarlet globe with ivory tip
    ctx.fillStyle = '#DE3E34';
    ctx.beginPath();
    ctx.arc(0, 2, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDF4E3';
    ctx.beginPath();
    ctx.arc(0, 10, 9, 0.15, Math.PI - 0.15);
    ctx.fill();
    return;
  }

  if (spec.id === 'bluebell_pea') {
    drawMiniTrellis(ctx, 42);
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#4B9654';
    ctx.beginPath();
    ctx.ellipse(-12 + sway * 0.3, -10, 12, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(12 + sway * 0.3, -12, 12, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cobalt hanging bell pods
    ctx.fillStyle = '#2E6AD1';
    for (const [px, py] of [[-13, -4], [0, -14], [13, -2], [-4, 4]]) {
      ctx.beginPath();
      ctx.moveTo(px, py - 5);
      ctx.quadraticCurveTo(px + 8, py + 7, px + 5, py + 11);
      ctx.lineTo(px - 5, py + 11);
      ctx.quadraticCurveTo(px - 8, py + 7, px, py - 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  if (spec.id === 'saffron_crocus') {
    // Spear leaves
    ctx.fillStyle = '#3B7F50';
    for (const dx of [-15, -7, 7, 15]) {
      ctx.beginPath();
      ctx.moveTo(dx * 0.4, 14);
      ctx.lineTo(dx, -16);
      ctx.lineTo(dx * 0.4 + 4, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Royal violet petals
    ctx.fillStyle = '#8546C7';
    for (const [px, py, rot] of [[-10, -8, -0.45], [10, -8, 0.45], [0, -13, 0]]) {
      ctx.beginPath();
      ctx.ellipse(px + sway * 0.3, py, 8, 15, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Glowing golden saffron stigmas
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

  if (spec.id === 'amber_squash') {
    // Broad vine leaves
    ctx.fillStyle = '#4C853C';
    ctx.beginPath();
    ctx.ellipse(-18, 4, 11, 8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(18, 4, 11, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ribbed ochre-gold heirloom squash
    ctx.fillStyle = '#E69222';
    ctx.beginPath();
    ctx.ellipse(0, 2, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7B742';
    ctx.beginPath();
    ctx.ellipse(0, 2, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stem
    ctx.fillStyle = '#5B7A32';
    ctx.fillRect(-3, -18, 6, 8);
    ctx.strokeRect(-3, -18, 6, 8);
    return;
  }

  // Frost Berry
  ctx.fillStyle = '#4D947E';
  ctx.beginPath();
  ctx.arc(-10, -4, 13, 0, Math.PI * 2);
  ctx.arc(10, -4, 13, 0, Math.PI * 2);
  ctx.arc(0, -14, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C92A4F';
  for (const [bx, by] of [[-9, -6], [8, -8], [0, 2], [-3, -14], [10, 2]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawMiniTrellis(ctx, height) {
  ctx.strokeStyle = '#A67C52';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, 12);
  ctx.lineTo(-6, 12 - height);
  ctx.moveTo(18, 12);
  ctx.lineTo(6, 12 - height);
  ctx.moveTo(-14, 12 - height * 0.45);
  ctx.lineTo(14, 12 - height * 0.45);
  ctx.stroke();
}

function drawStagePips(ctx, plot, rect) {
  if (plot.stage >= 3) {
    ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(rect.x + rect.w - 48, rect.y + rect.h - 19, 41, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RIPE!', rect.x + rect.w - 27.5, rect.y + rect.h - 9);
    return;
  }

  for (let s = 0; s < 3; s++) {
    ctx.fillStyle = s <= plot.stage ? HUD_PARCHMENT_THEME.leafLight : '#D6CBB3';
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(rect.x + rect.w - 30 + s * 9, rect.y + rect.h - 11, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
