import { getCropSpec } from './cropCatalog.js';
import { hasUpgrade } from './gardenUpgrades.js';
import {
  advanceCalendarDay,
  getDayWeather,
  getDaysUntilMarket,
  getFeaturedMarketCrop,
  SEASON_LENGTH,
} from './seasonCalendar.js';
import { FERTILITY, MOISTURE, settleOvernightSoilAndGrowth } from './soilCarryover.js';

export function beginEndOfDay(state, audio) {
  if (state.phase !== 'playing') return;

  let wetCarryCount = 0;
  let richSoilCount = 0;
  let growingPlotCount = 0;
  let wiltedRiskCount = 0;
  const hasOlla = hasUpgrade(state, 'clay_olla');

  for (const plot of state.plots) {
    const carries =
      plot.moisture === MOISTURE.SOAKED ||
      (plot.moisture === MOISTURE.DAMP && hasOlla && state.weather !== 'SUN');
    if (carries) wetCarryCount++;
    if (plot.fertility === FERTILITY.RICH) richSoilCount++;
    if (plot.cropId) {
      if (plot.stage < 3) growingPlotCount++;
      if (plot.moisture === MOISTURE.DRY && plot.stage < 3) wiltedRiskCount++;
    }
  }

  const nextDay = state.day >= SEASON_LENGTH ? 1 : state.day + 1;
  const nextSeason = state.day >= SEASON_LENGTH ? (state.season === 'spring' ? 'autumn' : 'spring') : state.season;
  const nextWeather = getDayWeather(nextSeason, nextDay);
  if (nextWeather === 'RAIN') {
    wetCarryCount = state.plots.length;
  }

  const featuredCrop = getCropSpec(getFeaturedMarketCrop(nextSeason));
  state.daySummary = {
    completedDay: state.day,
    completedSeason: state.season,
    nextDay,
    nextSeason,
    nextWeather,
    earnedToday: state.dailyEarned,
    harvestedToday: state.dailyHarvestedCount,
    ordersFilledToday: state.dailyOrdersFilled,
    growingPlotCount,
    wiltedRiskCount,
    wetCarryCount,
    richSoilCount,
    rainBarrelGain: nextWeather === 'RAIN' ? 6 : 0,
    daysUntilMarket: getDaysUntilMarket(state.day),
    featuredCropName: featuredCrop ? featuredCrop.name : 'Market Crop',
    featuredCropId: featuredCrop ? featuredCrop.id : 'azure_tulip',
  };
  state.phase = 'dayend';
  if (audio) audio.playDayEnd();
}

export function wakeToNextDay(state, audio) {
  if (state.phase !== 'dayend') return;
  const prevWeather = state.weather;
  advanceCalendarDay(state);
  settleOvernightSoilAndGrowth(state.plots, prevWeather, state.weather, hasUpgrade(state, 'clay_olla'));
  if (state.weather === 'RAIN') {
    state.inventory.rainBarrel = Math.min(state.inventory.maxRainBarrel, state.inventory.rainBarrel + 6);
  }
  state.dailyEarned = 0;
  state.dailyHarvestedCount = 0;
  state.dailyOrdersFilled = 0;
  state.daySummary = null;
  state.callouts = [];
  state.phase = 'playing';
  if (audio) audio.playHarvest();
}
