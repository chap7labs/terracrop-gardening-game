import { getPlotSynergyBonus } from './companionSynergy.js';
import { getCropSpec } from './cropCatalog.js';
import { getPlotRect, RAIN_BARREL_RECT, WELL_RECT } from './gardenLayout.js';
import { hasUpgrade } from './gardenUpgrades.js';
import { addFloatingCallout, setGardenerTargetPlot, spawnParticles } from './gameState.js';
import { buyCompostBag, buySeedPacket, getEffectiveSellPrice, recordHarvest } from './inventoryLedger.js';
import { compostSoilTile, FERTILITY, MOISTURE, settleCropHarvestSoil, waterSoilTile } from './soilCarryover.js';

export function selectTool(state, toolId) {
  state.activeTool = toolId;
  state.gardener.pose =
    toolId === 'water' ? 'pouring' : toolId === 'harvest' ? 'harvesting' : 'idle';
}

export function selectSeed(state, cropId) {
  state.selectedSeed = cropId;
  state.activeTool = 'seed';
  state.gardener.pose = 'planting';
}

export function refillWateringCan(state, audio, fromBarrel = false) {
  const needed = state.inventory.maxWater - state.inventory.water;
  if (fromBarrel) {
    if (state.inventory.rainBarrel <= 0) {
      addFloatingCallout(state, 'BARREL EMPTY!', RAIN_BARREL_RECT.x - 40, RAIN_BARREL_RECT.y + 16, 'teal', 1.5);
      return false;
    }
    const draw = Math.min(Math.max(1, needed), state.inventory.rainBarrel);
    state.inventory.rainBarrel -= draw;
    state.inventory.water = Math.min(state.inventory.maxWater, state.inventory.water + draw);
    state.gardener.targetX = RAIN_BARREL_RECT.x - 32;
    state.gardener.targetY = RAIN_BARREL_RECT.y + 62;
    state.gardener.facing = 1;
    addFloatingCallout(state, `BARREL -> ${state.inventory.water}/${state.inventory.maxWater}`, RAIN_BARREL_RECT.x - 56, RAIN_BARREL_RECT.y + 12, 'teal');
  } else {
    state.inventory.water = state.inventory.maxWater;
    state.gardener.targetX = WELL_RECT.x - 32;
    state.gardener.targetY = WELL_RECT.y + 66;
    state.gardener.facing = 1;
    addFloatingCallout(state, `CAN REFILLED ${state.inventory.maxWater}/${state.inventory.maxWater}`, WELL_RECT.x - 62, WELL_RECT.y + 12, 'teal');
  }
  state.activeTool = 'water';
  state.gardener.pose = 'pouring';
  spawnParticles(state, WELL_RECT.x + 36, WELL_RECT.y + 42, 'water', 14);
  if (audio) audio.playSplash();
  return true;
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
    return plot.cropId && plot.stage >= 3 ? harvestMaturePlot(state, plot, cx, cy, audio) : false;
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
  plot.wilted = false;
  plot.dryStreak = 0;
  state.gardener.pose = 'planting';
  state.gardener.pourTimer = 0.45;
  state.gardener.actionBob = 0.25;
  spawnParticles(state, cx, cy, 'soil', 10);
  if (audio) audio.playPlant();
  return true;
}

export function waterPlotWithCan(state, plot, cx, cy, audio) {
  if (state.inventory.water <= 0) {
    addFloatingCallout(state, 'REFILL AT WELL!', cx, cy - 30, 'teal', 1.6);
    state.gardener.pose = 'alert';
    return false;
  }
  state.inventory.water -= 1;
  const res = waterSoilTile(plot);
  state.gardener.pose = 'pouring';
  state.gardener.pourTimer = 0.65;
  spawnParticles(state, cx, cy, 'water', 16);

  // Big Copper Can splash radius waters right-adjacent tile in same bed
  if (hasUpgrade(state, 'big_can') && (plot.index % 3) < 2) {
    const neighbor = state.plots[plot.index + 1];
    if (neighbor) waterSoilTile(neighbor);
  }

  if (res.wasWilted) {
    addFloatingCallout(state, 'REVIVED!', cx, cy - 34, 'teal', 1.9);
  } else if (res.next === MOISTURE.SOAKED) {
    addFloatingCallout(state, `SPLASH! CARRIES TO D${state.day + 1}`, cx, cy - 34, 'teal', 2.0);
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
  if (hasUpgrade(state, 'rich_compost') && (plot.index % 3) < 2) {
    const neighbor = state.plots[plot.index + 1];
    if (neighbor) compostSoilTile(neighbor);
  }
  state.gardener.actionBob = 0.3;
  spawnParticles(state, cx, cy, 'compost', 12);
  addFloatingCallout(state, 'SOIL ★★★ 2x!', cx, cy - 32, 'gold', 1.8);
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
  const syn = getPlotSynergyBonus(state.plots, plot.index);
  const baseUnitVal = getEffectiveSellPrice(spec.id, state.season, state.day, state.weather);
  const marketValue = Math.round(yieldUnits * baseUnitVal * syn.multiplier);
  if (syn.multiplier > 1) {
    const bonusCoins = Math.max(1, marketValue - yieldUnits * baseUnitVal);
    state.inventory.coins += bonusCoins;
    state.dailyEarned += bonusCoins;
    if (state.seasonEarnings) {
      state.seasonEarnings[state.season] = (state.seasonEarnings[state.season] ?? 0) + bonusCoins;
    }
    state.synergiesTriggered = (state.synergiesTriggered ?? 0) + 1;
  }
  state.dailyHarvestedCount += yieldUnits;
  state.totalHarvested += yieldUnits;
  state.gardener.pose = 'harvesting';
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
  plot.wilted = false;
  plot.dryStreak = 0;
  spawnParticles(state, cx, cy, 'harvest', 16);
  const label = syn.label ? `HARVEST +${marketValue}g (${syn.label})` : `HARVEST +${marketValue}g!`;
  addFloatingCallout(state, label, cx, cy - 36, 'gold', 2.0);
  if (audio) audio.playHarvest();
  return true;
}
