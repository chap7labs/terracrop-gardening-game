import { deliverAlmanacOrder, getPriorityOrder } from './almanacOrders.js';
import { CROP_ORDER } from './cropCatalog.js';
import { beginEndOfDay, wakeToNextDay } from './dayTransition.js';
import {
  CANVAS_H,
  CANVAS_W,
  COMPOST_CRATE_RECT,
  DAYEND_CTA_RECT,
  DRAWER_RECT,
  END_DAY_BTN_RECT,
  getDrawerOrderRowRects,
  getSeedSlotRects,
  getSellAllBtnRect,
  getToolSlotRects,
  getUpgradeCardRects,
  HARVEST_BASKET_RECT,
  hitTestPlot,
  MARKET_CRATE_RECT,
  MUTE_BTN_RECT,
  ORDER_SHIP_BTN_RECT,
  ORDERS_TAB_RECT,
  pointInRect,
  RAIN_BARREL_RECT,
  TITLE_CTA_RECT,
  TOTAL_PLOT_COUNT,
  UPGRADES_DRAWER_RECT,
  UPGRADES_STRIP_RECT,
  UPGRADES_TAB_RECT,
  WELL_RECT,
} from './gardenLayout.js';
import { executePlotAction, refillWateringCan, selectSeed, selectTool } from './gardenerActions.js';
import { buyGardenUpgrade, UPGRADE_ORDER } from './gardenUpgrades.js';
import { addFloatingCallout, setGardenerTargetPlot } from './gameState.js';
import { buyCompostBag, buySeedPacket, sellAllHarvest } from './inventoryLedger.js';

export function attachGardenInputs(canvas, state, audio) {
  function toCanvasCoords(ev) {
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((ev.clientY - rect.top) / rect.height) * CANVAS_H;
    return { x, y };
  }

  canvas.addEventListener('mousemove', (ev) => {
    const { x, y } = toCanvasCoords(ev);
    state.hoverPlot = hitTestPlot(x, y);
  });

  canvas.addEventListener('click', (ev) => {
    const { x, y } = toCanvasCoords(ev);
    handlePointerClick(x, y, state, audio);
  });

  window.addEventListener('keydown', (ev) => {
    handleKeyDown(ev, state, audio);
  });
}

function handlePointerClick(x, y, state, audio) {
  if (pointInRect(x, y, MUTE_BTN_RECT)) {
    state.muted = !state.muted;
    if (audio) audio.setMuted(state.muted);
    return;
  }

  if (state.phase === 'title') {
    if (pointInRect(x, y, TITLE_CTA_RECT) || y > 56) {
      state.phase = 'playing';
      if (audio) audio.playHarvest();
    }
    return;
  }

  if (state.phase === 'dayend') {
    if (pointInRect(x, y, DAYEND_CTA_RECT) || pointInRect(x, y, END_DAY_BTN_RECT)) {
      wakeToNextDay(state, audio);
    }
    return;
  }

  if (pointInRect(x, y, END_DAY_BTN_RECT)) {
    beginEndOfDay(state, audio);
    return;
  }

  if (pointInRect(x, y, ORDER_SHIP_BTN_RECT)) {
    const pri = getPriorityOrder(state);
    if (pri) deliverAlmanacOrder(state, pri.id, audio);
    return;
  }

  if (pointInRect(x, y, ORDERS_TAB_RECT)) {
    state.openDrawer = state.openDrawer === 'orders' ? null : 'orders';
    return;
  }

  if (pointInRect(x, y, UPGRADES_TAB_RECT) || pointInRect(x, y, UPGRADES_STRIP_RECT)) {
    state.openDrawer = state.openDrawer === 'upgrades' ? null : 'upgrades';
    return;
  }

  if (state.openDrawer === 'orders' && pointInRect(x, y, DRAWER_RECT)) {
    for (const row of getDrawerOrderRowRects(state.orders)) {
      if (pointInRect(x, y, row)) {
        deliverAlmanacOrder(state, row.order.id, audio);
        return;
      }
    }
    return;
  }

  if (state.openDrawer === 'upgrades' && pointInRect(x, y, UPGRADES_DRAWER_RECT)) {
    for (const row of getUpgradeCardRects(UPGRADE_ORDER)) {
      if (pointInRect(x, y, row)) {
        buyGardenUpgrade(state, row.id, audio);
        return;
      }
    }
    return;
  }

  if (pointInRect(x, y, WELL_RECT)) {
    refillWateringCan(state, audio, false);
    return;
  }

  if (pointInRect(x, y, RAIN_BARREL_RECT)) {
    refillWateringCan(state, audio, true);
    return;
  }

  if (pointInRect(x, y, COMPOST_CRATE_RECT)) {
    if (buyCompostBag(state.inventory)) {
      selectTool(state, 'compost');
      addFloatingCallout(state, '+1 RICH COMPOST', COMPOST_CRATE_RECT.x - 44, COMPOST_CRATE_RECT.y + 12, 'gold', 1.6);
      if (audio) audio.playPlant();
    }
    return;
  }

  if (pointInRect(x, y, MARKET_CRATE_RECT) || pointInRect(x, y, getSellAllBtnRect()) || pointInRect(x, y, HARVEST_BASKET_RECT)) {
    const earned = sellAllHarvest(state);
    if (earned > 0) {
      addFloatingCallout(state, `MARKET +${earned}g!`, MARKET_CRATE_RECT.x - 36, MARKET_CRATE_RECT.y + 10, 'gold', 1.8);
      if (audio) audio.playCoin();
    }
    return;
  }

  for (const slot of getToolSlotRects()) {
    if (pointInRect(x, y, slot)) {
      selectTool(state, slot.id);
      return;
    }
  }

  for (const slot of getSeedSlotRects(CROP_ORDER)) {
    if (pointInRect(x, y, slot)) {
      if ((state.inventory.seeds[slot.cropId] ?? 0) === 0) {
        buySeedPacket(state.inventory, slot.cropId, 1);
      }
      selectSeed(state, slot.cropId);
      return;
    }
  }

  const plotIdx = hitTestPlot(x, y);
  if (plotIdx !== -1) {
    state.openDrawer = null;
    executePlotAction(state, plotIdx, audio);
  }
}

