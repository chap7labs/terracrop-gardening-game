import { createSeasonOrders } from './almanacOrders.js';
import { getPlotRect, TOTAL_PLOT_COUNT } from './gardenLayout.js';
import { createInitialInventory } from './inventoryLedger.js';
import { getDayWeather } from './seasonCalendar.js';
import { FERTILITY, MOISTURE } from './soilCarryover.js';

export function createPlot(index, overrides = {}) {
  const isGlasshouse = index >= 24;
  return {
    index,
    inGlasshouse: isGlasshouse,
    cropId: null,
    stage: 0,
    growthPoints: 0,
    moisture: isGlasshouse ? MOISTURE.DAMP : MOISTURE.DRY,
    fertility: isGlasshouse ? FERTILITY.RICH : FERTILITY.BALANCED,
    wateredToday: false,
    wilted: false,
    cloched: false,
    pollinated: false,
    rotated: false,
    dryStreak: 0,
    lastFamily: null,
    ...overrides,
  };
}

export function createInitialGardenState() {
  const plots = Array.from({ length: TOTAL_PLOT_COUNT }, (_, idx) => createPlot(idx));
  plots[0].cropId = 'sun_radish';
  plots[0].stage = 1;
  plots[0].growthPoints = 1;
  plots[0].moisture = MOISTURE.DAMP;
  plots[1].cropId = 'snap_pea';
  plots[1].stage = 1;
  plots[1].growthPoints = 1;
  plots[2].cropId = 'sun_tulip';
  plots[2].stage = 2;
  plots[2].growthPoints = 2;
  plots[2].moisture = MOISTURE.DAMP;
  plots[6].fertility = FERTILITY.RICH;
  plots[24].cropId = 'star_orchid';
  plots[24].stage = 2;
  plots[24].growthPoints = 4;

  const targetRect = getPlotRect(3);
  return {
    phase: 'title',
    season: 'spring',
    day: 1,
    year: 1,
    weather: getDayWeather('spring', 1),
    plots,
    inventory: createInitialInventory(),
    orders: createSeasonOrders('spring'),
    upgrades: {
      big_can: false,
      clay_olla: false,
      rich_compost: false,
    },
    openDrawer: null,
    activeTool: 'water',
    selectedSeed: 'sun_radish',
    cursorPlot: 3,
    hoverPlot: -1,
    dailyEarned: 0,
    dailyHarvestedCount: 0,
    dailyOrdersFilled: 0,
    totalOrdersFilled: 0,
    totalHarvested: 0,
    synergiesTriggered: 0,
    pollinatedHarvests: 0,
    rotationsTriggered: 0,
    cropsGrownSet: ['sun_radish', 'snap_pea', 'sun_tulip', 'star_orchid'],
    seasonEarnings: {
      spring: 0,
      summer: 0,
      autumn: 0,
      winter: 0,
    },
    gardener: {
      x: targetRect.x - 36,
      y: targetRect.y + 44,
      targetX: targetRect.x - 36,
      targetY: targetRect.y + 44,
      facing: 1,
      pose: 'pouring',
      pourTimer: 0,
      actionBob: 0,
      speech: null,
    },
    animations: {
      plotSquash: {},
      ripples: [],
    },
    pollinators: [],
    particles: [],
    callouts: [],
    daySummary: null,
    muted: false,
  };
}

export function setGardenerTargetPlot(state, plotIndex) {
  const r = getPlotRect(plotIndex);
  if (r.inGlasshouse) {
    state.gardener.targetX = 918;
    state.gardener.targetY = 178;
    state.gardener.facing = 1;
    return;
  }
  const standLeft = r.col === 0;
  const standRight = r.col === 2;
  const offsetX = standLeft ? -34 : standRight ? r.w + 34 : -28;
  state.gardener.targetX = r.x + offsetX;
  state.gardener.targetY = r.y + r.h * 0.54;
  state.gardener.facing = standRight ? -1 : 1;
}

export function trackCropGrown(state, cropId) {
  if (!state.cropsGrownSet) state.cropsGrownSet = [];
  if (!state.cropsGrownSet.includes(cropId)) {
    state.cropsGrownSet.push(cropId);
  }
}

export function addFloatingCallout(state, text, x, y, tone = 'parchment', life = 2.4) {
  state.callouts.push({ text, x, y, tone, life, maxLife: life });
  if (state.callouts.length > 7) {
    state.callouts.shift();
  }
}

export function spawnParticles(state, x, y, kind, count = 12) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + ((i % 3) - 1) * 0.18;
    const speed = kind === 'water' ? 36 + (i % 4) * 18 : 28 + (i % 5) * 14;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (kind === 'water' ? 28 : 42),
      kind,
      life: 0.75 + (i % 3) * 0.12,
      maxLife: 0.9,
      size: kind === 'water' ? 3.5 : 4.2,
    });
  }
}
