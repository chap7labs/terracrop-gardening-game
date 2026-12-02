import { getCropSpec } from './cropCatalog.js';
import { hasUpgrade } from './gardenUpgrades.js';
import { syncPollinators } from './pollinators.js';
import {
  advanceCalendarDay,
  getDayWeather,
  getDaysUntilMarket,
  getFeaturedMarketCrop,
  getNextSeasonId,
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
      plot.inGlasshouse ||
      plot.moisture === MOISTURE.SOAKED ||
      (plot.moisture === MOISTURE.DAMP && hasOlla && state.weather !== 'SUN');
    if (carries) wetCarryCount++;
    if (plot.fertility === FERTILITY.RICH) richSoilCount++;
    if (plot.cropId) {
      if (plot.stage < 3) growingPlotCount++;
      if (!plot.inGlasshouse && plot.moisture === MOISTURE.DRY && plot.stage < 3) wiltedRiskCount++;
    }
  }

  const isSeasonEnd = state.day >= SEASON_LENGTH;
  const nextDay = isSeasonEnd ? 1 : state.day + 1;
  const nextSeason = isSeasonEnd ? getNextSeasonId(state.season) : state.season;
  const nextWeather = getDayWeather(nextSeason, nextDay);
  if (nextWeather === 'RAIN') {
    wetCarryCount = state.plots.length;
  }

  const isFestival = state.season === 'winter' && state.day === SEASON_LENGTH;
  const earnings = state.seasonEarnings ?? { spring: 0, summer: 0, autumn: 0, winter: 0 };
  const totalYearGold =
    (earnings.spring ?? 0) + (earnings.summer ?? 0) + (earnings.autumn ?? 0) + (earnings.winter ?? 0);
  const festivalRank = totalYearGold >= 1800 ? 'S' : totalYearGold >= 1200 ? 'A' : totalYearGold >= 600 ? 'B' : 'C';
  const featuredCrop = getCropSpec(getFeaturedMarketCrop(nextSeason));

  state.daySummary = {
    isFestival,
    year: state.year ?? 1,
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
    rainBarrelGain: nextWeather === 'RAIN' ? 4 : 0,
    daysUntilMarket: getDaysUntilMarket(state.day),
    featuredCropName: featuredCrop ? featuredCrop.name : 'Market Crop',
    featuredCropId: featuredCrop ? featuredCrop.id : 'sun_tulip',
    totalYearGold,
    seasonEarnings: { ...earnings },
    ordersCompletedCount: state.orders.filter((o) => o.completed).length,
    ordersTotalCount: state.orders.length,
    cropsGrownCount: Math.min(8, state.cropsGrownSet?.length ?? 4),
    synergiesTriggered: state.synergiesTriggered ?? 0,
    rotationsTriggered: state.rotationsTriggered ?? 0,
    pollinatedHarvests: state.pollinatedHarvests ?? 0,
    festivalRank,
  };
  state.openDrawer = null;
  state.phase = 'dayend';
  if (audio) audio.playDayEnd();
}

export function wakeToNextDay(state, audio) {
  if (state.phase !== 'dayend') return;
  const prevWeather = state.weather;
  const wasFestival = Boolean(state.daySummary?.isFestival);
  advanceCalendarDay(state);
  settleOvernightSoilAndGrowth(state.plots, prevWeather, state.weather, hasUpgrade(state, 'clay_olla'));
  if (state.weather === 'RAIN') {
    state.inventory.rainBarrel = Math.min(state.inventory.maxRainBarrel, state.inventory.rainBarrel + 4);
  }
  if (wasFestival) {
    state.seasonEarnings = { spring: 0, summer: 0, autumn: 0, winter: 0 };
    state.synergiesTriggered = 0;
  }
  syncPollinators(state);
  state.dailyEarned = 0;
  state.dailyHarvestedCount = 0;
  state.dailyOrdersFilled = 0;
  state.daySummary = null;
  state.callouts = [];
  state.phase = 'playing';
  if (audio) audio.playHarvest();
}
