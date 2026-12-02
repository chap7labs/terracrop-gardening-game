import { deliverAlmanacOrder } from './almanacOrders.js';
import {
  renderWaterRipples,
  stepAnimations,
  triggerPlotSquash,
  triggerWaterRipple,
} from './animation.js';
import { createGardenAudio } from './audioGarden.js';
import { beginEndOfDay, wakeToNextDay } from './dayTransition.js';
import { CANVAS_H, CANVAS_W } from './gardenLayout.js';
import { executePlotAction, refillWateringCan, selectSeed, selectTool } from './gardenerActions.js';
import { buyGardenUpgrade } from './gardenUpgrades.js';
import { addFloatingCallout, createInitialGardenState } from './gameState.js';
import { attachGardenInputs } from './inputController.js';
import { sellAllHarvest } from './inventoryLedger.js';
import { getCourtyardPalette } from './palette.js';
import { renderPollinators, syncPollinators, updatePollinators } from './pollinators.js';
import { renderRaisedBeds } from './renderBedsAndSoil.js';
import { renderBottomDock } from './renderBottomDock.js';
import { renderCourtyardScene } from './renderCourtyard.js';
import { renderGardenerAndCallouts } from './renderGardener.js';
import { renderGardenOverlays } from './renderOverlays.js';
import { renderTopBar } from './renderTopBar.js';

export function bootTerracropGame() {
  const canvas = document.getElementById('garden-canvas');
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;

  const state = createInitialGardenState();
  syncPollinators(state);
  const audio = createGardenAudio();
  attachGardenInputs(canvas, state, audio);

  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateSimulation(state, dt);
    renderFrame(ctx, state, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.TERRACROP = {
    state,
    actions: {
      executePlotAction: (idx) => executePlotAction(state, idx, audio),
      selectTool: (id) => selectTool(state, id),
      selectSeed: (id) => selectSeed(state, id),
      refillWateringCan: (fromBarrel = false) => refillWateringCan(state, audio, fromBarrel),
      deliverAlmanacOrder: (id) => deliverAlmanacOrder(state, id, audio),
      buyGardenUpgrade: (id) => buyGardenUpgrade(state, id, audio),
      toggleDrawer: (name) => {
        state.openDrawer = state.openDrawer === name ? null : name;
      },
      syncPollinators: () => syncPollinators(state),
      beginEndOfDay: () => beginEndOfDay(state, audio),
      wakeToNextDay: () => wakeToNextDay(state, audio),
      sellAllHarvest: () => sellAllHarvest(state),
      triggerPlotSquash: (idx, intensity, duration) => triggerPlotSquash(state, idx, intensity, duration),
      triggerWaterRipple: (idx, x, y, maxR, duration) => triggerWaterRipple(state, idx, x, y, maxR, duration),
      addCallout: (text, x, y, tone) => addFloatingCallout(state, text, x, y, tone, 999),
    },
  };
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

  updatePollinators(state, dt);
  stepAnimations(state, dt);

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
  renderWaterRipples(ctx, state);
  renderPollinators(ctx, state, time);
  renderGardenerAndCallouts(ctx, state, time);
  renderTopBar(ctx, state);
  renderBottomDock(ctx, state);
  renderGardenOverlays(ctx, state);
}

bootTerracropGame();
