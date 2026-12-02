import { canFulfillOrder, getPriorityOrder } from './almanacOrders.js';
import { getCropSpec } from './cropCatalog.js';
import {
  END_DAY_BTN_RECT,
  FLOATING_ORDER_RECT,
  MUTE_BTN_RECT,
  ORDER_SHIP_BTN_RECT,
  ORDERS_TAB_RECT,
  TOP_BAR_RECT,
  UPGRADES_STRIP_RECT,
  UPGRADES_TAB_RECT,
} from './gardenLayout.js';
import { hasUpgrade } from './gardenUpgrades.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderCropIcon } from './renderCropStages.js';
import { getDayWeather, getFeaturedMarketCrop, getSeasonConfig, SEASON_LENGTH } from './seasonCalendar.js';
import { getNextThreeDaysForecast } from './weather.js';

export function renderTopBar(ctx, state) {
  ctx.save();
  drawTopRibbon(ctx, state);
  if (state.phase === 'playing' || state.phase === 'title') {
    drawFloatingOrderAndUpgrades(ctx, state);
  }
  ctx.restore();
}

function drawTopRibbon(ctx, state) {
  const ink = HUD_PARCHMENT_THEME.woodInk;
  ctx.fillStyle = 'rgba(30, 36, 30, 0.16)';
  ctx.beginPath();
  ctx.roundRect(TOP_BAR_RECT.x + 2, TOP_BAR_RECT.y + 3, TOP_BAR_RECT.w, TOP_BAR_RECT.h, 11);
  ctx.fill();

  ctx.fillStyle = 'rgba(253, 248, 236, 0.95)';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(TOP_BAR_RECT.x, TOP_BAR_RECT.y, TOP_BAR_RECT.w, TOP_BAR_RECT.h, 11);
  ctx.fill();
  ctx.stroke();

  const seasonCfg = getSeasonConfig(state.season);
  const seasonColors = {
    spring: { fill: '#D9F0CE', ink: HUD_PARCHMENT_THEME.ink },
    summer: { fill: HUD_PARCHMENT_THEME.summerEmerald, ink: '#FFFFFF' },
    autumn: { fill: '#C4491D', ink: '#FFFFFF' },
    winter: { fill: HUD_PARCHMENT_THEME.frostBlue, ink: '#FFFFFF' },
  };
  const sStyle = seasonColors[seasonCfg.id] ?? seasonColors.spring;
  drawPill(ctx, 18, 12, 162, 38, sStyle.fill);
  ctx.fillStyle = sStyle.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  const dayStr = String(state.day).padStart(2, '0');
  ctx.fillText(`${seasonCfg.label} · DAY ${dayStr}/${SEASON_LENGTH}`, 99, 29);
  const featSpec = getCropSpec(getFeaturedMarketCrop(state.season));
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`D12: 2x ${featSpec.shortName.toUpperCase()}`, 99, 43);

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
    ctx.strokeStyle = ink;
    ctx.lineWidth = isCurrent ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.roundRect(cx, 12, 32, 38, 6);
    ctx.fill();
    ctx.stroke();

    const weather = getDayWeather(state.season, d);
    ctx.fillStyle = ink;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isMarket ? '★12' : `${d}`, cx + 16, 24);
    drawWeatherGlyph(ctx, cx + 16, 38, weather, isMarket);
  }

  // Airy 3-Day Forecast Pills (no redundant outer wrapper)
  const forecast = getNextThreeDaysForecast(state.season, state.day, SEASON_LENGTH);
  for (let i = 0; i < forecast.length; i++) {
    const f = forecast[i];
    const fx = 604 + i * 130;
    const badgeFill =
      f.weather === 'RAIN' ? '#DCF1F4' : f.weather === 'FROST' ? '#E4ECFA' : '#FFF4CC';
    drawPill(ctx, fx, 13, 124, 36, badgeFill);
    drawWeatherGlyph(ctx, fx + 15, 31, f.weather, false);
    ctx.fillStyle = ink;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`D${f.day} ${f.weather}`, fx + 27, 27);
    ctx.fillStyle = f.weather === 'FROST' ? '#B5381D' : HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.fillText(f.effect, fx + 27, 41);
  }

  // Coin Purse
  drawPill(ctx, 1000, 12, 90, 38, '#FAF0D2');
  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(1017, 31, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = 'bold 14.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.inventory.coins}g`, 1082, 36);

  drawDuskBellButton(ctx, END_DAY_BTN_RECT);
  drawMiniButton(ctx, MUTE_BTN_RECT, state.muted ? '🔇' : '🔊');
}

