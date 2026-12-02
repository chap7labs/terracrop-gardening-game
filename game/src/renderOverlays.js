import { canFulfillOrder } from './almanacOrders.js';
import { getCropSpec } from './cropCatalog.js';
import {
  DAYEND_CARD_RECT,
  DAYEND_CTA_RECT,
  DRAWER_RECT,
  getDrawerOrderRowRects,
  getDrawerUpgradeRowRects,
  TITLE_BANNER_RECT,
  TITLE_CTA_RECT,
} from './gardenLayout.js';
import { hasUpgrade, UPGRADE_CATALOG, UPGRADE_ORDER } from './gardenUpgrades.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderCropIcon } from './renderCropStages.js';
import { getWeatherEffectSummary } from './weather.js';

function drawRoundBox(ctx, x, y, w, h, r, fill, stroke = HUD_PARCHMENT_THEME.ink, lw = 1.8) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawCardShell(ctx, c, shadowAlpha) {
  drawRoundBox(ctx, c.x + 5, c.y + 7, c.w, c.h, 16, `rgba(20, 24, 34, ${shadowAlpha})`, null);
  drawRoundBox(ctx, c.x, c.y, c.w, c.h, 16, HUD_PARCHMENT_THEME.bg, HUD_PARCHMENT_THEME.ink, 2.6);
}

function drawCtaButton(ctx, rect, label) {
  drawRoundBox(ctx, rect.x, rect.y, rect.w, rect.h, 10, HUD_PARCHMENT_THEME.leaf, HUD_PARCHMENT_THEME.ink, 2.2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + 29);
}

export function renderGardenOverlays(ctx, state) {
  drawParticles(ctx, state);
  if (state.openDrawer === 'orders') {
    drawOrdersDrawer(ctx, state);
  } else if (state.openDrawer === 'upgrades') {
    drawUpgradesDrawer(ctx, state);
  }

  if (state.phase === 'title') {
    drawTitleBanner(ctx);
  } else if (state.phase === 'dayend' && state.daySummary) {
    if (state.daySummary.isFestival) {
      drawFestivalFinaleLedger(ctx, state.daySummary);
    } else {
      drawDayEndAlmanac(ctx, state.daySummary);
    }
  }
}

