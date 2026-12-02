import { canFulfillOrder } from './almanacOrders.js';
import { CROP_ORDER, getCropSpec } from './cropCatalog.js';
import {
  BOTTOM_DOCK_RECT,
  END_DAY_BTN_RECT,
  getHarvestSlotRects,
  getOrderRowRects,
  getSeedSlotRects,
  getSellAllBtnRect,
  getToolSlotRects,
  getUpgradeRowRects,
  MUTE_BTN_RECT,
  ORDERS_PANEL_RECT,
  TOP_BAR_RECT,
  UPGRADES_PANEL_RECT,
} from './gardenLayout.js';
import { hasUpgrade, UPGRADE_CATALOG, UPGRADE_ORDER } from './gardenUpgrades.js';
import { getEffectiveSellPrice, getTotalHarvestCount } from './inventoryLedger.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderCropIcon } from './renderCropStages.js';
import { getDayWeather, getFeaturedMarketCrop, getSeasonConfig, SEASON_LENGTH } from './seasonCalendar.js';
import { getNextThreeDaysForecast } from './weather.js';

export function renderGardenHud(ctx, state) {
  ctx.save();
  drawTopBar(ctx, state);
  drawLeftOrdersPanel(ctx, state);
  drawLeftUpgradesPanel(ctx, state);
  drawBottomDock(ctx, state);
  ctx.restore();
}

function drawTopBar(ctx, state) {
  drawParchmentBox(ctx, TOP_BAR_RECT.x, TOP_BAR_RECT.y, TOP_BAR_RECT.w, TOP_BAR_RECT.h, 12);

  const seasonCfg = getSeasonConfig(state.season);
  const seasonColors = {
    spring: { fill: '#D9F0CE', ink: HUD_PARCHMENT_THEME.ink },
    summer: { fill: HUD_PARCHMENT_THEME.summerEmerald, ink: '#FFFFFF' },
    autumn: { fill: '#C4491D', ink: '#FFFFFF' },
    winter: { fill: HUD_PARCHMENT_THEME.frostBlue, ink: '#FFFFFF' },
  };
  const sStyle = seasonColors[seasonCfg.id] ?? seasonColors.spring;
  drawPill(ctx, 20, 16, 160, 46, sStyle.fill);
  ctx.fillStyle = sStyle.ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  const dayStr = String(state.day).padStart(2, '0');
  ctx.fillText(`${seasonCfg.label} · DAY ${dayStr}/${SEASON_LENGTH}`, 100, 36);
  const featSpec = getCropSpec(getFeaturedMarketCrop(state.season));
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText(`D12: 2x ${featSpec.shortName.toUpperCase()}`, 100, 53);

  // 12-Day Season Calendar Strip
  const startX = 188;
  for (let d = 1; d <= SEASON_LENGTH; d++) {
    const cx = startX + (d - 1) * 34;
    const isCurrent = d === state.day;
    const isMarket = d === SEASON_LENGTH;
    ctx.fillStyle = isCurrent
      ? HUD_PARCHMENT_THEME.goldBright
      : isMarket
        ? '#F9E6B8'
        : d < state.day
          ? '#E6DFCE'
          : HUD_PARCHMENT_THEME.card;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = isCurrent ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.roundRect(cx, 16, 32, 46, 6);
    ctx.fill();
    ctx.stroke();

    const weather = getDayWeather(state.season, d);
    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isMarket ? '★12' : `${d}`, cx + 16, 30);
    drawWeatherGlyph(ctx, cx + 16, 46, weather, isMarket);
  }

  // NEXT 3 DAYS Weather Forecast Strip
  drawPill(ctx, 602, 16, 394, 46, '#F7EBD0');
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NEXT', 610, 35);
  ctx.fillText('3D:', 610, 49);

  const forecast = getNextThreeDaysForecast(state.season, state.day, SEASON_LENGTH);
  for (let i = 0; i < forecast.length; i++) {
    const f = forecast[i];
    const fx = 640 + i * 116;
    const badgeFill =
      f.weather === 'RAIN' ? '#DCF1F4' : f.weather === 'FROST' ? '#E4ECFA' : '#FFF4CC';
    drawPill(ctx, fx, 21, 112, 36, badgeFill);
    drawWeatherGlyph(ctx, fx + 15, 39, f.weather, false);
    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`D${f.day} ${f.weather}`, fx + 27, 35);
    ctx.fillStyle = f.weather === 'FROST' ? '#B5381D' : HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
    ctx.fillText(f.effect, fx + 27, 49);
  }

  // Coin Purse
  drawPill(ctx, 1002, 16, 86, 46, '#FAF0D2');
  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(1019, 39, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.inventory.coins}g`, 1080, 44);

  drawDuskBellButton(ctx, END_DAY_BTN_RECT);
  drawButton(ctx, MUTE_BTN_RECT, state.muted ? '🔇' : '🔊', HUD_PARCHMENT_THEME.card, HUD_PARCHMENT_THEME.ink);
}

function drawDuskBellButton(ctx, rect) {
  ctx.fillStyle = HUD_PARCHMENT_THEME.terracotta;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();

  // Mini brass bell icon
  const bx = rect.x + 17;
  const by = rect.y + 22;
  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bx - 6, by + 5);
  ctx.quadraticCurveTo(bx - 5, by - 7, bx, by - 7);
  ctx.quadraticCurveTo(bx + 5, by - 7, bx + 6, by + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('[E] DUSK BELL', rect.x + 29, rect.y + 26.5);
}

function drawLeftOrdersPanel(ctx, state) {
  const p = ORDERS_PANEL_RECT;
  drawParchmentBox(ctx, p.x, p.y, p.w, p.h, 12);

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ALMANAC ORDERS', p.x + 12, p.y + 24);

  const rows = getOrderRowRects(state.orders);
  for (const row of rows) {
    const o = row.order;
    const spec = getCropSpec(o.cropId);
    const have = state.inventory.harvest[o.cropId] ?? 0;
    const ready = canFulfillOrder(state, o);

    ctx.fillStyle = o.completed
      ? '#E5F2DB'
      : ready
        ? '#FBE6A2'
        : o.expired
          ? '#ECE4D2'
          : HUD_PARCHMENT_THEME.card;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = ready ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.roundRect(row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    ctx.stroke();

    renderCropIcon(ctx, o.cropId, row.x + 22, row.y + 28, 0.54);

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${o.qty}x ${spec.shortName}`, row.x + 42, row.y + 20);

    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(`By D${o.byDay} · +${o.bonusPct}%`, row.x + 42, row.y + 37);

    ctx.fillStyle = '#9E6100';
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillText(`${o.payout}g`, row.x + 42, row.y + 55);

    const badgeText = o.completed ? 'DONE ✓' : ready ? 'SHIP!' : o.expired ? 'LATE' : `${have}/${o.qty}`;
    const badgeFill = o.completed ? HUD_PARCHMENT_THEME.leaf : ready ? '#D97706' : '#E2D8C3';
    const badgeInk = o.completed || ready ? '#FFFFFF' : HUD_PARCHMENT_THEME.ink;
    ctx.fillStyle = badgeFill;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(row.x + row.w - 54, row.y + 38, 48, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = badgeInk;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, row.x + row.w - 30, row.y + 51.5);
  }
}

