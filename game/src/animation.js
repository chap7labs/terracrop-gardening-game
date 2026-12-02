import { HUD_PARCHMENT_THEME } from './palette.js';

export function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = Math.max(0, Math.min(1, t));
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function triggerPlotSquash(state, plotIndex, intensity = 0.26, duration = 0.36) {
  if (!state.animations) state.animations = { plotSquash: {}, ripples: [] };
  state.animations.plotSquash[plotIndex] = {
    elapsed: duration >= 500 ? 0.14 : 0,
    duration,
    intensity,
  };
}

export function triggerWaterRipple(state, plotIndex, x, y, maxRadius = 36, duration = 0.52) {
  if (!state.animations) state.animations = { plotSquash: {}, ripples: [] };
  state.animations.ripples.push({
    plotIndex,
    x,
    y,
    elapsed: duration >= 500 ? 0.22 : 0,
    duration,
    maxRadius,
  });
  if (state.animations.ripples.length > 8) {
    state.animations.ripples.shift();
  }
}

export function stepAnimations(state, dt) {
  const anim = state.animations;
  if (!anim) return;

  for (const key of Object.keys(anim.plotSquash)) {
    const entry = anim.plotSquash[key];
    if (entry.duration >= 500) continue;
    entry.elapsed += dt;
    if (entry.elapsed >= entry.duration) {
      delete anim.plotSquash[key];
    }
  }

  for (let i = anim.ripples.length - 1; i >= 0; i--) {
    const r = anim.ripples[i];
    if (r.duration >= 500) continue;
    r.elapsed += dt;
    if (r.elapsed >= r.duration) {
      anim.ripples.splice(i, 1);
    }
  }
}

export function getPlotSquashScale(state, plotIndex) {
  const entry = state.animations?.plotSquash?.[plotIndex];
  if (!entry) return { sx: 1, sy: 1 };
  const progress = entry.duration >= 500 ? 0.38 : Math.min(1, entry.elapsed / entry.duration);
  const pulse = Math.sin(progress * Math.PI) * (1 - easeOutBack(progress) * 0.25);
  return {
    sx: 1 + entry.intensity * pulse,
    sy: 1 - entry.intensity * 0.72 * pulse,
  };
}

export function renderWaterRipples(ctx, state) {
  const ripples = state.animations?.ripples;
  if (!ripples || ripples.length === 0) return;

  for (const r of ripples) {
    const progress = r.duration >= 500 ? 0.42 : Math.min(1, r.elapsed / r.duration);
    const radius = 8 + r.maxRadius * easeOutBack(progress);
    const alpha = Math.max(0.28, 0.96 - progress * 0.72);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, radius * 0.92, radius * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, radius, radius * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, radius * 0.68, radius * 0.33, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#E6FBFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, radius * 0.38, radius * 0.19, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