function drawFloatingOrderAndUpgrades(ctx, state) {
  const r = FLOATING_ORDER_RECT;
  const ink = HUD_PARCHMENT_THEME.woodInk;

  ctx.fillStyle = 'rgba(30, 36, 30, 0.16)';
  ctx.beginPath();
  ctx.roundRect(r.x + 2, r.y + 3, r.w, r.h, 10);
  ctx.fill();

  ctx.fillStyle = 'rgba(253, 248, 236, 0.95)';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.stroke();

  const order = getPriorityOrder(state);
  const doneCount = state.orders.filter((o) => o.completed).length;

  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ALMANAC ORDER', r.x + 10, r.y + 15);
  ctx.textAlign = 'right';
  ctx.fillText(`${doneCount}/${state.orders.length} DONE`, r.x + r.w - 10, r.y + 15);

  if (order) {
    const spec = getCropSpec(order.cropId);
    const have = state.inventory.harvest[order.cropId] ?? 0;
    const ready = canFulfillOrder(state, order);

    renderCropIcon(ctx, order.cropId, r.x + 25, r.y + 39, 0.46);

    ctx.fillStyle = ink;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${order.qty}x ${spec.shortName}`, r.x + 48, r.y + 34);
    ctx.fillStyle = '#9E6100';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(`D${order.byDay} · +${order.payout}g`, r.x + 48, r.y + 50);

    const b = ORDER_SHIP_BTN_RECT;
    ctx.fillStyle = order.completed ? HUD_PARCHMENT_THEME.leaf : ready ? '#D97706' : '#E2D8C3';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = order.completed || ready ? '#FFFFFF' : ink;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    const label = order.completed ? 'DONE ✓' : ready ? 'SHIP!' : `${have}/${order.qty}`;
    ctx.fillText(label, b.x + b.w * 0.5, b.y + 15.5);
  }

  drawTabPill(ctx, ORDERS_TAB_RECT, '[O] ORDERS', state.openDrawer === 'orders');
  const ownedCount = Object.values(state.upgrades || {}).filter(Boolean).length;
  drawTabPill(ctx, UPGRADES_TAB_RECT, `[U] SHOP ${ownedCount}/3`, state.openDrawer === 'upgrades');
  drawVisibleUpgradesStrip(ctx, state);
}

function drawVisibleUpgradesStrip(ctx, state) {
  const s = UPGRADES_STRIP_RECT;
  const ink = HUD_PARCHMENT_THEME.woodInk;
  const items = [
    { id: 'big_can', label: 'CAN' },
    { id: 'clay_olla', label: 'OLLA' },
    { id: 'rich_compost', label: 'RICH' },
  ];
  const pillW = 70;
  for (let i = 0; i < items.length; i++) {
    const owned = hasUpgrade(state, items[i].id);
    const px = s.x + i * 76;
    ctx.fillStyle = owned ? '#D5EFCA' : 'rgba(253, 248, 236, 0.92)';
    ctx.strokeStyle = owned ? '#2E6F3A' : ink;
    ctx.lineWidth = owned ? 1.8 : 1.4;
    ctx.beginPath();
    ctx.roundRect(px, s.y, pillW, s.h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = owned ? '#1D5228' : HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(owned ? `✓ ${items[i].label}` : items[i].label, px + pillW * 0.5, s.y + 17);
  }
}

function drawTabPill(ctx, rect, label, active) {
  ctx.fillStyle = active ? HUD_PARCHMENT_THEME.activeCard : 'rgba(253, 248, 236, 0.94)';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = active ? 2 : 1.5;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + 14);
}

function drawDuskBellButton(ctx, rect) {
  ctx.fillStyle = HUD_PARCHMENT_THEME.terracotta;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();

  const bx = rect.x + 17;
  const by = rect.y + 19;
  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(bx - 5.5, by + 4.5);
  ctx.quadraticCurveTo(bx - 4.5, by - 6.5, bx, by - 6.5);
  ctx.quadraticCurveTo(bx + 4.5, by - 6.5, bx + 5.5, by + 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('[E] DUSK BELL', rect.x + 29, rect.y + 23.5);
}

function drawWeatherGlyph(ctx, cx, cy, weather, isMarket) {
  ctx.save();
  if (isMarket) {
    ctx.fillStyle = '#B86E00';
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2x', cx, cy + 3.5);
    ctx.restore();
    return;
  }
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 1.2;
  if (weather === 'SUN') {
    ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (weather === 'RAIN') {
    ctx.fillStyle = HUD_PARCHMENT_THEME.tealLight;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5.5);
    ctx.quadraticCurveTo(cx + 4.5, cy + 1.5, cx, cy + 5.5);
    ctx.quadraticCurveTo(cx - 4.5, cy + 1.5, cx, cy - 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (weather === 'FROST') {
    ctx.strokeStyle = '#3B6FD4';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(cx - 4.5, cy);
    ctx.lineTo(cx + 4.5, cy);
    ctx.moveTo(cx, cy - 4.5);
    ctx.lineTo(cx, cy + 4.5);
    ctx.moveTo(cx - 3.2, cy - 3.2);
    ctx.lineTo(cx + 3.2, cy + 3.2);
    ctx.moveTo(cx - 3.2, cy + 3.2);
    ctx.lineTo(cx + 3.2, cy - 3.2);
    ctx.stroke();
  } else {
    ctx.strokeStyle = HUD_PARCHMENT_THEME.leaf;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 1.5);
    ctx.quadraticCurveTo(cx, cy - 4.5, cx + 6, cy - 1.5);
    ctx.moveTo(cx - 4.5, cy + 2.5);
    ctx.quadraticCurveTo(cx + 2, cy + 4.5, cx + 6, cy + 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function drawMiniButton(ctx, rect, label) {
  ctx.fillStyle = HUD_PARCHMENT_THEME.card;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + 4.5);
}
