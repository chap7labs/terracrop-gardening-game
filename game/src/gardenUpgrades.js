import { addFloatingCallout, spawnParticles } from './gameState.js';
import { UPGRADES_PANEL_RECT } from './gardenLayout.js';

export const UPGRADE_ORDER = ['big_can', 'clay_olla', 'rich_compost'];

export const UPGRADE_CATALOG = {
  big_can: {
    id: 'big_can',
    name: 'Big Copper Can',
    shortDesc: '10 Cap + Splash',
    cost: 65,
  },
  clay_olla: {
    id: 'clay_olla',
    name: 'Clay Olla Drip',
    shortDesc: '1/2 Dry Loss',
    cost: 80,
  },
  rich_compost: {
    id: 'rich_compost',
    name: 'Rich Compost',
    shortDesc: '★★★ 2x Row +3',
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
    addFloatingCallout(state, `NEED ${spec.cost}g!`, UPGRADES_PANEL_RECT.x + 210, UPGRADES_PANEL_RECT.y + 80, 'terracotta', 1.4);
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

  spawnParticles(state, UPGRADES_PANEL_RECT.x + 110, UPGRADES_PANEL_RECT.y + 90, 'harvest', 14);
  addFloatingCallout(state, `${spec.name.toUpperCase()}!`, UPGRADES_PANEL_RECT.x + 250, UPGRADES_PANEL_RECT.y + 90, 'gold', 2.0);
  if (audio) audio.playHarvest();
  return true;
}
