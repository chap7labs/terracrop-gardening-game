import { getPlotRect } from './gardenLayout.js';
import { addFloatingCallout } from './gameState.js';
import { FERTILITY, MOISTURE } from './soilCarryover.js';

export function applyShowcaseScene(state, sceneName) {
  if (sceneName === 'cover') {
    setupCoverSpringWatering(state);
  } else if (sceneName === 'title') {
    setupTitleDay1(state);
  } else if (sceneName === 'autumn') {
    setupAutumnHarvest(state);
  } else if (sceneName === 'dayend') {
    setupDayEndLedger(state);
  }
}

function setPlot(state, idx, cropId, stage, moisture, fertility) {
  const p = state.plots[idx];
  p.cropId = cropId;
  p.stage = stage;
  p.growthPoints = stage;
  p.moisture = moisture;
  p.fertility = fertility;
}

function setupCoverSpringWatering(state) {
  state.phase = 'playing';
  state.season = 'spring';
  state.day = 4;
  state.weather = 'SUN';
  state.activeTool = 'water';
  state.selectedSeed = 'bluebell_pea';
  state.inventory.coins = 245;
  state.inventory.water = 6;
  state.inventory.compost = 3;
  state.inventory.seeds = { sun_radish: 5, bluebell_pea: 4, saffron_crocus: 3, amber_squash: 2, frost_berry: 2 };
  state.inventory.harvest = { sun_radish: 4, bluebell_pea: 2, saffron_crocus: 1, amber_squash: 0, frost_berry: 1 };

  // Bed I: Radishes & Peas across all 4 stages
  setPlot(state, 0, 'sun_radish', 3, MOISTURE.DAMP, FERTILITY.RICH);
  setPlot(state, 1, 'sun_radish', 3, MOISTURE.DAMP, FERTILITY.BALANCED);
  setPlot(state, 2, 'sun_radish', 2, MOISTURE.SOAKED, FERTILITY.BALANCED);
  setPlot(state, 3, 'bluebell_pea', 3, MOISTURE.SOAKED, FERTILITY.RICH);
  setPlot(state, 4, 'bluebell_pea', 2, MOISTURE.DAMP, FERTILITY.BALANCED);
  setPlot(state, 5, 'bluebell_pea', 1, MOISTURE.DRY, FERTILITY.BALANCED);

  // Bed II: Saffron & Active Watering Showcase
  setPlot(state, 6, 'saffron_crocus', 3, MOISTURE.DAMP, FERTILITY.RICH);
  setPlot(state, 7, 'saffron_crocus', 2, MOISTURE.SOAKED, FERTILITY.RICH);
  setPlot(state, 8, 'amber_squash', 1, MOISTURE.SOAKED, FERTILITY.BALANCED);
  setPlot(state, 9, 'bluebell_pea', 2, MOISTURE.SOAKED, FERTILITY.RICH);
  setPlot(state, 10, 'sun_radish', 0, MOISTURE.DAMP, FERTILITY.BALANCED);
  setPlot(state, 11, 'frost_berry', 1, MOISTURE.DRY, FERTILITY.BALANCED);

  // Bed III: Mixed sprouts, buds, ripe squash
  setPlot(state, 12, 'amber_squash', 2, MOISTURE.DAMP, FERTILITY.RICH);
  setPlot(state, 13, 'amber_squash', 1, MOISTURE.DRY, FERTILITY.BALANCED);
  setPlot(state, 14, 'sun_radish', 3, MOISTURE.DAMP, FERTILITY.BALANCED);
  setPlot(state, 15, 'frost_berry', 2, MOISTURE.SOAKED, FERTILITY.BALANCED);
  setPlot(state, 16, 'saffron_crocus', 1, MOISTURE.DAMP, FERTILITY.RICH);
  setPlot(state, 17, 'bluebell_pea', 0, MOISTURE.DRY, FERTILITY.BALANCED);

  // Bed IV: Mixed rich soil & mature specimens
  setPlot(state, 18, 'frost_berry', 3, MOISTURE.DAMP, FERTILITY.RICH);
  setPlot(state, 19, 'saffron_crocus', 2, MOISTURE.DAMP, FERTILITY.RICH);
  setPlot(state, 20, 'sun_radish', 1, MOISTURE.DRY, FERTILITY.BALANCED);
  setPlot(state, 21, 'bluebell_pea', 3, MOISTURE.DAMP, FERTILITY.BALANCED);
  setPlot(state, 22, 'amber_squash', 0, MOISTURE.DAMP, FERTILITY.BALANCED);
  setPlot(state, 23, 'frost_berry', 2, MOISTURE.SOAKED, FERTILITY.RICH);

  // Position gardener cleanly in center walkway pouring onto Bed II plot 9
  const target = getPlotRect(9);
  state.cursorPlot = 9;
  state.gardener.x = target.x - 42;
  state.gardener.y = target.y + 44;
  state.gardener.targetX = state.gardener.x;
  state.gardener.targetY = state.gardener.y;
  state.gardener.facing = 1;
  state.gardener.pourTimer = 999;

  state.callouts = [];
  addFloatingCallout(state, 'SPLASH! CARRIES TO DAY 5', target.x + 84, target.y + 6, 'teal', 999);
  const p1 = getPlotRect(1);
  addFloatingCallout(state, 'HARVEST +48g!', p1.x + 68, p1.y + 8, 'gold', 999);
  const p7 = getPlotRect(7);
  addFloatingCallout(state, 'SOIL ★★★ 2x', p7.x + 70, p7.y + 8, 'parchment', 999);
}

