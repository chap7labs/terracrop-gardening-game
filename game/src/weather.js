export const WEATHER_TYPES = {
  SUN: { id: 'SUN', label: 'SUN', effect: 'DRIES FAST' },
  RAIN: { id: 'RAIN', label: 'RAIN', effect: 'AUTO-WATER' },
  BREEZE: { id: 'BREEZE', label: 'BREEZE', effect: 'COOL +25%' },
  FROST: { id: 'FROST', label: 'FROST', effect: 'CHILLS DRY' },
};

export const SEASON_WEATHER_12D = {
  spring: ['SUN', 'SUN', 'BREEZE', 'SUN', 'RAIN', 'SUN', 'FROST', 'BREEZE', 'RAIN', 'SUN', 'BREEZE', 'SUN'],
  summer: ['SUN', 'SUN', 'BREEZE', 'SUN', 'SUN', 'RAIN', 'SUN', 'RAIN', 'BREEZE', 'SUN', 'SUN', 'BREEZE'],
  autumn: ['BREEZE', 'SUN', 'RAIN', 'BREEZE', 'SUN', 'FROST', 'RAIN', 'BREEZE', 'SUN', 'BREEZE', 'FROST', 'SUN'],
  winter: ['FROST', 'BREEZE', 'FROST', 'SUN', 'FROST', 'RAIN', 'FROST', 'BREEZE', 'FROST', 'SUN', 'FROST', 'FROST'],
};

const SEASON_CYCLE = ['spring', 'summer', 'autumn', 'winter'];

export function getWeatherForDay(seasonId, day) {
  const table = SEASON_WEATHER_12D[seasonId] ?? SEASON_WEATHER_12D.spring;
  const idx = Math.max(0, Math.min(table.length - 1, day - 1));
  return table[idx];
}

export function getNextThreeDaysForecast(seasonId, day, seasonLength = 12) {
  const out = [];
  const sIdx = Math.max(0, SEASON_CYCLE.indexOf(seasonId));
  for (let offset = 1; offset <= 3; offset++) {
    let targetDay = day + offset;
    let targetSeason = seasonId;
    if (targetDay > seasonLength) {
      targetDay -= seasonLength;
      targetSeason = SEASON_CYCLE[(sIdx + 1) % SEASON_CYCLE.length];
    }
    const weather = getWeatherForDay(targetSeason, targetDay);
    const meta = WEATHER_TYPES[weather] ?? WEATHER_TYPES.SUN;
    out.push({ day: targetDay, season: targetSeason, weather, effect: meta.effect });
  }
  return out;
}

export function getWeatherEffectSummary(weather) {
  if (weather === 'RAIN') return 'AUTO-WATERS ALL BEDS & +4 BARREL';
  if (weather === 'FROST') return 'CHILLS UNGUARDED DRY CROPS';
  if (weather === 'BREEZE') return 'FROSTBERRY +25% · GENTLE AIR';
  return 'WARM SUN · WATER SOILS WELL';
}
