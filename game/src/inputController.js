import { deliverAlmanacOrder } from './almanacOrders.js';
import { CROP_ORDER } from './cropCatalog.js';
import { beginEndOfDay, wakeToNextDay } from './dayTransition.js';
import {
  CANVAS_H,
  CANVAS_W,
  COMPOST_CRATE_RECT,
  DAYEND_CTA_RECT,
  END_DAY_BTN_RECT,
  getHarvestSlotRects,
  getOrderRowRects,
  getSeedSlotRects,
  getSellAllBtnRect,
  getToolSlotRects,
  getUpgradeRowRects,
  hitTestPlot,
  MUTE_BTN_RECT,
  pointInRect,
  RAIN_BARREL_RECT,
  TITLE_CTA_RECT,
  WELL_RECT,
} from './gardenLayout.js';
import { executePlotAction, refillWateringCan, selectSeed, selectTool } from './gardenerActions.js';
import { buyGardenUpgrade, UPGRADE_ORDER } from './gardenUpgrades.js';
import { addFloatingCallout, setGardenerTargetPlot } from './gameState.js';
import { buyCompostBag, buySeedPacket, sellAllHarvest, sellHarvestCrop } from './inventoryLedger.js';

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
    if (pointInRect(x, y, TITLE_CTA_RECT) || y > 70) {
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

  for (const row of getOrderRowRects(state.orders)) {
    if (pointInRect(x, y, row)) {
      deliverAlmanacOrder(state, row.order.id, audio);
      return;
    }
  }

  for (const row of getUpgradeRowRects(UPGRADE_ORDER)) {
    if (pointInRect(x, y, row)) {
      buyGardenUpgrade(state, row.id, audio);
      return;
    }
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

  for (const slot of getToolSlotRects()) {
    if (pointInRect(x, y, slot)) {
      if (slot.id === 'refill') refillWateringCan(state, audio, false);
      else selectTool(state, slot.id);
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

  for (const slot of getHarvestSlotRects(CROP_ORDER)) {
    if (pointInRect(x, y, slot)) {
      const earned = sellHarvestCrop(state, slot.cropId);
      if (earned > 0 && audio) audio.playCoin();
      return;
    }
  }

  if (pointInRect(x, y, getSellAllBtnRect())) {
    const earned = sellAllHarvest(state);
    if (earned > 0 && audio) audio.playCoin();
    return;
  }

  const plotIdx = hitTestPlot(x, y);
  if (plotIdx !== -1) {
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
    refillWateringCan(state, audio, false);
  } else if (key >= '5' && key <= '9') {
    const idx = Number(key) - 5;
    if (CROP_ORDER[idx]) selectSeed(state, CROP_ORDER[idx]);
  } else if (key === ' ' || key === 'enter') {
    ev.preventDefault();
    executePlotAction(state, state.cursorPlot, audio);
  } else if (['w', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    moveCursor(key, state);
  }
}

function moveCursor(key, state) {
  const bed = Math.floor(state.cursorPlot / 6);
  const local = state.cursorPlot % 6;
  let col = local % 3 + (bed % 2) * 3;
  let row = Math.floor(local / 3) + Math.floor(bed / 2) * 2;
  if (key === 'arrowleft' || key === 'a') col = (col + 5) % 6;
  if (key === 'arrowright' || key === 'd') col = (col + 1) % 6;
  if (key === 'arrowup' || key === 'w') row = (row + 3) % 4;
  if (key === 'arrowdown') row = (row + 1) % 4;
  const nextBed = Math.floor(row / 2) * 2 + Math.floor(col / 3);
  const nextIdx = nextBed * 6 + (row % 2) * 3 + (col % 3);
  state.cursorPlot = nextIdx;
  setGardenerTargetPlot(state, nextIdx);
}
