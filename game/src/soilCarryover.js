import { isPlotFrostGuarded } from './companionSynergy.js';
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
  const wasWilted = plot.wilted;
  if (plot.moisture < MOISTURE.SOAKED) {
    plot.moisture += 1;
  }
  plot.wilted = false;
  plot.dryStreak = 0;
  plot.wateredToday = true;
  return { prev, next: plot.moisture, wasWilted, changed: plot.moisture !== prev || wasWilted };
}

export function compostSoilTile(plot) {
  const prev = plot.fertility;
  if (plot.fertility < FERTILITY.RICH) {
    plot.fertility = FERTILITY.RICH;
  }
  return { prev, next: plot.fertility, changed: plot.fertility !== prev };
}

export function isPlotFrostProtected(plots, plotIndex) {
  const plot = plots[plotIndex];
  if (!plot) return false;
  if (plot.inGlasshouse || plot.cloched || isPlotFrostGuarded(plots, plotIndex)) {
    return true;
  }
  const spec = plot.cropId ? getCropSpec(plot.cropId) : null;
  return Boolean(spec && spec.frostHardy);
}

export function applyMorningWeather(plots, weather) {
  if (weather === 'RAIN') {
    let watered = 0;
    for (const plot of plots) {
      if (plot.inGlasshouse) continue;
      if (plot.moisture < MOISTURE.SOAKED) {
        plot.moisture += 1;
      }
      plot.wilted = false;
      plot.dryStreak = 0;
      watered++;
    }
    return watered;
  }
  if (weather === 'FROST') {
    let chilled = 0;
    for (const plot of plots) {
      if (plot.cropId && plot.stage < 3 && plot.moisture === MOISTURE.DRY && !isPlotFrostProtected(plots, plot.index)) {
        plot.wilted = true;
        chilled++;
      }
    }
    return chilled;
  }
  return 0;
}

export function settleOvernightSoilAndGrowth(plots, currentWeather, nextWeather, hasClayOlla = false) {
  let growthTicks = 0;
  let carriedWetPlots = 0;
  let richSoilPlots = 0;

  for (const plot of plots) {
    const hadWater = plot.moisture > MOISTURE.DRY || plot.inGlasshouse;
    if (plot.cropId && plot.stage < 3) {
      const spec = getCropSpec(plot.cropId);
      if (spec) {
        if (hadWater) {
          plot.growthPoints += 1;
          plot.wilted = false;
          plot.dryStreak = 0;
          const targetStage = computeVisualStage(plot.growthPoints, spec.daysToMature);
          if (targetStage > plot.stage) {
            plot.stage = targetStage;
          }
          growthTicks++;
        } else if (plot.wilted) {
          plot.cropId = null;
          plot.stage = 0;
          plot.growthPoints = 0;
          plot.wilted = false;
          plot.pollinated = false;
          plot.rotated = false;
          plot.dryStreak = 0;
        } else {
          plot.dryStreak = (plot.dryStreak ?? 0) + 1;
          plot.wilted = true;
        }
      }
    }

    if (plot.inGlasshouse) {
      plot.moisture = Math.max(MOISTURE.DAMP, plot.moisture);
    } else if (plot.moisture === MOISTURE.SOAKED) {
      plot.moisture = MOISTURE.DAMP;
    } else if (plot.moisture === MOISTURE.DAMP) {
      plot.moisture = hasClayOlla && currentWeather !== 'SUN' ? MOISTURE.DAMP : MOISTURE.DRY;
    }
    plot.wateredToday = false;
  }

  applyMorningWeather(plots, nextWeather);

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
  if (ratio >= 0.45) return 2;
  return 1;
}

export function getDaysRemaining(plot) {
  if (!plot.cropId || plot.stage >= 3) return 0;
  const spec = getCropSpec(plot.cropId);
  if (!spec) return 0;
  return Math.max(1, spec.daysToMature - Math.floor(plot.growthPoints));
}

export function settleCropHarvestSoil(plot, spec) {
  if (spec.family === 'flower' || spec.family === 'bulb') {
    if (plot.lastFamily === spec.family && plot.fertility > FERTILITY.DEPLETED) {
      plot.fertility -= 1;
    }
  } else if (spec.family === 'root') {
    plot.fertility = Math.max(FERTILITY.BALANCED, plot.fertility);
  }
  plot.lastFamily = spec.family;
  plot.pollinated = false;
  plot.rotated = false;
}