function handleKeyDown(ev, state, audio) {
  const key = ev.key.toLowerCase();
  if (key === 'm') {
    state.muted = !state.muted;
    if (audio) audio.setMuted(state.muted);
    return;
  }

  if (state.phase === 'title') {
    if (key === ' ' || key === 'enter') {
      ev.preventDefault();
      state.phase = 'playing';
      if (audio) audio.playHarvest();
    }
    return;
  }

  if (state.phase === 'dayend') {
    if (key === ' ' || key === 'enter') {
      ev.preventDefault();
      wakeToNextDay(state, audio);
    }
    return;
  }

  if (key === 'e') {
    beginEndOfDay(state, audio);
  } else if (key === 'o') {
    state.openDrawer = state.openDrawer === 'orders' ? null : 'orders';
  } else if (key === 'u') {
    state.openDrawer = state.openDrawer === 'upgrades' ? null : 'upgrades';
  } else if (key === 'escape') {
    state.openDrawer = null;
  } else if (key === 's') {
    const earned = sellAllHarvest(state);
    if (earned > 0 && audio) audio.playCoin();
  } else if (key === 'r') {
    refillWateringCan(state, audio, false);
  } else if (key === '1') {
    selectTool(state, 'water');
  } else if (key === '2') {
    selectTool(state, 'harvest');
  } else if (key === '3') {
    selectTool(state, 'compost');
  } else if (key === '4') {
    selectTool(state, 'cloche');
  } else if (['5', '6', '7', '8', '9', '0', '-', '='].includes(key)) {
    const seedKeys = { '5': 0, '6': 1, '7': 2, '8': 3, '9': 4, '0': 5, '-': 6, '=': 7 };
    const cropId = CROP_ORDER[seedKeys[key]];
    if (cropId) selectSeed(state, cropId);
  } else if (key === ' ' || key === 'enter') {
    ev.preventDefault();
    executePlotAction(state, state.cursorPlot, audio);
  } else if (['w', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    moveCursor(key, state);
  }
}

function moveCursor(key, state) {
  if (state.cursorPlot >= 24) {
    if (key === 'arrowdown') state.cursorPlot = 3;
    else if (key === 'arrowleft' || key === 'a' || key === 'arrowright' || key === 'd') {
      state.cursorPlot = state.cursorPlot === 24 ? 25 : 24;
    }
    setGardenerTargetPlot(state, state.cursorPlot);
    return;
  }
  const bed = Math.floor(state.cursorPlot / 6);
  const local = state.cursorPlot % 6;
  let col = (local % 3) + (bed % 2) * 3;
  let row = Math.floor(local / 3) + Math.floor(bed / 2) * 2;
  if (key === 'arrowleft' || key === 'a') col = (col + 5) % 6;
  if (key === 'arrowright' || key === 'd') col = (col + 1) % 6;
  if (key === 'arrowup' || key === 'w') {
    if (row === 0 && col >= 3) {
      state.cursorPlot = col === 3 ? 24 : 25;
      setGardenerTargetPlot(state, state.cursorPlot);
      return;
    }
    row = (row + 3) % 4;
  }
  if (key === 'arrowdown') row = (row + 1) % 4;
  const nextBed = Math.floor(row / 2) * 2 + Math.floor(col / 3);
  const nextIdx = Math.min(TOTAL_PLOT_COUNT - 1, nextBed * 6 + (row % 2) * 3 + (col % 3));
  state.cursorPlot = nextIdx;
  setGardenerTargetPlot(state, nextIdx);
}