function drawLeftUpgradesPanel(ctx, state) {
  const p = UPGRADES_PANEL_RECT;
  drawParchmentBox(ctx, p.x, p.y, p.w, p.h, 12);

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('UPGRADES & BARREL', p.x + 12, p.y + 24);

  const rows = getUpgradeRowRects(UPGRADE_ORDER);
  for (const row of rows) {
    const spec = UPGRADE_CATALOG[row.id];
    const owned = hasUpgrade(state, row.id);
    const canBuy = !owned && state.inventory.coins >= spec.cost;

    ctx.fillStyle = owned ? '#E5F2DB' : canBuy ? '#FAF0D2' : HUD_PARCHMENT_THEME.card;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = owned ? 2 : 1.4;
    ctx.beginPath();
    ctx.roundRect(row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(spec.name, row.x + 8, row.y + 18);

    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.fillText(spec.shortDesc, row.x + 8, row.y + 34);

    ctx.fillStyle = owned ? HUD_PARCHMENT_THEME.leaf : canBuy ? '#B45309' : '#B5AC98';
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(row.x + row.w - 50, row.y + 11, 44, 22, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = owned || canBuy ? '#FFFFFF' : HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(owned ? 'OWN ✓' : `${spec.cost}g`, row.x + row.w - 28, row.y + 25.5);
  }

  const bx = p.x + 10;
  const by = p.y + 194;
  drawPill(ctx, bx, by, p.w - 20, 40, '#DCF1F4');
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RAIN BARREL', bx + 8, by + 15);
  ctx.textAlign = 'right';
  ctx.fillText(`${state.inventory.rainBarrel}/${state.inventory.maxRainBarrel}`, bx + p.w - 28, by + 15);

  const pct = state.inventory.rainBarrel / state.inventory.maxRainBarrel;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx + 8, by + 22, p.w - 36, 9);
  ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
  ctx.fillRect(bx + 8, by + 22, (p.w - 36) * pct, 9);
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(bx + 8, by + 22, p.w - 36, 9);
}

function drawBottomDock(ctx, state) {
  drawParchmentBox(ctx, BOTTOM_DOCK_RECT.x, BOTTOM_DOCK_RECT.y, BOTTOM_DOCK_RECT.w, BOTTOM_DOCK_RECT.h, 12);

  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOOLS', 24, 631);
  ctx.fillText('SEEDS (PLANT / BUY)', 344, 631);
  ctx.fillText('HARVEST BASKET', 854, 631);

  ctx.strokeStyle = '#C9B996';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(330, 624);
  ctx.lineTo(330, 702);
  ctx.moveTo(840, 624);
  ctx.lineTo(840, 702);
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

    drawToolMiniIcon(ctx, slot.id, slot.x + slot.w * 0.5, slot.y + (slot.id === 'water' ? 21 : 26));

    if (slot.id === 'water') {
      const pct = state.inventory.water / state.inventory.maxWater;
      ctx.fillStyle = '#D7D2C3';
      ctx.fillRect(slot.x + 8, slot.y + 36, slot.w - 16, 6);
      ctx.fillStyle = HUD_PARCHMENT_THEME.teal;
      ctx.fillRect(slot.x + 8, slot.y + 36, (slot.w - 16) * pct, 6);
      ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
      ctx.lineWidth = 1;
      ctx.strokeRect(slot.x + 8, slot.y + 36, slot.w - 16, 6);
    }

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(info.label, slot.x + slot.w * 0.5, slot.y + 57);
  }
}

