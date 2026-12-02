import { CROP_ORDER, getCropSpec } from './cropCatalog.js';
import {
  BOTTOM_DOCK_RECT,
  getSeedSlotRects,
  getSellAllBtnRect,
  getToolSlotRects,
  HARVEST_BASKET_RECT,
} from './gardenLayout.js';
import { getTotalHarvestCount, getTotalHarvestValue } from './inventoryLedger.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderCropIcon } from './renderCropStages.js';

export function renderBottomDock(ctx, state) {
  ctx.save();
  const ink = HUD_PARCHMENT_THEME.woodInk;

  ctx.fillStyle = 'rgba(30, 36, 30, 0.16)';
  ctx.beginPath();
  ctx.roundRect(BOTTOM_DOCK_RECT.x + 2, BOTTOM_DOCK_RECT.y + 3, BOTTOM_DOCK_RECT.w, BOTTOM_DOCK_RECT.h, 12);
  ctx.fill();

  ctx.fillStyle = 'rgba(253, 248, 236, 0.96)';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(BOTTOM_DOCK_RECT.x, BOTTOM_DOCK_RECT.y, BOTTOM_DOCK_RECT.w, BOTTOM_DOCK_RECT.h, 12);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#C9B996';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(273, 646);
  ctx.lineTo(273, 706);
  ctx.moveTo(1001, 646);
  ctx.lineTo(1001, 706);
  ctx.stroke();

  drawToolsSection(ctx, state);
  drawSeedsSection(ctx, state);
  drawHarvestBasketSummary(ctx, state);

  ctx.restore();
}

function drawToolsSection(ctx, state) {
  const slots = getToolSlotRects();
  const meta = {
    water: { label: 'CAN', key: '1' },
    harvest: { label: 'HARV', key: '2' },
    compost: { label: `RICH×${state.inventory.compost}`, key: '3' },
    cloche: { label: `BELL×${state.inventory.cloches ?? 0}`, key: '4' },
  };
  for (const slot of slots) {
    const active = state.activeTool === slot.id;
    drawSlotCard(ctx, slot, active);
    const info = meta[slot.id];

    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(info.key, slot.x + 5, slot.y + 12);

    drawToolMiniIcon(ctx, slot.id, slot.x + slot.w * 0.5, slot.y + (slot.id === 'water' ? 21 : 26));

    if (slot.id === 'water') {
      const pct = state.inventory.water / state.inventory.maxWater;
      ctx.fillStyle = '#D7D2C3';
      ctx.fillRect(slot.x + 7, slot.y + 35, slot.w - 14, 5);
      ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
      ctx.fillRect(slot.x + 7, slot.y + 35, (slot.w - 14) * pct, 5);
      ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
      ctx.lineWidth = 1;
      ctx.strokeRect(slot.x + 7, slot.y + 35, slot.w - 14, 5);
    }

    ctx.fillStyle = HUD_PARCHMENT_THEME.woodInk;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(info.label, slot.x + slot.w * 0.5, slot.y + 54);
  }
}

function drawSeedsSection(ctx, state) {
  const slots = getSeedSlotRects(CROP_ORDER);
  for (const slot of slots) {
    const spec = getCropSpec(slot.cropId);
    const active = state.activeTool === 'seed' && state.selectedSeed === slot.cropId;
    drawSlotCard(ctx, slot, active);

    ctx.fillStyle = spec.glasshouseHeirloom ? '#2563EB' : HUD_PARCHMENT_THEME.leaf;
    ctx.beginPath();
    ctx.roundRect(slot.x + 4, slot.y + 4, 28, 13, 4);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(spec.tag, slot.x + 18, slot.y + 13.5);

    const count = state.inventory.seeds[slot.cropId] ?? 0;
    ctx.fillStyle = '#1E4A2F';
    ctx.beginPath();
    ctx.roundRect(slot.x + slot.w - 27, slot.y + 3, 24, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`x${count}`, slot.x + slot.w - 15, slot.y + 13.5);

    renderCropIcon(ctx, slot.cropId, slot.x + slot.w * 0.5, slot.y + 30, 0.68);

    ctx.fillStyle = HUD_PARCHMENT_THEME.woodInk;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(spec.dockName ?? spec.shortName, slot.x + slot.w * 0.5, slot.y + 56);
  }
}

function drawHarvestBasketSummary(ctx, state) {
  const b = HARVEST_BASKET_RECT;
  const totalCount = getTotalHarvestCount(state.inventory);
  const totalValue = getTotalHarvestValue(state);
  drawSlotCard(ctx, b, totalCount > 0);

  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`BASKET (${totalCount})`, b.x + 8, b.y + 14);
  ctx.fillStyle = '#9E6100';
  ctx.textAlign = 'right';
  ctx.fillText(`${totalValue}g`, b.x + b.w - 8, b.y + 14);

  const held = CROP_ORDER.filter((id) => (state.inventory.harvest[id] ?? 0) > 0).slice(0, 4);
  if (held.length === 0) {
    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HARVEST CROPS', b.x + b.w * 0.5, b.y + 40);
  } else {
    for (let i = 0; i < held.length; i++) {
      const cid = held[i];
      const ix = b.x + 22 + i * 34;
      renderCropIcon(ctx, cid, ix, b.y + 34, 0.46);
      ctx.fillStyle = HUD_PARCHMENT_THEME.woodInk;
      ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`×${state.inventory.harvest[cid]}`, ix, b.y + 55);
    }
  }

  const sellBtn = getSellAllBtnRect();
  ctx.fillStyle = totalCount > 0 ? HUD_PARCHMENT_THEME.leaf : '#C8BEA6';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(sellBtn.x, sellBtn.y, sellBtn.w, sellBtn.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = totalCount > 0 ? '#FFFFFF' : HUD_PARCHMENT_THEME.woodInk;
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('[S] SELL', sellBtn.x + sellBtn.w * 0.5, sellBtn.y + 27);
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(totalValue > 0 ? `+${totalValue}g` : 'EMPTY', sellBtn.x + sellBtn.w * 0.5, sellBtn.y + 46);
}

function drawToolMiniIcon(ctx, toolId, cx, cy) {
  ctx.save();
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 1.6;
  if (toolId === 'water') {
    ctx.fillStyle = '#D47333';
    ctx.beginPath();
    ctx.roundRect(cx - 9, cy - 5, 16, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
    ctx.fillRect(cx - 8, cy - 1, 14, 3.5);
    ctx.beginPath();
    ctx.moveTo(cx + 7, cy);
    ctx.lineTo(cx + 15, cy - 8);
    ctx.stroke();
  } else if (toolId === 'harvest') {
    ctx.fillStyle = '#9E6135';
    ctx.fillRect(cx - 12, cy - 2, 10, 5);
    ctx.strokeRect(cx - 12, cy - 2, 10, 5);
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 6);
    ctx.lineTo(cx + 12, cy + 0.5);
    ctx.lineTo(cx - 2, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (toolId === 'compost') {
    ctx.fillStyle = '#6E4528';
    ctx.beginPath();
    ctx.roundRect(cx - 10, cy - 6, 20, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', cx, cy + 4);
  } else {
    ctx.fillStyle = 'rgba(214, 238, 255, 0.78)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 7, 12, 14, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawSlotCard(ctx, rect, active) {
  ctx.fillStyle = active ? HUD_PARCHMENT_THEME.activeCard : HUD_PARCHMENT_THEME.card;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = active ? 2.4 : 1.4;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();
}
