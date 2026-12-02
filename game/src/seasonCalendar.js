import { createSeasonOrders, expireOverdueOrders } from './almanacOrders.js';
import { getWeatherForDay } from './weather.js';

export const SEASON_LENGTH = 12;
export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];

export const SEASONS = {
  spring: { id: 'spring', label: 'SPRING', featuredCropId: 'azure_tulip', marketMultiplier: 2 },
  summer: { id: 'summer', label: 'SUMMER', featuredCropId: 'saffron_crocus', marketMultiplier: 2 },
  autumn: { id: 'autumn', label: 'AUTUMN', featuredCropId: 'amber_pumpkin', marketMultiplier: 2 },
  winter: { id: 'winter', label: 'WINTER', featuredCropId: 'frost_berry', marketMultiplier: 2 },
};

export function getSeasonConfig(seasonId) {
  return SEASONS[seasonId] ?? SEASONS.spring;
}

export function getDayWeather(seasonId, day) {
  return getWeatherForDay(seasonId, day);
}

export function getFeaturedMarketCrop(seasonId) {
  return getSeasonConfig(seasonId).featuredCropId;
}

export function isMarketDay(day) {
  return day === SEASON_LENGTH;
}

export function getDaysUntilMarket(day) {
  return Math.max(0, SEASON_LENGTH - day);
}

export function getNextSeasonId(seasonId) {
  const idx = SEASON_ORDER.indexOf(seasonId);
  return SEASON_ORDER[(idx + 1) % SEASON_ORDER.length];
}

export function advanceCalendarDay(state) {
  let nextDay = state.day + 1;
  let nextSeason = state.season;
  let nextYear = state.year ?? 1;
  let seasonChanged = false;

  if (nextDay > SEASON_LENGTH) {
    nextDay = 1;
    seasonChanged = true;
    nextSeason = getNextSeasonId(state.season);
    if (nextSeason === 'spring') {
      nextYear += 1;
    }
  }

  state.day = nextDay;
  state.season = nextSeason;
  state.year = nextYear;
  state.weather = getDayWeather(nextSeason, nextDay);
  if (seasonChanged) {
    state.orders = createSeasonOrders(nextSeason);
  } else {
    expireOverdueOrders(state);
  }
}