function drawSeedsSection(ctx, state) {
  const slots = getSeedSlotRects(CROP_ORDER);
  for (const slot of slots) {
    const spec = getCropSpec(slot.cropId);
    const active = state.activeTool === 'seed' && state.selectedSeed === slot.cropId;
    drawSlotCard(ctx, slot, active);

    ctx.fillStyle = HUD_PARCHMENT_THEME.leaf;
    ctx.beginPath();
    ctx.roundRect(slot.x + 4, slot.y + 4, 24, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(spec.tag, slot.x + 16, slot.y + 14);

    const count = state.inventory.seeds[slot.cropId] ?? 0;
    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`x${count}`, slot.x + slot.w - 5, slot.y + 15);

    renderCropIcon(ctx, slot.cropId, slot.x + slot.w * 0.5, slot.y + 29, 0.52);

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${spec.shortName} · ${spec.seedCost}g`, slot.x + slot.w * 0.5, slot.y + 58);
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
    ctx.fillText(`x${count}`, slot.x + slot.w * 0.5, slot.y + 43);

    ctx.fillStyle = isBonus ? '#B35300' : HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.fillText(isBonus ? `2x ${price}g` : `${price}g`, slot.x + slot.w * 0.5, slot.y + 57);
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
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2x', cx, cy + 4);
    ctx.restore();
    return;
  }
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.3;
  if (weather === 'SUN') {
    ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
    ctx.beginPath();
    ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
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
  } else if (weather === 'FROST') {
    ctx.strokeStyle = '#3B6FD4';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy);
    ctx.lineTo(cx + 5, cy);
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx, cy + 5);
    ctx.moveTo(cx - 3.5, cy - 3.5);
    ctx.lineTo(cx + 3.5, cy + 3.5);
    ctx.moveTo(cx - 3.5, cy + 3.5);
    ctx.lineTo(cx + 3.5, cy - 3.5);
    ctx.stroke();
  } else {
    ctx.strokeStyle = HUD_PARCHMENT_THEME.leaf;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 2);
    ctx.quadraticCurveTo(cx, cy - 5, cx + 7, cy - 2);
    ctx.moveTo(cx - 5, cy + 3);
    ctx.quadraticCurveTo(cx + 2, cy + 5, cx + 7, cy + 2);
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
  ctx.lineWidth = 1.5;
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
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + 4.5);
}
