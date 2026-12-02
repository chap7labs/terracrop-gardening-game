import { DRAWER_RECT, FLOATING_ORDER_RECT } from './gardenLayout.js';
import { addFloatingCallout, spawnParticles } from './gameState.js';

export const UPGRADE_ORDER = ['big_can', 'clay_olla', 'rich_compost'];

export const UPGRADE_CATALOG = {
  big_can: {
    id: 'big_can',
    name: 'Big Copper Can',
    shortDesc: '10 Cap + Splash Next Tile',
    cost: 65,
  },
  clay_olla: {
    id: 'clay_olla',
    name: 'Clay Olla Drip',
    shortDesc: '1/2 Dry Loss Overnight',
    cost: 80,
  },
  rich_compost: {
    id: 'rich_compost',
    name: 'Rich Compost',
    shortDesc: '★★★ 2x Row +3 Bags',
    cost: 55,
  },
};

export function hasUpgrade(state, upgradeId) {
  return Boolean(state.upgrades && state.upgrades[upgradeId]);
}

export function buyGardenUpgrade(state, upgradeId, audio) {
  const spec = UPGRADE_CATALOG[upgradeId];
  if (!spec || hasUpgrade(state, upgradeId)) return false;
  if (state.inventory.coins < spec.cost) {
    addFloatingCallout(state, `NEED ${spec.cost}g!`, FLOATING_ORDER_RECT.x + 140, FLOATING_ORDER_RECT.y + 84, 'terracotta', 1.4);
    return false;
  }

  state.inventory.coins -= spec.cost;
  state.upgrades[upgradeId] = true;

  if (upgradeId === 'big_can') {
    state.inventory.maxWater = 10;
    state.inventory.water = 10;
  } else if (upgradeId === 'rich_compost') {
    state.inventory.compost += 3;
  }

  spawnParticles(state, DRAWER_RECT.x + 120, DRAWER_RECT.y + 80, 'harvest', 14);
  addFloatingCallout(state, `${spec.name.toUpperCase()}!`, FLOATING_ORDER_RECT.x + 160, FLOATING_ORDER_RECT.y + 84, 'gold', 2.0);
  if (audio) audio.playHarvest();
  return true;
}
