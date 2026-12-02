import { getCropSpec } from './cropCatalog.js';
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
  let ripePlotCount = 0;

  for (const plot of state.plots) {
    if (plot.moisture === MOISTURE.SOAKED) wetCarryCount++;
    if (plot.fertility === FERTILITY.RICH) richSoilCount++;
    if (plot.cropId) {
      if (plot.stage >= 3) ripePlotCount++;
      else growingPlotCount++;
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
    growingPlotCount,
    ripePlotCount,
    wetCarryCount,
    richSoilCount,
    daysUntilMarket: getDaysUntilMarket(state.day),
    featuredCropName: featuredCrop ? featuredCrop.name : 'Market Crop',
    featuredCropId: featuredCrop ? featuredCrop.id : 'bluebell_pea',
  };
  state.phase = 'dayend';
  if (audio) audio.playDayEnd();
}

export function wakeToNextDay(state, audio) {
  if (state.phase !== 'dayend') return;
  advanceCalendarDay(state);
  settleOvernightSoilAndGrowth(state.plots, state.weather);
  state.dailyEarned = 0;
  state.dailyHarvestedCount = 0;
  state.daySummary = null;
  state.callouts = [];
  state.phase = 'playing';
  if (audio) audio.playHarvest();
}
