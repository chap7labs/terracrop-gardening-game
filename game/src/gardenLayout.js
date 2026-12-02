export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const TOP_BAR_RECT = { x: 14, y: 10, w: 1252, h: 56 };
export const END_DAY_BTN_RECT = { x: 1074, y: 18, w: 138, h: 40 };
export const MUTE_BTN_RECT = { x: 1220, y: 18, w: 36, h: 40 };

export const BOTTOM_DOCK_RECT = { x: 14, y: 618, w: 1252, h: 92 };
export const WELL_RECT = { x: 24, y: 274, w: 94, h: 134 };

export const TITLE_CTA_RECT = { x: 726, y: 316, w: 196, h: 36 };
export const DAYEND_CARD_RECT = { x: 678, y: 88, w: 572, h: 510 };
export const DAYEND_CTA_RECT = { x: 718, y: 526, w: 492, h: 52 };

export const BED_DEFS = [
  { id: 0, label: 'BED I', x: 146, y: 84, cols: 3, rows: 2, plotW: 124, plotH: 90, gap: 10, pad: 14 },
  { id: 1, label: 'BED II', x: 706, y: 84, cols: 3, rows: 2, plotW: 124, plotH: 90, gap: 10, pad: 14 },
  { id: 2, label: 'BED III', x: 146, y: 368, cols: 3, rows: 2, plotW: 124, plotH: 90, gap: 10, pad: 14 },
  { id: 3, label: 'BED IV', x: 706, y: 368, cols: 3, rows: 2, plotW: 124, plotH: 90, gap: 10, pad: 14 },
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
    h: bed.plotH,
    bedIdx,
    col,
    row,
  };
}

export function getToolSlotRects() {
  const rects = [];
  for (let i = 0; i < 4; i++) {
    rects.push({ id: TOOL_ORDER[i], x: 28 + i * 76, y: 642, w: 68, h: 60 });
  }
  return rects;
}

export function getSeedSlotRects(cropOrder) {
  const rects = [];
  for (let i = 0; i < cropOrder.length; i++) {
    rects.push({ cropId: cropOrder[i], x: 356 + i * 96, y: 642, w: 88, h: 60 });
  }
  return rects;
}

export function getHarvestSlotRects(cropOrder) {
  const rects = [];
  for (let i = 0; i < cropOrder.length; i++) {
    rects.push({ cropId: cropOrder[i], x: 862 + i * 56, y: 642, w: 50, h: 60 });
  }
  return rects;
}

export function getSellAllBtnRect() {
  return { x: 1152, y: 642, w: 98, h: 60 };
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