function setupTitleDay1(state) {
  state.phase = 'title';
  state.season = 'spring';
  state.day = 1;
  state.weather = 'SUN';
  state.activeTool = 'seed';
  state.selectedSeed = 'sun_radish';
  state.inventory.coins = 95;
  state.inventory.water = 8;

  const day1Plan = [
    ['sun_radish', 1, MOISTURE.DAMP, FERTILITY.RICH],
    ['sun_radish', 0, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['bluebell_pea', 1, MOISTURE.SOAKED, FERTILITY.BALANCED],
    ['bluebell_pea', 0, MOISTURE.DAMP, FERTILITY.RICH],
    ['saffron_crocus', 0, MOISTURE.DRY, FERTILITY.BALANCED],
    null,
    ['amber_squash', 0, MOISTURE.DAMP, FERTILITY.RICH],
    ['bluebell_pea', 1, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['sun_radish', 1, MOISTURE.SOAKED, FERTILITY.BALANCED],
    ['frost_berry', 0, MOISTURE.DAMP, FERTILITY.BALANCED],
    null,
    ['saffron_crocus', 0, MOISTURE.DRY, FERTILITY.RICH],
    ['sun_radish', 1, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['sun_radish', 0, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['bluebell_pea', 1, MOISTURE.SOAKED, FERTILITY.RICH],
    ['sun_radish', 0, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['amber_squash', 0, MOISTURE.DRY, FERTILITY.BALANCED],
    null,
    ['amber_squash', 0, MOISTURE.DAMP, FERTILITY.RICH],
    ['saffron_crocus', 1, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['frost_berry', 0, MOISTURE.DRY, FERTILITY.BALANCED],
    ['bluebell_pea', 1, MOISTURE.DAMP, FERTILITY.BALANCED],
    null,
    ['sun_radish', 1, MOISTURE.SOAKED, FERTILITY.BALANCED],
  ];
  for (let i = 0; i < 24; i++) {
    const item = day1Plan[i];
    if (item) {
      setPlot(state, i, item[0], item[1], item[2], item[3]);
    } else {
      state.plots[i].cropId = null;
      state.plots[i].stage = 0;
      state.plots[i].moisture = i % 2 === 0 ? MOISTURE.DAMP : MOISTURE.DRY;
      state.plots[i].fertility = FERTILITY.BALANCED;
    }
  }

  const target = getPlotRect(15);
  state.cursorPlot = 15;
  state.gardener.x = target.x - 42;
  state.gardener.y = target.y + 44;
  state.gardener.targetX = state.gardener.x;
  state.gardener.targetY = state.gardener.y;
  state.gardener.facing = 1;
  state.gardener.pourTimer = 999;
  state.callouts = [];
  addFloatingCallout(state, 'PLANTED 1d–4d!', target.x + 68, target.y + 8, 'parchment', 999);
}

function setupAutumnHarvest(state) {
  state.phase = 'playing';
  state.season = 'autumn';
  state.day = 6;
  state.weather = 'BREEZE';
  state.activeTool = 'water';
  state.selectedSeed = 'amber_squash';
  state.inventory.coins = 410;
  state.inventory.water = 5;
  state.inventory.compost = 4;
  state.inventory.seeds = { sun_radish: 3, bluebell_pea: 2, saffron_crocus: 4, amber_squash: 5, frost_berry: 4 };
  state.inventory.harvest = { sun_radish: 2, bluebell_pea: 1, saffron_crocus: 3, amber_squash: 4, frost_berry: 3 };

  const layout = [
    ['amber_squash', 3, MOISTURE.DAMP, FERTILITY.RICH],
    ['amber_squash', 3, MOISTURE.SOAKED, FERTILITY.RICH],
    ['saffron_crocus', 3, MOISTURE.DAMP, FERTILITY.RICH],
    ['frost_berry', 3, MOISTURE.SOAKED, FERTILITY.BALANCED],
    ['amber_squash', 2, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['saffron_crocus', 3, MOISTURE.DAMP, FERTILITY.RICH],
    ['frost_berry', 3, MOISTURE.DAMP, FERTILITY.RICH],
    ['amber_squash', 3, MOISTURE.SOAKED, FERTILITY.RICH],
    ['saffron_crocus', 2, MOISTURE.SOAKED, FERTILITY.RICH],
    ['frost_berry', 3, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['amber_squash', 3, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['sun_radish', 3, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['amber_squash', 3, MOISTURE.SOAKED, FERTILITY.RICH],
    ['frost_berry', 3, MOISTURE.DAMP, FERTILITY.RICH],
    ['saffron_crocus', 3, MOISTURE.DAMP, FERTILITY.RICH],
    ['amber_squash', 2, MOISTURE.SOAKED, FERTILITY.BALANCED],
    ['frost_berry', 2, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['saffron_crocus', 3, MOISTURE.SOAKED, FERTILITY.RICH],
    ['amber_squash', 3, MOISTURE.DAMP, FERTILITY.RICH],
    ['frost_berry', 3, MOISTURE.SOAKED, FERTILITY.RICH],
    ['saffron_crocus', 3, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['amber_squash', 3, MOISTURE.SOAKED, FERTILITY.RICH],
    ['frost_berry', 3, MOISTURE.DAMP, FERTILITY.BALANCED],
    ['sun_radish', 3, MOISTURE.DAMP, FERTILITY.BALANCED],
  ];
  for (let i = 0; i < 24; i++) {
    const [cid, stg, moist, fert] = layout[i];
    setPlot(state, i, cid, stg, moist, fert);
  }

  const target = getPlotRect(21);
  state.cursorPlot = 21;
  state.gardener.x = target.x - 42;
  state.gardener.y = target.y + 44;
  state.gardener.targetX = state.gardener.x;
  state.gardener.targetY = state.gardener.y;
  state.gardener.facing = 1;
  state.gardener.pourTimer = 999;

  state.callouts = [];
  const p1 = getPlotRect(1);
  addFloatingCallout(state, '2x MARKET TOMORROW!', p1.x + 72, p1.y + 6, 'gold', 999);
  const p7 = getPlotRect(7);
  addFloatingCallout(state, 'RIPE +230g!', p7.x + 68, p7.y + 6, 'parchment', 999);
  addFloatingCallout(state, '2x SQUASH READY!', target.x + 56, target.y + 4, 'gold', 999);
}

function setupDayEndLedger(state) {
  setupCoverSpringWatering(state);
  state.phase = 'dayend';
  state.gardener.pourTimer = 0;
  const p14 = getPlotRect(14);
  state.gardener.x = p14.x + p14.w + 34;
  state.gardener.y = p14.y + 42;
  state.gardener.targetX = state.gardener.x;
  state.gardener.targetY = state.gardener.y;
  state.gardener.facing = -1;
  state.callouts = [];
  addFloatingCallout(state, 'SOIL SAVED!', state.gardener.x - 10, state.gardener.y - 36, 'teal', 999);
  state.daySummary = {
    completedDay: 4,
    completedSeason: 'spring',
    nextDay: 5,
    nextSeason: 'spring',
    nextWeather: 'BREEZE',
    earnedToday: 215,
    harvestedToday: 6,
    growingPlotCount: 12,
    ripePlotCount: 6,
    wetCarryCount: 14,
    richSoilCount: 8,
    daysUntilMarket: 3,
    featuredCropName: 'Bluebell Pea',
    featuredCropId: 'bluebell_pea',
  };
}
