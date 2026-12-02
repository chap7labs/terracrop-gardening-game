import { spawnParticles, addFloatingCallout } from './gameState.js';
import { ORDERS_PANEL_RECT } from './gardenLayout.js';

export const SPRING_ORDERS = [
  { id: 'ord_sp_radish', cropId: 'sun_radish', qty: 3, byDay: 5, bonusPct: 60, payout: 78 },
  { id: 'ord_sp_tulip', cropId: 'azure_tulip', qty: 2, byDay: 7, bonusPct: 50, payout: 108 },
  { id: 'ord_sp_saffron', cropId: 'saffron_crocus', qty: 2, byDay: 10, bonusPct: 80, payout: 216 },
];

export const AUTUMN_ORDERS = [
  { id: 'ord_au_berry', cropId: 'frost_berry', qty: 2, byDay: 8, bonusPct: 50, payout: 168 },
  { id: 'ord_au_saffron', cropId: 'saffron_crocus', qty: 2, byDay: 10, bonusPct: 80, payout: 216 },
  { id: 'ord_au_pumpkin', cropId: 'amber_pumpkin', qty: 2, byDay: 12, bonusPct: 75, payout: 420 },
];

export function createSeasonOrders(seasonId) {
  const src = seasonId === 'autumn' ? AUTUMN_ORDERS : SPRING_ORDERS;
  return src.map((o) => ({ ...o, completed: false, expired: false }));
}

export function canFulfillOrder(state, order) {
  if (!order || order.completed || order.expired) return false;
  return (state.inventory.harvest[order.cropId] ?? 0) >= order.qty;
}

export function deliverAlmanacOrder(state, orderId, audio) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!canFulfillOrder(state, order)) return false;

  state.inventory.harvest[order.cropId] -= order.qty;
  state.inventory.coins += order.payout;
  state.dailyEarned += order.payout;
  state.dailyOrdersFilled += 1;
  state.totalOrdersFilled += 1;
  order.completed = true;

  spawnParticles(state, ORDERS_PANEL_RECT.x + 110, ORDERS_PANEL_RECT.y + 130, 'harvest', 16);
  addFloatingCallout(
    state,
    `ORDER +${order.payout}g!`,
    ORDERS_PANEL_RECT.x + 250,
    ORDERS_PANEL_RECT.y + 110,
    'gold',
    2.2,
  );
  if (audio) audio.playCoin();
  return true;
}

export function expireOverdueOrders(state) {
  for (const order of state.orders) {
    if (!order.completed && state.day > order.byDay) {
      order.expired = true;
    }
  }
}
