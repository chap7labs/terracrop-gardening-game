import { CROP_ORDER, getCropSpec } from './cropCatalog.js';
import {
  BOTTOM_DOCK_RECT,
  END_DAY_BTN_RECT,
  getHarvestSlotRects,
  getSeedSlotRects,
  getSellAllBtnRect,
  getToolSlotRects,
  MUTE_BTN_RECT,
  TOP_BAR_RECT,
} from './gardenLayout.js';
import { getEffectiveSellPrice, getTotalHarvestCount } from './inventoryLedger.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderCropIcon } from './renderCropStages.js';
import { getDayWeather, getFeaturedMarketCrop, getSeasonConfig, SEASON_LENGTH } from './seasonCalendar.js';

export function renderGardenHud(ctx, state) {
  ctx.save();
  drawTopBar(ctx, state);
  drawBottomDock(ctx, state);
  ctx.restore();
}

function drawTopBar(ctx, state) {
  drawParchmentBox(ctx, TOP_BAR_RECT.x, TOP_BAR_RECT.y, TOP_BAR_RECT.w, TOP_BAR_RECT.h, 12);

  const seasonCfg = getSeasonConfig(state.season);
  const isAutumn = seasonCfg.id === 'autumn';
  // Left season & day pill
  drawPill(ctx, 24, 18, 162, 40, isAutumn ? '#C4491D' : '#D9F0CE');
  ctx.fillStyle = isAutumn ? '#FFFFFF' : HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  const dayStr = String(state.day).padStart(2, '0');
  ctx.fillText(`${seasonCfg.label} · DAY ${dayStr}`, 105, 43);

  // 7-Day Season Calendar Strip
  const startX = 196;
  for (let d = 1; d <= SEASON_LENGTH; d++) {
    const cx = startX + (d - 1) * 74;
    const isCurrent = d === state.day;
    const isMarket = d === SEASON_LENGTH;
    ctx.fillStyle = isCurrent
      ? HUD_PARCHMENT_THEME.goldBright
      : isMarket
        ? '#F9E6B8'
        : HUD_PARCHMENT_THEME.card;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = isCurrent ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.roundRect(cx, 17, 70, 42, 7);
    ctx.fill();
    ctx.stroke();

    const weather = getDayWeather(state.season, d);
    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isMarket ? '★7 MKT' : isCurrent ? `▶ D${d}` : `D${d}`, cx + 35, 32);
    drawWeatherGlyph(ctx, cx + 35, 47, weather, isMarket);
  }

  // Market Bonus Preview Pill
  const featId = getFeaturedMarketCrop(state.season);
  const featSpec = getCropSpec(featId);
  drawPill(ctx, 722, 18, 236, 40, '#F7EBD0');
  renderCropIcon(ctx, featId, 742, 37, 0.44);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`DAY 7: 2x ${featSpec.shortName.toUpperCase()}`, 762, 42);

  // Coin Purse Pill
  drawPill(ctx, 966, 18, 98, 40, '#FAF0D2');
  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(985, 38, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.inventory.coins}g`, 1054, 43);

  // [E] END DAY CTA button
  drawButton(ctx, END_DAY_BTN_RECT, '[E] END DAY', HUD_PARCHMENT_THEME.terracotta, '#FFFFFF');

  // [M] Sound button
  drawButton(ctx, MUTE_BTN_RECT, state.muted ? '🔇' : '🔊', HUD_PARCHMENT_THEME.card, HUD_PARCHMENT_THEME.ink);
}

function drawBottomDock(ctx, state) {
  drawParchmentBox(ctx, BOTTOM_DOCK_RECT.x, BOTTOM_DOCK_RECT.y, BOTTOM_DOCK_RECT.w, BOTTOM_DOCK_RECT.h, 12);

  // Section Headers
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOOLS', 28, 634);
  ctx.fillText('SEEDS (PLANT / BUY)', 356, 634);
  ctx.fillText('HARVEST BASKET', 862, 634);

  // Vertical dividers
  ctx.strokeStyle = '#C9B996';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(342, 628);
  ctx.lineTo(342, 702);
  ctx.moveTo(848, 628);
  ctx.lineTo(848, 702);
  ctx.stroke();

  drawToolsSection(ctx, state);
  drawSeedsSection(ctx, state);
  drawHarvestSection(ctx, state);
}

function drawToolsSection(ctx, state) {
  const slots = getToolSlotRects();
  const meta = {
    water: { label: 'CAN', key: '1' },
    harvest: { label: 'TROWEL', key: '2' },
    compost: { label: `RICH x${state.inventory.compost}`, key: '3' },
    refill: { label: 'WELL', key: '4' },
  };
  for (const slot of slots) {
    const active = state.activeTool === slot.id;
    drawSlotCard(ctx, slot, active);
    const info = meta[slot.id];

    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(info.key, slot.x + 5, slot.y + 12);

    drawToolMiniIcon(ctx, slot.id, slot.x + slot.w * 0.5, slot.y + (slot.id === 'water' ? 20 : 25));

    if (slot.id === 'water') {
      // Live water fill bar with clean vertical clearance above "CAN"
      const pct = state.inventory.water / state.inventory.maxWater;
      ctx.fillStyle = '#D7D2C3';
      ctx.fillRect(slot.x + 8, slot.y + 34, slot.w - 16, 6);
      ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
      ctx.fillRect(slot.x + 8, slot.y + 34, (slot.w - 16) * pct, 6);
      ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
      ctx.lineWidth = 1;
      ctx.strokeRect(slot.x + 8, slot.y + 34, slot.w - 16, 6);
    }

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(info.label, slot.x + slot.w * 0.5, slot.y + 55);
  }
}

function drawSeedsSection(ctx, state) {
  const slots = getSeedSlotRects(CROP_ORDER);
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const spec = getCropSpec(slot.cropId);
    const active = state.activeTool === 'seed' && state.selectedSeed === slot.cropId;
    drawSlotCard(ctx, slot, active);

    // Schedule badge (1d/2d/3d/4d)
    ctx.fillStyle = HUD_PARCHMENT_THEME.leaf;
    ctx.beginPath();
    ctx.roundRect(slot.x + 4, slot.y + 4, 24, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(spec.tag, slot.x + 16, slot.y + 14);

    // Seed count
    const count = state.inventory.seeds[slot.cropId] ?? 0;
    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`x${count}`, slot.x + slot.w - 5, slot.y + 15);

    renderCropIcon(ctx, slot.cropId, slot.x + slot.w * 0.5, slot.y + 28, 0.52);

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${spec.shortName} · ${spec.seedCost}g`, slot.x + slot.w * 0.5, slot.y + 56);
  }
}

