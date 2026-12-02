import { getCropSpec } from './cropCatalog.js';
import { getPlotRect, WELL_RECT } from './gardenLayout.js';
import { addFloatingCallout, setGardenerTargetPlot, spawnParticles } from './gameState.js';
import { buyCompostBag, buySeedPacket, getEffectiveSellPrice, recordHarvest } from './inventoryLedger.js';
import { compostSoilTile, FERTILITY, MOISTURE, settleCropHarvestSoil, waterSoilTile } from './soilCarryover.js';

export function selectTool(state, toolId) {
  state.activeTool = toolId;
}

export function selectSeed(state, cropId) {
  state.selectedSeed = cropId;
  state.activeTool = 'seed';
}

export function refillWateringCan(state, audio) {
  state.inventory.water = state.inventory.maxWater;
  state.activeTool = 'water';
  state.gardener.targetX = WELL_RECT.x + WELL_RECT.w + 26;
  state.gardener.targetY = WELL_RECT.y + WELL_RECT.h * 0.65;
  state.gardener.facing = -1;
  spawnParticles(state, WELL_RECT.x + WELL_RECT.w * 0.5, WELL_RECT.y + 42, 'water', 14);
  addFloatingCallout(state, 'CAN REFILLED 8/8', WELL_RECT.x + 122, WELL_RECT.y + 18, 'teal');
  if (audio) audio.playSplash();
}

export function executePlotAction(state, plotIndex, audio) {
  const plot = state.plots[plotIndex];
  if (!plot) return false;
  state.cursorPlot = plotIndex;
  setGardenerTargetPlot(state, plotIndex);
  const rect = getPlotRect(plotIndex);
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.52;

  if (plot.cropId && plot.stage >= 3 && (state.activeTool === 'harvest' || state.activeTool === 'seed')) {
    return harvestMaturePlot(state, plot, cx, cy, audio);
  }
  if (state.activeTool === 'water') {
    return waterPlotWithCan(state, plot, cx, cy, audio);
  }
  if (state.activeTool === 'compost') {
    return compostPlot(state, plot, cx, cy, audio);
  }
  if (state.activeTool === 'harvest') {
    if (plot.cropId && plot.stage >= 3) {
      return harvestMaturePlot(state, plot, cx, cy, audio);
    }
    return false;
  }
  if (state.activeTool === 'seed') {
    return plantSeedOnPlot(state, plot, cx, cy, audio);
  }
  return false;
}

export function plantSeedOnPlot(state, plot, cx, cy, audio) {
  if (plot.cropId) return false;
  const cropId = state.selectedSeed;
  if ((state.inventory.seeds[cropId] ?? 0) <= 0) {
    if (!buySeedPacket(state.inventory, cropId, 1)) {
      addFloatingCallout(state, 'NEED COINS!', cx, cy - 26, 'terracotta', 1.4);
      return false;
    }
  }
  state.inventory.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.stage = 0;
  plot.growthPoints = 0;
  state.gardener.actionBob = 0.25;
  spawnParticles(state, cx, cy, 'soil', 10);
  if (audio) audio.playPlant();
  return true;
}

export function waterPlotWithCan(state, plot, cx, cy, audio) {
  if (state.inventory.water <= 0) {
    addFloatingCallout(state, 'REFILL AT WELL!', cx, cy - 30, 'teal', 1.6);
    return false;
  }
  state.inventory.water -= 1;
  const res = waterSoilTile(plot);
  state.gardener.pourTimer = 0.65;
  spawnParticles(state, cx, cy, 'water', 16);
  if (res.next === MOISTURE.SOAKED) {
    addFloatingCallout(state, `SPLASH! CARRIES TO DAY ${state.day + 1}`, cx, cy - 34, 'teal', 2.0);
  } else {
    addFloatingCallout(state, 'WATERED!', cx, cy - 30, 'teal', 1.2);
  }
  if (audio) audio.playSplash();
  return true;
}

export function compostPlot(state, plot, cx, cy, audio) {
  if (plot.fertility === FERTILITY.RICH) return false;
  if (state.inventory.compost <= 0) {
    if (!buyCompostBag(state.inventory)) {
      addFloatingCallout(state, 'NEED 14g COMPOST', cx, cy - 26, 'gold', 1.5);
      return false;
    }
  }
  state.inventory.compost -= 1;
  compostSoilTile(plot);
  state.gardener.actionBob = 0.3;
  spawnParticles(state, cx, cy, 'compost', 12);
  addFloatingCallout(state, 'SOIL ★★★ RICH!', cx, cy - 32, 'gold', 1.8);
  if (audio) audio.playPlant();
  return true;
}

export function harvestMaturePlot(state, plot, cx, cy, audio) {
  const spec = getCropSpec(plot.cropId);
  if (!spec || plot.stage < 3) return false;
  let yieldUnits = 1;
  if (spec.richYieldMultiplier > 1 && plot.fertility === FERTILITY.RICH) {
    yieldUnits = spec.richYieldMultiplier;
  }
  recordHarvest(state.inventory, spec.id, yieldUnits);
  const marketValue = yieldUnits * getEffectiveSellPrice(spec.id, state.season, state.day, state.weather);
  state.dailyHarvestedCount += yieldUnits;
  state.totalHarvested += yieldUnits;
  state.gardener.actionBob = 0.35;
  settleCropHarvestSoil(plot, spec);

  if (spec.multiHarvest) {
    plot.stage = spec.regrowStage;
    plot.growthPoints = Math.max(1, spec.daysToMature - 1);
  } else {
    plot.cropId = null;
    plot.stage = 0;
    plot.growthPoints = 0;
  }
  spawnParticles(state, cx, cy, 'harvest', 16);
  addFloatingCallout(state, `HARVEST +${marketValue}g!`, cx, cy - 36, 'gold', 2.0);
  if (audio) audio.playHarvest();
  return true;
}
