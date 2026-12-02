import { CROP_ORDER, getCropSpec } from './cropCatalog.js';
import { getFeaturedMarketCrop, isMarketDay } from './seasonCalendar.js';

export function createInitialInventory() {
  return {
    coins: 140,
    water: 8,
    maxWater: 8,
    rainBarrel: 10,
    maxRainBarrel: 12,
    compost: 4,
    compostCost: 14,
    cloches: 4,
    clocheCost: 12,
    seeds: {
      sun_radish: 5,
      snap_pea: 4,
      sun_tulip: 3,
      sea_saffron: 2,
      frost_berry: 2,
      honey_melon: 2,
      moon_pumpkin: 2,
      star_orchid: 1,
    },
    harvest: {
      sun_radish: 0,
      snap_pea: 0,
      sun_tulip: 0,
      sea_saffron: 0,
      frost_berry: 0,
      honey_melon: 0,
      moon_pumpkin: 0,
      star_orchid: 0,
    },
  };
}

export function getEffectiveSellPrice(cropId, seasonId, day, weather) {
  const spec = getCropSpec(cropId);
  if (!spec) return 0;
  let price = spec.sellPrice;
  if (weather === 'BREEZE' && spec.coolWeatherBonus > 1) {
    price = Math.round(price * spec.coolWeatherBonus);
  }
  if (weather === 'RAIN' && spec.rainBonus > 1) {
    price = Math.round(price * spec.rainBonus);
  }
  if (isMarketDay(day) && getFeaturedMarketCrop(seasonId) === cropId) {
    price *= 2;
  }
  return price;
}

export function buySeedPacket(inventory, cropId, count = 1) {
  const spec = getCropSpec(cropId);
  if (!spec) return false;
  const totalCost = spec.seedCost * count;
  if (inventory.coins < totalCost) return false;
  inventory.coins -= totalCost;
  inventory.seeds[cropId] = (inventory.seeds[cropId] ?? 0) + count;
  return true;
}

export function buyCompostBag(inventory) {
  if (inventory.coins < inventory.compostCost) return false;
  inventory.coins -= inventory.compostCost;
  inventory.compost += 1;
  return true;
}

export function buyClocheCover(inventory) {
  if (inventory.coins < inventory.clocheCost) return false;
  inventory.coins -= inventory.clocheCost;
  inventory.cloches += 1;
  return true;
}

export function recordHarvest(inventory, cropId, units) {
  inventory.harvest[cropId] = (inventory.harvest[cropId] ?? 0) + units;
}

export function sellHarvestCrop(state, cropId) {
  const count = state.inventory.harvest[cropId] ?? 0;
  if (count <= 0) return 0;
  const unitPrice = getEffectiveSellPrice(cropId, state.season, state.day, state.weather);
  const earned = count * unitPrice;
  state.inventory.coins += earned;
  state.inventory.harvest[cropId] = 0;
  state.dailyEarned += earned;
  if (state.seasonEarnings) {
    state.seasonEarnings[state.season] = (state.seasonEarnings[state.season] ?? 0) + earned;
  }
  return earned;
}

export function sellAllHarvest(state) {
  let total = 0;
  for (const cropId of CROP_ORDER) {
    total += sellHarvestCrop(state, cropId);
  }
  return total;
}

export function getTotalHarvestCount(inventory) {
  let sum = 0;
  for (const cropId of CROP_ORDER) {
    sum += inventory.harvest[cropId] ?? 0;
  }
  return sum;
}

export function getTotalHarvestValue(state) {
  let value = 0;
  for (const cropId of CROP_ORDER) {
    const qty = state.inventory.harvest[cropId] ?? 0;
    if (qty > 0) {
      value += qty * getEffectiveSellPrice(cropId, state.season, state.day, state.weather);
    }
  }
  return value;
}
