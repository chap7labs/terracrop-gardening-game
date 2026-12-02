export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const TOP_BAR_RECT = { x: 12, y: 8, w: 1256, h: 62 };
export const END_DAY_BTN_RECT = { x: 1094, y: 17, w: 124, h: 44 };
export const MUTE_BTN_RECT = { x: 1224, y: 17, w: 34, h: 44 };

export const ORDERS_PANEL_RECT = { x: 12, y: 78, w: 206, h: 274 };
export const UPGRADES_PANEL_RECT = { x: 12, y: 360, w: 206, h: 246 };

export const WELL_RECT = { x: 1180, y: 120, w: 82, h: 122 };
export const RAIN_BARREL_RECT = { x: 1180, y: 272, w: 82, h: 118 };
export const COMPOST_CRATE_RECT = { x: 1180, y: 420, w: 82, h: 108 };

export const BOTTOM_DOCK_RECT = { x: 12, y: 614, w: 1256, h: 96 };
export const TITLE_CTA_RECT = { x: 788, y: 316, w: 184, h: 36 };
export const DAYEND_CARD_RECT = { x: 694, y: 84, w: 562, h: 516 };
export const DAYEND_CTA_RECT = { x: 732, y: 530, w: 486, h: 50 };

export const BED_DEFS = [
  { id: 0, label: 'BED I', x: 244, y: 88, cols: 3, rows: 2, plotW: 120, plotH: 88, gap: 10, pad: 14 },
  { id: 1, label: 'BED II', x: 746, y: 88, cols: 3, rows: 2, plotW: 120, plotH: 88, gap: 10, pad: 14 },
  { id: 2, label: 'BED III', x: 244, y: 366, cols: 3, rows: 2, plotW: 120, plotH: 88, gap: 10, pad: 14 },
  { id: 3, label: 'BED IV', x: 746, y: 366, cols: 3, rows: 2, plotW: 120, plotH: 88, gap: 10, pad: 14 },
];

export const TOOL_ORDER = ['water', 'harvest', 'compost', 'refill'];

export function getBedOuterRect(bed) {
  const w = bed.pad * 2 + bed.cols * bed.plotW + (bed.cols - 1) * bed.gap;
  const h = bed.pad * 2 + bed.rows * bed.plotH + (bed.rows - 1) * bed.gap;
  return { x: bed.x, y: bed.y, w, h };
}

export function getPlotRect(plotIndex) {
  const bedIdx = Math.floor(plotIndex / 6);
  const local = plotIndex % 6;
  const bed = BED_DEFS[bedIdx];
  const col = local % bed.cols;
  const row = Math.floor(local / bed.cols);
  return {
    x: bed.x + bed.pad + col * (bed.plotW + bed.gap),
    y: bed.y + bed.pad + row * (bed.plotH + bed.gap),
    w: bed.plotW,
    h: bed.h ?? bed.plotH,
    bedIdx,
    col,
    row,
  };
}

export function getOrderRowRects(orders) {
  return orders.map((order, idx) => ({
    order,
    x: ORDERS_PANEL_RECT.x + 10,
    y: ORDERS_PANEL_RECT.y + 40 + idx * 74,
    w: ORDERS_PANEL_RECT.w - 20,
    h: 66,
  }));
}

export function getUpgradeRowRects(upgradeOrder) {
  return upgradeOrder.map((id, idx) => ({
    id,
    x: UPGRADES_PANEL_RECT.x + 10,
    y: UPGRADES_PANEL_RECT.y + 38 + idx * 50,
    w: UPGRADES_PANEL_RECT.w - 20,
    h: 44,
  }));
}

export function getToolSlotRects() {
  return TOOL_ORDER.map((id, i) => ({ id, x: 24 + i * 74, y: 638, w: 66, h: 64 }));
}

export function getSeedSlotRects(cropOrder) {
  return cropOrder.map((cropId, i) => ({ cropId, x: 344 + i * 98, y: 638, w: 90, h: 64 }));
}

export function getHarvestSlotRects(cropOrder) {
  return cropOrder.map((cropId, i) => ({ cropId, x: 854 + i * 58, y: 638, w: 52, h: 64 }));
}

export function getSellAllBtnRect() {
  return { x: 1152, y: 638, w: 104, h: 64 };
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function hitTestPlot(px, py) {
  for (let i = 0; i < 24; i++) {
    if (pointInRect(px, py, getPlotRect(i))) return i;
  }
  return -1;
}