function drawHarvestSection(ctx, state) {
  const slots = getHarvestSlotRects(CROP_ORDER);
  const featId = getFeaturedMarketCrop(state.season);
  for (const slot of slots) {
    const count = state.inventory.harvest[slot.cropId] ?? 0;
    const price = getEffectiveSellPrice(slot.cropId, state.season, state.day, state.weather);
    const isBonus = state.day === SEASON_LENGTH && slot.cropId === featId;
    drawSlotCard(ctx, slot, isBonus);

    renderCropIcon(ctx, slot.cropId, slot.x + slot.w * 0.5, slot.y + 20, 0.45);

    ctx.fillStyle = count > 0 ? HUD_PARCHMENT_THEME.ink : HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`x${count}`, slot.x + slot.w * 0.5, slot.y + 42);

    ctx.fillStyle = isBonus ? '#B35300' : HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.fillText(isBonus ? `2x ${price}g` : `${price}g`, slot.x + slot.w * 0.5, slot.y + 55);
  }

  const sellBtn = getSellAllBtnRect();
  const totalCount = getTotalHarvestCount(state.inventory);
  drawButton(
    ctx,
    sellBtn,
    totalCount > 0 ? `[S] SELL (${totalCount})` : '[S] SELL',
    totalCount > 0 ? HUD_PARCHMENT_THEME.leaf : '#C8BEA6',
    totalCount > 0 ? '#FFFFFF' : HUD_PARCHMENT_THEME.ink,
  );
}

function drawToolMiniIcon(ctx, toolId, cx, cy) {
  ctx.save();
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.6;
  if (toolId === 'water') {
    ctx.fillStyle = '#D47333';
    ctx.beginPath();
    ctx.roundRect(cx - 9, cy - 6, 16, 13, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
    ctx.fillRect(cx - 8, cy - 1, 14, 4);
    ctx.beginPath();
    ctx.moveTo(cx + 7, cy);
    ctx.lineTo(cx + 16, cy - 8);
    ctx.stroke();
  } else if (toolId === 'harvest') {
    ctx.fillStyle = '#9E6135';
    ctx.fillRect(cx - 12, cy - 2, 10, 5);
    ctx.strokeRect(cx - 12, cy - 2, 10, 5);
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 5);
    ctx.lineTo(cx + 12, cy + 0.5);
    ctx.lineTo(cx - 2, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (toolId === 'compost') {
    ctx.fillStyle = '#6E4528';
    ctx.beginPath();
    ctx.roundRect(cx - 10, cy - 7, 20, 15, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', cx, cy + 4);
  } else {
    ctx.fillStyle = HUD_PARCHMENT_THEME.tealLight;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.quadraticCurveTo(cx + 8, cy + 2, cx, cy + 8);
    ctx.quadraticCurveTo(cx - 8, cy + 2, cx, cy - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawWeatherGlyph(ctx, cx, cy, weather, isMarket) {
  ctx.save();
  if (isMarket) {
    ctx.fillStyle = '#B86E00';
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2x COIN', cx, cy + 4);
    ctx.restore();
    return;
  }
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.3;
  if (weather === 'SUN') {
    ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (weather === 'RAIN') {
    ctx.fillStyle = HUD_PARCHMENT_THEME.tealLight;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.quadraticCurveTo(cx + 5, cy + 2, cx, cy + 6);
    ctx.quadraticCurveTo(cx - 5, cy + 2, cx, cy - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = HUD_PARCHMENT_THEME.leaf;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 2);
    ctx.quadraticCurveTo(cx, cy - 6, cx + 9, cy - 2);
    ctx.moveTo(cx - 7, cy + 3);
    ctx.quadraticCurveTo(cx + 2, cy + 6, cx + 8, cy + 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawParchmentBox(ctx, x, y, w, h, r) {
  ctx.fillStyle = 'rgba(30, 36, 30, 0.16)';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 4, w, h, r);
  ctx.fill();
  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
}

function drawPill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function drawSlotCard(ctx, rect, active) {
  ctx.fillStyle = active ? HUD_PARCHMENT_THEME.activeCard : HUD_PARCHMENT_THEME.card;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = active ? 2.4 : 1.4;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();
}

function drawButton(ctx, rect, label, fill, ink) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + 4.5);
}