function drawOrdersDrawer(ctx, state) {
  const d = DRAWER_RECT;
  drawRoundBox(ctx, d.x + 3, d.y + 4, d.w, d.h, 12, 'rgba(30, 36, 30, 0.22)', null);
  drawRoundBox(ctx, d.x, d.y, d.w, d.h, 12, HUD_PARCHMENT_THEME.bg, HUD_PARCHMENT_THEME.ink, 2.2);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEASON ALMANAC ORDERS', d.x + 14, d.y + 24);

  for (const row of getDrawerOrderRowRects(state.orders)) {
    const o = row.order;
    const spec = getCropSpec(o.cropId);
    const have = state.inventory.harvest[o.cropId] ?? 0;
    const ready = canFulfillOrder(state, o);

    drawRoundBox(ctx, row.x, row.y, row.w, row.h, 8, o.completed ? '#E5F2DB' : ready ? '#FBE6A2' : HUD_PARCHMENT_THEME.card, HUD_PARCHMENT_THEME.ink, ready ? 2 : 1.4);
    renderCropIcon(ctx, o.cropId, row.x + 22, row.y + 28, 0.48);

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${o.qty}x ${spec.shortName}`, row.x + 44, row.y + 22);
    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(`By D${o.byDay} · +${o.bonusPct}% · ${o.payout}g`, row.x + 44, row.y + 42);

    drawRoundBox(ctx, row.x + row.w - 58, row.y + 18, 50, 22, 5, o.completed ? HUD_PARCHMENT_THEME.leaf : ready ? '#D97706' : '#E2D8C3', HUD_PARCHMENT_THEME.ink, 1.4);
    ctx.fillStyle = o.completed || ready ? '#FFFFFF' : HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(o.completed ? 'DONE' : ready ? 'SHIP!' : `${have}/${o.qty}`, row.x + row.w - 33, row.y + 32.5);
  }
}

function drawUpgradesDrawer(ctx, state) {
  const d = DRAWER_RECT;
  drawRoundBox(ctx, d.x + 3, d.y + 4, d.w, d.h, 12, 'rgba(30, 36, 30, 0.22)', null);
  drawRoundBox(ctx, d.x, d.y, d.w, d.h, 12, HUD_PARCHMENT_THEME.bg, HUD_PARCHMENT_THEME.ink, 2.2);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GARDEN TOOLS & SHOP', d.x + 14, d.y + 24);

  for (const row of getDrawerUpgradeRowRects(UPGRADE_ORDER)) {
    const spec = UPGRADE_CATALOG[row.id];
    const owned = hasUpgrade(state, row.id);
    const canBuy = !owned && state.inventory.coins >= spec.cost;

    drawRoundBox(ctx, row.x, row.y, row.w, row.h, 8, owned ? '#E5F2DB' : canBuy ? '#FAF0D2' : HUD_PARCHMENT_THEME.card, HUD_PARCHMENT_THEME.ink, owned ? 2 : 1.4);
    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(spec.name, row.x + 10, row.y + 21);
    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(spec.shortDesc, row.x + 10, row.y + 39);

    drawRoundBox(ctx, row.x + row.w - 58, row.y + 15, 50, 24, 5, owned ? HUD_PARCHMENT_THEME.leaf : canBuy ? '#B45309' : '#B5AC98', HUD_PARCHMENT_THEME.ink, 1.4);
    ctx.fillStyle = owned || canBuy ? '#FFFFFF' : HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(owned ? 'OWN ✓' : `${spec.cost}g`, row.x + row.w - 33, row.y + 30.5);
  }

  drawRoundBox(ctx, d.x + 12, d.y + 238, d.w - 24, 56, 8, '#DCF1F4', HUD_PARCHMENT_THEME.ink, 1.5);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`RAIN BARREL: ${state.inventory.rainBarrel}/${state.inventory.maxRainBarrel}`, d.x + 22, d.y + 260);
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText('Click Barrel or Well to refill can!', d.x + 22, d.y + 280);
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.fillStyle =
      p.kind === 'water'
        ? HUD_PARCHMENT_THEME.tealLight
        : p.kind === 'harvest'
          ? HUD_PARCHMENT_THEME.goldBright
          : p.kind === 'compost'
            ? '#E69F24'
            : '#8F5B34';
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawTitleBanner(ctx) {
  const b = TITLE_BANNER_RECT;
  ctx.save();
  drawRoundBox(ctx, b.x + 3, b.y + 4, b.w, b.h, 12, 'rgba(20, 36, 30, 0.25)', null);
  drawRoundBox(ctx, b.x, b.y, b.w, b.h, 12, HUD_PARCHMENT_THEME.bg, HUD_PARCHMENT_THEME.ink, 2.4);

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TERRACROP', b.x + 14, b.y + 27);

  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.fillText('· 4 SEASONS · 8 CROPS', b.x + 150, b.y + 26.5);

  drawRoundBox(ctx, TITLE_CTA_RECT.x, TITLE_CTA_RECT.y, TITLE_CTA_RECT.w, TITLE_CTA_RECT.h, 8, HUD_PARCHMENT_THEME.leaf, HUD_PARCHMENT_THEME.ink, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('[SPACE / CLICK] START', TITLE_CTA_RECT.x + TITLE_CTA_RECT.w * 0.5, TITLE_CTA_RECT.y + 20.5);
  ctx.restore();
}

function drawFestivalFinaleLedger(ctx, summary) {
  ctx.save();
  const c = DAYEND_CARD_RECT;
  drawCardShell(ctx, c, 0.34);

  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`YEAR ${summary.year} SEASON FINALE`, c.x + 24, c.y + 26);

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('HARVEST FESTIVAL', c.x + 24, c.y + 54);

  drawRoundBox(ctx, c.x + c.w - 150, c.y + 16, 126, 46, 10, HUD_PARCHMENT_THEME.goldBright, HUD_PARCHMENT_THEME.ink, 2.2);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`RANK ${summary.festivalRank}`, c.x + c.w - 87, c.y + 39);
  ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
  ctx.fillText('MASTER ALMANAC', c.x + c.w - 87, c.y + 54);

  drawStatCard(ctx, c.x + 24, c.y + 72, 168, 74, '#F9E6B8', 'YEAR GOLD', `+${summary.totalYearGold.toLocaleString('en-US')}g`);
  drawStatCard(ctx, c.x + 204, c.y + 72, 168, 74, '#E5F2DB', 'ORDERS', `${summary.ordersCompletedCount}/${summary.ordersTotalCount} DONE`);
  drawStatCard(ctx, c.x + 384, c.y + 72, 168, 74, '#DCF1F4', 'BOTANICALS', `${summary.cropsGrownCount}/8 CROPS`);

  const chartX = c.x + 24;
  const chartY = c.y + 158;
  drawRoundBox(ctx, chartX, chartY, 528, 144, 11, HUD_PARCHMENT_THEME.card, HUD_PARCHMENT_THEME.ink, 1.8);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('4-SEASON EARNINGS BREAKDOWN', chartX + 264, chartY + 21);

  const se = summary.seasonEarnings;
  const bars = [
    ['SPR', se.spring ?? 0, '#5D9B56'],
    ['SUM', se.summer ?? 0, '#1B7A6E'],
    ['AUT', se.autumn ?? 0, '#D97724'],
    ['WIN', se.winter ?? 0, '#4F5BA6'],
  ];
  const maxVal = Math.max(100, ...bars.map((b) => b[1]));
  for (let i = 0; i < bars.length; i++) {
    const [label, val, color] = bars[i];
    const bx = chartX + 46 + i * 116;
    const barH = Math.max(16, Math.round((val / maxVal) * 68));
    const by = chartY + 114 - barH;
    drawRoundBox(ctx, bx, by, 76, barH, 6, color, HUD_PARCHMENT_THEME.ink, 1.7);
    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillText(`${val}g`, bx + 38, by - 6);
    ctx.fillText(label, bx + 38, chartY + 132);
  }

  drawRoundBox(ctx, c.x + 24, c.y + 312, 528, 42, 10, '#DCEBFF', HUD_PARCHMENT_THEME.ink, 1.8);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `YEAR ${summary.year + 1} CARRYOVER: ${summary.wetCarryCount} WET · ${summary.richSoilCount} RICH ★★★ · ${summary.rotationsTriggered} ROTATION`,
    c.x + c.w * 0.5,
    c.y + 337,
  );

  drawCtaButton(ctx, DAYEND_CTA_RECT, `[SPACE / CLICK] START YEAR ${summary.year + 1}`);
  ctx.restore();
}

function drawDayEndAlmanac(ctx, summary) {
  ctx.save();
  const c = DAYEND_CARD_RECT;
  drawCardShell(ctx, c, 0.28);

  const dayStr = String(summary.completedDay).padStart(2, '0');
  const nextStr = String(summary.nextDay).padStart(2, '0');
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${summary.completedSeason.toUpperCase()} ALMANAC LEDGER`, c.x + c.w * 0.5, c.y + 28);

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`DAY ${dayStr} COMPLETE`, c.x + c.w * 0.5, c.y + 56);

  drawStatCard(ctx, c.x + 24, c.y + 72, 168, 78, '#F9E6B8', 'TODAY GOLD', `+${summary.earnedToday}g`);
  drawStatCard(ctx, c.x + 204, c.y + 72, 168, 78, '#E5F2DB', 'ORDERS FILLED', `${summary.ordersFilledToday} DONE`);
  drawStatCard(ctx, c.x + 384, c.y + 72, 168, 78, '#FAF0D2', 'GROWING PLOTS', `${summary.growingPlotCount} PLOTS`);

  drawRoundBox(ctx, c.x + 24, c.y + 166, 528, 92, 11, '#DCF1F4', HUD_PARCHMENT_THEME.ink, 1.8);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`SOIL & MOISTURE CARRIED TO DAY ${nextStr}`, c.x + c.w * 0.5, c.y + 190);
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText(`${summary.wetCarryCount} WET PLOTS  ·  ${summary.richSoilCount} RICH ★★★`, c.x + c.w * 0.5, c.y + 222);
  ctx.fillStyle = summary.wiltedRiskCount > 0 ? '#B5381D' : HUD_PARCHMENT_THEME.leaf;
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.fillText(summary.wiltedRiskCount > 0 ? `${summary.wiltedRiskCount} DRY PLOT AT WILT RISK` : 'ZERO CROPS AT WILT RISK', c.x + c.w * 0.5, c.y + 246);

  drawRoundBox(ctx, c.x + 24, c.y + 272, 528, 82, 11, HUD_PARCHMENT_THEME.card, HUD_PARCHMENT_THEME.ink, 1.8);
  renderCropIcon(ctx, summary.featuredCropId, c.x + 70, c.y + 312, 0.65);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`D${nextStr} ${summary.nextWeather}: ${getWeatherEffectSummary(summary.nextWeather)}`, c.x + 110, c.y + 302);
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(
    summary.daysUntilMarket === 0
      ? `DAY 12 MARKET: 2x ${summary.featuredCropName.toUpperCase()} TODAY!`
      : `DAY 12 MARKET: 2x ${summary.featuredCropName.toUpperCase()} IN ${summary.daysUntilMarket}D`,
    c.x + 110,
    c.y + 332,
  );

  drawCtaButton(ctx, DAYEND_CTA_RECT, `[SPACE / CLICK] WAKE DAY ${nextStr}`);
  ctx.restore();
}

function drawStatCard(ctx, x, y, w, h, fill, title, value) {
  drawRoundBox(ctx, x, y, w, h, 10, fill, HUD_PARCHMENT_THEME.ink, 1.7);
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w * 0.5, y + 23);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText(value, x + w * 0.5, y + 54);
}
