import { FLOATING_ORDER_RECT } from './gardenLayout.js';
import { addFloatingCallout, spawnParticles } from './gameState.js';

export const SEASON_ORDERS = {
  spring: [
    { id: 'ord_sp_radish', cropId: 'sun_radish', qty: 3, byDay: 5, bonusPct: 60, payout: 86 },
    { id: 'ord_sp_pea', cropId: 'snap_pea', qty: 2, byDay: 7, bonusPct: 55, payout: 92 },
    { id: 'ord_sp_tulip', cropId: 'sun_tulip', qty: 2, byDay: 9, bonusPct: 60, payout: 122 },
    { id: 'ord_sp_saffron', cropId: 'sea_saffron', qty: 2, byDay: 12, bonusPct: 80, payout: 230 },
  ],
  summer: [
    { id: 'ord_su_pea', cropId: 'snap_pea', qty: 3, byDay: 6, bonusPct: 60, payout: 134 },
    { id: 'ord_su_melon', cropId: 'honey_melon', qty: 2, byDay: 8, bonusPct: 65, payout: 304 },
    { id: 'ord_su_saffron', cropId: 'sea_saffron', qty: 2, byDay: 10, bonusPct: 75, payout: 224 },
    { id: 'ord_su_pumpkin', cropId: 'moon_pumpkin', qty: 2, byDay: 12, bonusPct: 70, payout: 460 },
  ],
  autumn: [
    { id: 'ord_au_saffron', cropId: 'sea_saffron', qty: 2, byDay: 8, bonusPct: 80, payout: 240 },
    { id: 'ord_au_berry', cropId: 'frost_berry', qty: 2, byDay: 9, bonusPct: 60, payout: 186 },
    { id: 'ord_au_melon', cropId: 'honey_melon', qty: 2, byDay: 11, bonusPct: 65, payout: 304 },
    { id: 'ord_au_pumpkin', cropId: 'moon_pumpkin', qty: 2, byDay: 12, bonusPct: 75, payout: 472 },
  ],
  winter: [
    { id: 'ord_wi_berry', cropId: 'frost_berry', qty: 3, byDay: 6, bonusPct: 65, payout: 288 },
    { id: 'ord_wi_radish', cropId: 'sun_radish', qty: 3, byDay: 8, bonusPct: 60, payout: 86 },
    { id: 'ord_wi_saffron', cropId: 'sea_saffron', qty: 2, byDay: 10, bonusPct: 80, payout: 230 },
    { id: 'ord_wi_orchid', cropId: 'star_orchid', qty: 1, byDay: 12, bonusPct: 90, payout: 418 },
  ],
};

export function createSeasonOrders(seasonId) {
  const src = SEASON_ORDERS[seasonId] ?? SEASON_ORDERS.spring;
  return src.map((o) => ({ ...o, completed: false, expired: false }));
}

export function canFulfillOrder(state, order) {
  if (!order || order.completed || order.expired) return false;
  return (state.inventory.harvest[order.cropId] ?? 0) >= order.qty;
}

export function getPriorityOrder(state) {
  const ready = state.orders.find((o) => canFulfillOrder(state, o));
  if (ready) return ready;
  const active = state.orders.find((o) => !o.completed && !o.expired);
  return active ?? state.orders[0] ?? null;
}

export function deliverAlmanacOrder(state, orderId, audio) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!canFulfillOrder(state, order)) return false;

  state.inventory.harvest[order.cropId] -= order.qty;
  state.inventory.coins += order.payout;
  state.dailyEarned += order.payout;
  if (state.seasonEarnings) {
    state.seasonEarnings[state.season] = (state.seasonEarnings[state.season] ?? 0) + order.payout;
  }
  state.dailyOrdersFilled += 1;
  state.totalOrdersFilled += 1;
  order.completed = true;

  spawnParticles(state, FLOATING_ORDER_RECT.x + 110, FLOATING_ORDER_RECT.y + 44, 'harvest', 16);
  addFloatingCallout(
    state,
    `ORDER +${order.payout}g!`,
    FLOATING_ORDER_RECT.x + 170,
    FLOATING_ORDER_RECT.y + 88,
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
