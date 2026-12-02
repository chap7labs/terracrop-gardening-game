import { getCropSpec } from './cropCatalog.js';
import { HUD_PARCHMENT_THEME } from './palette.js';

export function renderPlotCrop(ctx, plot, rect, time, squash = null) {
  const spec = getCropSpec(plot.cropId);
  if (!spec) return;
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.53;
  const sway = plot.wilted ? 0 : Math.sin(time * 2.2 + plot.index * 0.9) * (plot.stage >= 2 ? 2.1 : 0.7);
  const scale = plot.inGlasshouse ? 1.04 : 1.28;
  const sx = squash?.sx ?? 1;
  const sy = squash?.sy ?? 1;

  ctx.save();
  ctx.translate(cx + sway * 0.35, cy);
  ctx.scale(scale * sx, scale * sy);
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
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#8E7936';
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.quadraticCurveTo(7, -5, 16, 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(-11, 4, 10, 5, 0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(12, 6, 10, 5, -0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = spec.accent;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.arc(14, 7, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.stroke();

  // Prominent bright cyan droplet urgency icon
  ctx.fillStyle = '#5CE1E6';
  ctx.beginPath();
  ctx.moveTo(-13, -18);
  ctx.quadraticCurveTo(-6.5, -8, -13, -3);
  ctx.quadraticCurveTo(-19.5, -8, -13, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawSeedMound(ctx, spec) {
  ctx.fillStyle = '#6A4226';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(0, 10, 21, 9, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = spec.accent;
  for (const sx of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.ellipse(sx, 2, 3.6, 2.4, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawSproutStage(ctx, spec, sway) {
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.9;
  ctx.fillStyle = spec.leafTint;

  ctx.beginPath();
  ctx.moveTo(0, 11);
  ctx.quadraticCurveTo(sway * 0.5, 0, 0, -9);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(-9 + sway * 0.3, -7, 9.5, 5.2, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(9 + sway * 0.3, -7, 9.5, 5.2, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawLeafyBudStage(ctx, spec, sway) {
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.7;
  ctx.fillStyle = spec.leafTint;

  if (spec.id === 'snap_pea') {
    ctx.strokeStyle = '#8C5E35';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(0, -19);
    ctx.lineTo(12, 12);
    ctx.stroke();
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.6;
    for (const [lx, ly] of [[-7, 0], [6, -5], [-3, -10]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.3, ly, 6.5, 4.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(4, -12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  for (const [lx, ly, rot] of [[-12, -8, -0.4], [0, -14, 0], [12, -8, 0.4]]) {
    ctx.beginPath();
    ctx.ellipse(lx + sway * 0.3, ly, 7.5, 11, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = spec.accent;
  ctx.beginPath();
  ctx.arc(sway * 0.2, -6, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawRipeHarvestStage(ctx, spec, sway, time) {
  const pulse = 0.72 + 0.28 * Math.sin(time * 4.2);
  ctx.fillStyle = spec.id === 'star_orchid'
    ? `rgba(125, 200, 255, ${0.42 * pulse})`
    : `rgba(255, 224, 110, ${0.34 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(0, -3, 32, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  drawRipeSpecimen(ctx, spec, sway);
}

function drawRipeSpecimen(ctx, spec, sway) {
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.7;

  if (spec.id === 'sun_radish') {
    ctx.fillStyle = '#3D9448';
    for (const [lx, ly, rot] of [[-13, -16, -0.45], [0, -21, 0], [13, -16, 0.45]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.4, ly, 7, 12.5, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#DE3E34';
    ctx.beginPath();
    ctx.arc(0, 1, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDF4E3';
    ctx.beginPath();
    ctx.arc(0, 9, 8.5, 0.15, Math.PI - 0.15);
    ctx.fill();
    return;
  }

  if (spec.id === 'snap_pea') {
    // Miniature wooden A-frame trellis
    ctx.strokeStyle = '#8A562C';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-14, 13);
    ctx.lineTo(0, -22);
    ctx.lineTo(14, 13);
    ctx.moveTo(-9, -2);
    ctx.lineTo(9, -2);
    ctx.stroke();

    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#49B64E';
    for (const [px, py, rot] of [[-10, -3, 0.2], [0, -10, -0.1], [10, -2, -0.2], [-4, 5, 0.15], [6, 5, -0.15]]) {
      ctx.beginPath();
      ctx.ellipse(px + sway * 0.25, py, 4.2, 10, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#A7F3D0';
    for (const bx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.arc(bx, -7, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (spec.id === 'sun_tulip') {
    ctx.fillStyle = '#489652';
    for (const [lx, ly, rot] of [[-13, 0, -0.4], [13, 0, 0.4]]) {
      ctx.beginPath();
      ctx.ellipse(lx + sway * 0.3, ly, 6.5, 15, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    for (const [tx, ty] of [[-9, -10], [9, -10], [0, -15]]) {
      ctx.fillStyle = '#F58426';
      ctx.beginPath();
      ctx.moveTo(tx - 8, ty - 6);
      ctx.quadraticCurveTo(tx, ty + 13, tx + 8, ty - 6);
      ctx.lineTo(tx + 4, ty - 2);
      ctx.lineTo(tx, ty - 8);
      ctx.lineTo(tx - 4, ty - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  if (spec.id === 'sea_saffron') {
    ctx.fillStyle = '#3B7F50';
    for (const dx of [-15, -7, 7, 15]) {
      ctx.beginPath();
      ctx.moveTo(dx * 0.4, 12);
      ctx.lineTo(dx, -15);
      ctx.lineTo(dx * 0.4 + 4, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#8546C7';
    for (const [px, py, rot] of [[-9, -7, -0.45], [9, -7, 0.45], [0, -12, 0]]) {
      ctx.beginPath();
      ctx.ellipse(px + sway * 0.3, py, 8, 14.5, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = '#FFB703';
    ctx.lineWidth = 2.8;
    for (const sx of [-5, 0, 5]) {
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.quadraticCurveTo(sx, -19, sx * 1.4, -23);
      ctx.stroke();
    }
    return;
  }

  if (spec.id === 'honey_melon') {
    ctx.fillStyle = '#458A48';
    ctx.beginPath();
    ctx.ellipse(-18, 3, 11, 7.5, -0.35, 0, Math.PI * 2);
    ctx.ellipse(18, 3, 11, 7.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F2C94C';
    ctx.beginPath();
    ctx.ellipse(0, 1, 19, 14.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#3E7E3A';
    ctx.lineWidth = 2.2;
    for (const sx of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.moveTo(sx, -12);
      ctx.quadraticCurveTo(sx * 1.2, 1, sx, 14);
      ctx.stroke();
    }
    return;
  }

  if (spec.id === 'moon_pumpkin') {
    ctx.fillStyle = '#4C853C';
    ctx.beginPath();
    ctx.ellipse(-18, 4, 11, 7.5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(18, 4, 11, 7.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#E68E1E';
    ctx.beginPath();
    ctx.ellipse(0, 2, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7B742';
    ctx.beginPath();
    ctx.ellipse(0, 2, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5B7A32';
    ctx.fillRect(-3.5, -17, 7, 7);
    ctx.strokeRect(-3.5, -17, 7, 7);
    return;
  }

  if (spec.id === 'star_orchid') {
    ctx.fillStyle = '#2E7D6B';
    for (const [lx, ly, rot] of [[-13, 4, -0.5], [13, 4, 0.5]]) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 6.5, 13, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#3A8BF0';
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5 - Math.PI * 0.5;
      ctx.save();
      ctx.translate(Math.cos(a) * 10 + sway * 0.3, -9 + Math.sin(a) * 10);
      ctx.rotate(a + Math.PI * 0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(sway * 0.3, -9, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  // Frost Berry
  ctx.fillStyle = '#4D947E';
  ctx.beginPath();
  ctx.arc(-9, -4, 12.5, 0, Math.PI * 2);
  ctx.arc(9, -4, 12.5, 0, Math.PI * 2);
  ctx.arc(0, -13, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C92A4F';
  for (const [bx, by] of [[-8, -6], [8, -7], [0, 2], [-3, -13], [9, 2], [-11, 2]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
