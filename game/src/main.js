import { createGardenAudio } from './audioGarden.js';
import { CANVAS_H, CANVAS_W } from './gardenLayout.js';
import { createInitialGardenState } from './gameState.js';
import { attachGardenInputs } from './inputController.js';
import { getCourtyardPalette } from './palette.js';
import { renderRaisedBeds } from './renderBedsAndSoil.js';
import { renderCourtyardScene } from './renderCourtyard.js';
import { renderGardenerAndCallouts } from './renderGardener.js';
import { renderGardenHud } from './renderHud.js';
import { renderGardenOverlays } from './renderOverlays.js';
import { applyShowcaseScene } from './showcase.js';

export function bootTerracropGame() {
  const canvas = document.getElementById('garden-canvas');
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;

  const state = createInitialGardenState();
  const audio = createGardenAudio();
  attachGardenInputs(canvas, state, audio);

  const params = new URLSearchParams(window.location.search);
  const scene = params.get('scene');
  if (scene) {
    applyShowcaseScene(state, scene);
  }

  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateSimulation(state, dt);
    renderFrame(ctx, state, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.__TERRACROP__ = { state, applyShowcaseScene };
  return state;
}

export function updateSimulation(state, dt) {
  const g = state.gardener;
  g.x += (g.targetX - g.x) * Math.min(1, dt * 10);
  g.y += (g.targetY - g.y) * Math.min(1, dt * 10);
  if (g.pourTimer > 0 && g.pourTimer < 500) {
    g.pourTimer = Math.max(0, g.pourTimer - dt);
  }
  if (g.actionBob > 0) {
    g.actionBob = Math.max(0, g.actionBob - dt * 2.5);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.callouts.length - 1; i >= 0; i--) {
    const c = state.callouts[i];
    if (c.life < 500) {
      c.life -= dt;
      c.y -= dt * 8;
      if (c.life <= 0) state.callouts.splice(i, 1);
    }
  }
}

export function renderFrame(ctx, state, time) {
  const palette = getCourtyardPalette(state);
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  renderCourtyardScene(ctx, state, palette, time);
  renderRaisedBeds(ctx, state, palette, time);
  renderGardenerAndCallouts(ctx, state, time);
  renderGardenHud(ctx, state);
  renderGardenOverlays(ctx, state);
}

bootTerracropGame();
