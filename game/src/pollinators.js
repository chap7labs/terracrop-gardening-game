import { getCropSpec } from './cropCatalog.js';
import { getPlotRect } from './gardenLayout.js';
import { HUD_PARCHMENT_THEME } from './palette.js';

export function syncPollinators(state) {
  const sources = [];
  const targets = [];

  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    if (!plot || !plot.cropId || plot.wilted) continue;
    const spec = getCropSpec(plot.cropId);
    if (!spec) continue;
    if (spec.attractsBees && plot.stage >= 2) {
      sources.push(i);
    } else if (!plot.pollinated) {
      targets.push(i);
    }
  }

  if (sources.length === 0 || targets.length === 0) {
    state.pollinators = [];
    return state.pollinators;
  }

  const desiredCount = Math.min(4, Math.max(sources.length, Math.min(targets.length, 3)));
  const bees = [];
  for (let b = 0; b < desiredCount; b++) {
    const sourceIdx = sources[b % sources.length];
    const targetIdx = targets[(b * 3 + 1) % targets.length];
    const prev = state.pollinators[b];
    bees.push({
      id: b,
      sourceIdx,
      targetIdx,
      t: prev ? prev.t : (b * 0.27) % 1,
      speed: 0.22 + (b % 2) * 0.05,
      arcHeight: 38 + (b % 3) * 14,
    });
  }
  state.pollinators = bees;
  return bees;
}

export function updatePollinators(state, dt) {
  if (!state.pollinators || state.pollinators.length === 0) return;
  for (const bee of state.pollinators) {
    bee.t += dt * bee.speed;
    if (bee.t >= 1) {
      const target = state.plots[bee.targetIdx];
      if (target && target.cropId && !target.wilted) {
        target.pollinated = true;
      }
      bee.t = 0;
    }
  }
}

function sampleBeeArc(bee, progress) {
  const sRect = getPlotRect(bee.sourceIdx);
  const tRect = getPlotRect(bee.targetIdx);
  const sx = sRect.x + sRect.w * 0.5;
  const sy = sRect.y + sRect.h * 0.42;
  const tx = tRect.x + tRect.w * 0.5;
  const ty = tRect.y + tRect.h * 0.42;
  const cx = (sx + tx) * 0.5;
  const cy = Math.min(sy, ty) - bee.arcHeight;
  const inv = 1 - progress;
  const x = inv * inv * sx + 2 * inv * progress * cx + progress * progress * tx;
  const y = inv * inv * sy + 2 * inv * progress * cy + progress * progress * ty;
  return { sx, sy, cx, cy, tx, ty, x, y };
}

export function renderPollinators(ctx, state, time) {
  if (!state.pollinators || state.pollinators.length === 0) return;

  for (const bee of state.pollinators) {
    const pos = sampleBeeArc(bee, bee.t);

    // Dotted golden pollination arc trail
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 184, 0, 0.72)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(pos.sx, pos.sy);
    ctx.quadraticCurveTo(pos.cx, pos.cy, pos.tx, pos.ty);
    ctx.stroke();
    ctx.restore();

    // Bumblebee sprite
    const flutter = Math.sin(time * 28 + bee.id * 2) * 2.2;
    ctx.save();
    ctx.translate(pos.x, pos.y + Math.sin(time * 6 + bee.id) * 2);

    // Subtle pollen aura
    ctx.fillStyle = 'rgba(255, 224, 96, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    // Translucent wings
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-3, -5 - flutter * 0.3, 4.5, 3, -0.4, 0, Math.PI * 2);
    ctx.ellipse(3, -5 + flutter * 0.3, 4.5, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Golden-striped body
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.fillRect(-3, -4.5, 2.2, 9);
    ctx.fillRect(1.2, -4.5, 2.2, 9);

    ctx.restore();
  }
}
