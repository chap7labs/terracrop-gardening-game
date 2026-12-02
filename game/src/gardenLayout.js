export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const HORIZON_Y = 150;
export const TERRACE_TOP_Y = 202;

export const TOP_BAR_RECT = { x: 10, y: 6, w: 1260, h: 50 };
export const END_DAY_BTN_RECT = { x: 1098, y: 12, w: 126, h: 38 };
export const MUTE_BTN_RECT = { x: 1230, y: 12, w: 34, h: 38 };

export const FLOATING_ORDER_RECT = { x: 14, y: 62, w: 222, h: 94 };
export const ORDER_SHIP_BTN_RECT = { x: 160, y: 88, w: 66, h: 24 };
export const UPGRADES_STRIP_RECT = { x: 18, y: 126, w: 142, h: 24 };
export const ORDERS_TAB_RECT = { x: 164, y: 127, w: 30, h: 22 };
export const UPGRADES_TAB_RECT = { x: 198, y: 127, w: 30, h: 22 };
export const DRAWER_RECT = { x: 14, y: 162, w: 268, h: 316 };
export const UPGRADES_DRAWER_RECT = { x: 644, y: 204, w: 618, h: 424 };

export const GLASSHOUSE_RECT = { x: 938, y: 62, w: 324, h: 136 };
export const GLASSHOUSE_PLOTS = [
  { x: 970, y: 122, w: 122, h: 66, inGlasshouse: true, bedIdx: 4, col: 0, row: 0 },
  { x: 1106, y: 122, w: 122, h: 66, inGlasshouse: true, bedIdx: 4, col: 1, row: 0 },
];

export const WELL_RECT = { x: 1150, y: 222, w: 98, h: 102 };
export const RAIN_BARREL_RECT = { x: 1152, y: 342, w: 94, h: 92 };
export const COMPOST_CRATE_RECT = { x: 1152, y: 452, w: 94, h: 82 };
export const MARKET_CRATE_RECT = { x: 1150, y: 548, w: 98, h: 78 };

export const BOTTOM_DOCK_RECT = { x: 10, y: 638, w: 1260, h: 76 };
export const HARVEST_BASKET_RECT = { x: 1008, y: 646, w: 148, h: 60 };
export const TITLE_BANNER_RECT = { x: 344, y: 150, w: 572, h: 42 };
export const TITLE_CTA_RECT = { x: 726, y: 155, w: 182, h: 32 };
export const DAYEND_CARD_RECT = { x: 632, y: 204, w: 630, h: 424 };
export const DAYEND_CTA_RECT = { x: 656, y: 554, w: 582, h: 54 };

export const BED_DEFS = [
  { id: 0, label: 'BED I', x: 48, y: 212, cols: 3, rows: 2, plotW: 132, plotH: 78, gap: 9, pad: 12 },
  { id: 1, label: 'BED II', x: 686, y: 212, cols: 3, rows: 2, plotW: 132, plotH: 78, gap: 9, pad: 12 },
  { id: 2, label: 'BED III', x: 48, y: 432, cols: 3, rows: 2, plotW: 132, plotH: 78, gap: 9, pad: 12 },
  { id: 3, label: 'BED IV', x: 686, y: 432, cols: 3, rows: 2, plotW: 132, plotH: 78, gap: 9, pad: 12 },
];

export const TOTAL_PLOT_COUNT = 26;
export const TOOL_ORDER = ['water', 'harvest', 'compost', 'cloche'];

export function getBedOuterRect(bed) {
  const w = bed.pad * 2 + bed.cols * bed.plotW + (bed.cols - 1) * bed.gap;
  const h = bed.pad * 2 + bed.rows * bed.plotH + (bed.rows - 1) * bed.gap;
  return { x: bed.x, y: bed.y, w, h };
}

export function getPlotRect(plotIndex) {
  if (plotIndex >= 24 && plotIndex < TOTAL_PLOT_COUNT) {
    return { ...GLASSHOUSE_PLOTS[plotIndex - 24] };
  }
  const bedIdx = Math.floor(plotIndex / 6);
  const local = plotIndex % 6;
  const bed = BED_DEFS[bedIdx];
  const col = local % bed.cols;
  const row = Math.floor(local / bed.cols);
  return {
    x: bed.x + bed.pad + col * (bed.plotW + bed.gap),
    y: bed.y + bed.pad + row * (bed.plotH + bed.gap),
    w: bed.plotW,
    h: bed.plotH,
    inGlasshouse: false,
    bedIdx,
    col,
    row,
  };
}

export function getDrawerOrderRowRects(orders) {
  return orders.map((order, idx) => ({
    order,
    x: DRAWER_RECT.x + 12,
    y: DRAWER_RECT.y + 40 + idx * 66,
    w: DRAWER_RECT.w - 24,
    h: 58,
  }));
}

export function getUpgradeCardRects(upgradeOrder) {
  return upgradeOrder.map((id, idx) => ({
    id,
    x: UPGRADES_DRAWER_RECT.x + 22 + (idx % 2) * 296,
    y: UPGRADES_DRAWER_RECT.y + 72 + Math.floor(idx / 2) * 124,
    w: 278,
    h: 112,
  }));
}

export function getToolSlotRects() {
  return TOOL_ORDER.map((id, i) => ({ id, x: 20 + i * 63, y: 646, w: 58, h: 60 }));
}

export function getSeedSlotRects(cropOrder) {
  return cropOrder.map((cropId, i) => ({ cropId, x: 280 + i * 90, y: 646, w: 84, h: 60 }));
}

export function getSellAllBtnRect() {
  return { x: 1164, y: 646, w: 96, h: 60 };
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function hitTestPlot(px, py) {
  for (let i = 0; i < TOTAL_PLOT_COUNT; i++) {
    if (pointInRect(px, py, getPlotRect(i))) return i;
  }
  return -1;
}
