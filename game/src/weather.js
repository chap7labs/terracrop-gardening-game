export const WEATHER_TYPES = {
  SUN: { id: 'SUN', label: 'SUN', effect: 'DRIES FAST' },
  RAIN: { id: 'RAIN', label: 'RAIN', effect: 'AUTO-WATER' },
  BREEZE: { id: 'BREEZE', label: 'BREEZE', effect: 'COOL +25%' },
  FROST: { id: 'FROST', label: 'FROST', effect: 'CHILLS DRY' },
};

export const SPRING_WEATHER_12D = [
  'SUN', 'SUN', 'BREEZE', 'SUN', 'RAIN', 'SUN',
  'FROST', 'BREEZE', 'RAIN', 'SUN', 'BREEZE', 'SUN',
];

export const AUTUMN_WEATHER_12D = [
  'BREEZE', 'SUN', 'RAIN', 'BREEZE', 'SUN', 'FROST',
  'RAIN', 'BREEZE', 'SUN', 'BREEZE', 'FROST', 'SUN',
];

export function getWeatherForDay(seasonId, day) {
  const table = seasonId === 'autumn' ? AUTUMN_WEATHER_12D : SPRING_WEATHER_12D;
  const idx = Math.max(0, Math.min(table.length - 1, day - 1));
  return table[idx];
}

export function getNextThreeDaysForecast(seasonId, day, seasonLength = 12) {
  const out = [];
  for (let offset = 1; offset <= 3; offset++) {
    let targetDay = day + offset;
    let targetSeason = seasonId;
    if (targetDay > seasonLength) {
      targetDay -= seasonLength;
      targetSeason = seasonId === 'spring' ? 'autumn' : 'spring';
    }
    const weather = getWeatherForDay(targetSeason, targetDay);
    const meta = WEATHER_TYPES[weather] ?? WEATHER_TYPES.SUN;
    out.push({
      day: targetDay,
      season: targetSeason,
      weather,
      effect: meta.effect,
    });
  }
  return out;
}

export function getWeatherEffectSummary(weather) {
  if (weather === 'RAIN') return 'AUTO-WATERS ALL BEDS & +6 BARREL';
  if (weather === 'FROST') return 'CHILLS DRY NON-HARDY CROPS';
  if (weather === 'BREEZE') return 'FROSTBERRY +25% · GENTLE AIR';
  return 'WARM SUN · WATER SOILS WELL';
}
