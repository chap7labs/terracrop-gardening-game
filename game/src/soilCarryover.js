import { getCropSpec } from './cropCatalog.js';

export const MOISTURE = {
  DRY: 0,
  DAMP: 1,
  SOAKED: 2,
};

export const FERTILITY = {
  DEPLETED: 0,
  BALANCED: 1,
  RICH: 2,
};

export function waterSoilTile(plot) {
  const prev = plot.moisture;
  if (plot.moisture < MOISTURE.SOAKED) {
    plot.moisture += 1;
  }
  plot.wateredToday = true;
  return { prev, next: plot.moisture, changed: plot.moisture !== prev };
}

export function compostSoilTile(plot) {
  const prev = plot.fertility;
  if (plot.fertility < FERTILITY.RICH) {
    plot.fertility = FERTILITY.RICH;
  }
  return { prev, next: plot.fertility, changed: plot.fertility !== prev };
}

export function applyMorningWeather(plots, weather) {
  if (weather !== 'RAIN') return 0;
  let rainCount = 0;
  for (const plot of plots) {
    if (plot.moisture < MOISTURE.SOAKED) {
      plot.moisture += 1;
    }
    rainCount++;
  }
  return rainCount;
}

export function settleOvernightSoilAndGrowth(plots, nextWeather) {
  let growthTicks = 0;
  let carriedWetPlots = 0;
  let richSoilPlots = 0;

  for (const plot of plots) {
    const hadWater = plot.moisture > MOISTURE.DRY;
    if (plot.cropId && hadWater && plot.stage < 3) {
      const spec = getCropSpec(plot.cropId);
      if (spec) {
        plot.growthPoints += 1;
        const targetStage = computeVisualStage(plot.growthPoints, spec.daysToMature);
        if (targetStage > plot.stage) {
          plot.stage = targetStage;
        }
        growthTicks++;
      }
    }

    // Persistent water carryover: SOAKED carries into next day as DAMP; DAMP dries to DRY.
    if (plot.moisture === MOISTURE.SOAKED) {
      plot.moisture = MOISTURE.DAMP;
    } else {
      plot.moisture = MOISTURE.DRY;
    }
    plot.wateredToday = false;
  }

  if (nextWeather === 'RAIN') {
    applyMorningWeather(plots, nextWeather);
  }

  for (const plot of plots) {
    if (plot.moisture > MOISTURE.DRY) carriedWetPlots++;
    if (plot.fertility === FERTILITY.RICH) richSoilPlots++;
  }

  return { growthTicks, carriedWetPlots, richSoilPlots };
}

export function computeVisualStage(growthPoints, daysToMature) {
  if (growthPoints <= 0) return 0;
  if (growthPoints >= daysToMature) return 3;
  const ratio = growthPoints / daysToMature;
  if (ratio >= 0.5) return 2;
  return 1;
}

export function settleCropHarvestSoil(plot, spec) {
  if (spec.family === 'legume') {
    plot.fertility = Math.min(FERTILITY.RICH, plot.fertility + 1);
  } else if (plot.lastFamily === spec.family && plot.fertility > FERTILITY.DEPLETED) {
    plot.fertility -= 1;
  }
  plot.lastFamily = spec.family;
}
