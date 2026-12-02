export const SEASON_LENGTH = 7;

export const SEASONS = {
  spring: {
    id: 'spring',
    label: 'SPRING',
    featuredCropId: 'bluebell_pea',
    marketMultiplier: 2,
    forecast: ['SUN', 'SUN', 'RAIN', 'SUN', 'BREEZE', 'RAIN', 'SUN'],
  },
  autumn: {
    id: 'autumn',
    label: 'AUTUMN',
    featuredCropId: 'amber_squash',
    marketMultiplier: 2,
    forecast: ['BREEZE', 'SUN', 'RAIN', 'BREEZE', 'SUN', 'BREEZE', 'SUN'],
  },
};

export function getSeasonConfig(seasonId) {
  return SEASONS[seasonId] ?? SEASONS.spring;
}

export function getDayWeather(seasonId, day) {
  const cfg = getSeasonConfig(seasonId);
  const idx = Math.max(0, Math.min(SEASON_LENGTH - 1, day - 1));
  return cfg.forecast[idx];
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

export function advanceCalendarDay(state) {
  let nextDay = state.day + 1;
  let nextSeason = state.season;
  let nextYear = state.year ?? 1;
  if (nextDay > SEASON_LENGTH) {
    nextDay = 1;
    if (nextSeason === 'spring') {
      nextSeason = 'autumn';
    } else {
      nextSeason = 'spring';
      nextYear += 1;
    }
  }
  state.day = nextDay;
  state.season = nextSeason;
  state.year = nextYear;
  state.weather = getDayWeather(nextSeason, nextDay);
}
