import { createSeasonOrders } from './almanacOrders.js';
import { getPlotRect } from './gardenLayout.js';
import { createInitialInventory } from './inventoryLedger.js';
import { getDayWeather } from './seasonCalendar.js';
import { FERTILITY, MOISTURE } from './soilCarryover.js';

export function createPlot(index, overrides = {}) {
  return {
    index,
    cropId: null,
    stage: 0,
    growthPoints: 0,
    moisture: MOISTURE.DRY,
    fertility: FERTILITY.BALANCED,
    wateredToday: false,
    wilted: false,
    dryStreak: 0,
    lastFamily: null,
    ...overrides,
  };
}

export function createInitialGardenState() {
  const plots = Array.from({ length: 24 }, (_, idx) => createPlot(idx));
  plots[0].cropId = 'sun_radish';
  plots[0].stage = 1;
  plots[0].growthPoints = 1;
  plots[0].moisture = MOISTURE.DAMP;
  plots[1].cropId = 'azure_tulip';
  plots[1].stage = 0;
  plots[6].fertility = FERTILITY.RICH;

  const targetRect = getPlotRect(2);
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
    activeTool: 'water',
    selectedSeed: 'sun_radish',
    cursorPlot: 2,
    hoverPlot: -1,
    dailyEarned: 0,
    dailyHarvestedCount: 0,
    dailyOrdersFilled: 0,
    totalOrdersFilled: 0,
    totalHarvested: 0,
    synergiesTriggered: 0,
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
    },
    particles: [],
    callouts: [],
    daySummary: null,
    muted: false,
  };
}

export function setGardenerTargetPlot(state, plotIndex) {
  const r = getPlotRect(plotIndex);
  const standLeft = r.col === 0;
  const standRight = r.col === 2;
  const offsetX = standLeft ? -36 : standRight ? r.w + 36 : -30;
  state.gardener.targetX = r.x + offsetX;
  state.gardener.targetY = r.y + r.h * 0.54;
  state.gardener.facing = standRight ? -1 : 1;
}

export function addFloatingCallout(state, text, x, y, tone = 'parchment', life = 2.4) {
  state.callouts.push({ text, x, y, tone, life, maxLife: life });
  if (state.callouts.length > 6) {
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
