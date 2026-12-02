import { canFulfillOrder } from './almanacOrders.js';
import { getCropSpec } from './cropCatalog.js';
import {
  DAYEND_CARD_RECT,
  DAYEND_CTA_RECT,
  DRAWER_RECT,
  getDrawerOrderRowRects,
  getUpgradeCardRects,
  TITLE_BANNER_RECT,
  TITLE_CTA_RECT,
  UPGRADES_DRAWER_RECT,
} from './gardenLayout.js';
import { hasUpgrade, UPGRADE_CATALOG, UPGRADE_ORDER } from './gardenUpgrades.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderCropIcon } from './renderCropStages.js';
import { roundBox } from './renderPrimitives.js';
import { getWeatherEffectSummary } from './weather.js';

function drawCardShell(ctx, c, shadowAlpha) {
  roundBox(ctx, c.x + 5, c.y + 7, c.w, c.h, 16, `rgba(20, 24, 34, ${shadowAlpha})`, null);
  roundBox(ctx, c.x, c.y, c.w, c.h, 16, HUD_PARCHMENT_THEME.bg, HUD_PARCHMENT_THEME.woodInk, 2.5);
}

function drawCtaButton(ctx, rect, label) {
  roundBox(ctx, rect.x, rect.y, rect.w, rect.h, 10, HUD_PARCHMENT_THEME.leaf, HUD_PARCHMENT_THEME.woodInk, 2.2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + 6.5);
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
      drawFestivalFinaleLedger(ctx, state, state.daySummary);
    } else {
      drawDayEndAlmanac(ctx, state.daySummary);
    }
  }
}

function drawOrdersDrawer(ctx, state) {
  const d = DRAWER_RECT;
  const ink = HUD_PARCHMENT_THEME.woodInk;
  roundBox(ctx, d.x + 3, d.y + 4, d.w, d.h, 12, 'rgba(30, 36, 30, 0.22)', null);
  roundBox(ctx, d.x, d.y, d.w, d.h, 12, HUD_PARCHMENT_THEME.bg, ink, 2.2);
  ctx.fillStyle = ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEASON ALMANAC ORDERS', d.x + 14, d.y + 24);

  for (const row of getDrawerOrderRowRects(state.orders)) {
    const o = row.order;
    const spec = getCropSpec(o.cropId);
    const have = state.inventory.harvest[o.cropId] ?? 0;
    const ready = canFulfillOrder(state, o);

    roundBox(ctx, row.x, row.y, row.w, row.h, 8, o.completed ? '#E5F2DB' : ready ? '#FBE6A2' : HUD_PARCHMENT_THEME.card, ink, ready ? 2 : 1.4);
    renderCropIcon(ctx, o.cropId, row.x + 22, row.y + 28, 0.48);

    ctx.fillStyle = ink;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${o.qty}x ${spec.shortName}`, row.x + 44, row.y + 22);
    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(`By D${o.byDay} · +${o.bonusPct}% · ${o.payout}g`, row.x + 44, row.y + 42);

    roundBox(ctx, row.x + row.w - 58, row.y + 18, 50, 22, 5, o.completed ? HUD_PARCHMENT_THEME.leaf : ready ? '#D97706' : '#E2D8C3', ink, 1.4);
    ctx.fillStyle = o.completed || ready ? '#FFFFFF' : ink;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(o.completed ? 'DONE' : ready ? 'SHIP!' : `${have}/${o.qty}`, row.x + row.w - 33, row.y + 32.5);
  }
}

function drawUpgradesDrawer(ctx, state) {
  const c = UPGRADES_DRAWER_RECT;
  const ink = HUD_PARCHMENT_THEME.woodInk;
  drawCardShell(ctx, c, 0.3);

  // Emerald Header Ribbon
  roundBox(ctx, c.x + 8, c.y + 8, c.w - 16, 52, 10, '#1C5B54', '#E5B43B', 2);
  ctx.fillStyle = '#FDF8EC';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('GARDEN UPGRADES & GLASSHOUSE', c.x + 24, c.y + 40);

  roundBox(ctx, c.x + c.w - 118, c.y + 16, 98, 34, 8, HUD_PARCHMENT_THEME.activeCard, ink, 1.8);
  ctx.fillStyle = ink;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.inventory.coins}g`, c.x + c.w - 69, c.y + 38.5);

  const cards = getUpgradeCardRects(UPGRADE_ORDER);
  const subDesc = {
    big_can: '10 Water Cap · Adjacent Tile Splash',
    clay_olla: 'Halves Overnight Drying Across Beds',
    rich_compost: '★★★ 2x Fertility Row + 3 Rich Bags',
  };
  for (const card of cards) {
    const spec = UPGRADE_CATALOG[card.id];
    const owned = hasUpgrade(state, card.id);
    const canBuy = !owned && state.inventory.coins >= spec.cost;
    roundBox(ctx, card.x, card.y, card.w, card.h, 11, owned ? '#E2F3D8' : canBuy ? '#FDF2D4' : HUD_PARCHMENT_THEME.card, owned ? '#2E6F3A' : ink, owned ? 2.2 : 1.7);

    ctx.fillStyle = ink;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(spec.name.toUpperCase(), card.x + 14, card.y + 28);

    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillText(subDesc[card.id] ?? spec.shortDesc, card.x + 14, card.y + 52);

    roundBox(ctx, card.x + 14, card.y + 68, card.w - 28, 30, 7, owned ? HUD_PARCHMENT_THEME.leaf : canBuy ? '#C25E12' : '#B5AC98', ink, 1.5);
    ctx.fillStyle = owned || canBuy ? '#FFFFFF' : ink;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(owned ? 'OWNED ✓ ACTIVE' : `BUY UPGRADE · ${spec.cost}g`, card.x + card.w * 0.5, card.y + 87.5);
  }

  // 4th Card: Heated Glasshouse Conservatory Status
  const gx = c.x + 22 + 296;
  const gy = c.y + 72 + 124;
  roundBox(ctx, gx, gy, 278, 112, 11, '#E0ECFA', '#2C4D8C', 2);
  ctx.fillStyle = ink;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('HEATED GLASSHOUSE', gx + 14, gy + 28);
  ctx.fillStyle = '#334B7A';
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.fillText('Frost-Proof Conservatory · Star Orchid', gx + 14, gy + 52);
  roundBox(ctx, gx + 14, gy + 68, 250, 30, 7, '#325CA8', ink, 1.5);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ACTIVE ✓ · 2 HEIRLOOM SLOTS', gx + 139, gy + 87.5);

  // Oak Rain Barrel & Sun-Shower Banner
  const bx = c.x + 22;
  const by = c.y + 324;
  roundBox(ctx, bx, by, c.w - 44, 78, 11, '#DCF1F4', ink, 1.8);
  ctx.fillStyle = ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`OAK RAIN BARREL: ${state.inventory.rainBarrel}/${state.inventory.maxRainBarrel}`, bx + 16, by + 26);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#146B73';
  ctx.fillText('RAIN AUTO-WATERS 24 BEDS (+4 BARREL)', bx + c.w - 60, by + 26);

  const pct = state.inventory.rainBarrel / state.inventory.maxRainBarrel;
  roundBox(ctx, bx + 16, by + 40, c.w - 76, 22, 6, '#FFFFFF', ink, 1.5);
  if (pct > 0) {
    roundBox(ctx, bx + 18, by + 42, Math.max(12, (c.w - 80) * pct), 18, 5, HUD_PARCHMENT_THEME.teal, null);
  }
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
    ctx.strokeStyle = HUD_PARCHMENT_THEME.woodInk;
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
  roundBox(ctx, b.x + 3, b.y + 4, b.w, b.h, 12, 'rgba(20, 36, 30, 0.25)', null);
  roundBox(ctx, b.x, b.y, b.w, b.h, 12, HUD_PARCHMENT_THEME.bg, HUD_PARCHMENT_THEME.woodInk, 2.3);

  ctx.fillStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TERRACROP', b.x + 14, b.y + 27);

  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.fillText('· 4 SEASONS · 8 CROPS', b.x + 150, b.y + 26.5);

  roundBox(ctx, TITLE_CTA_RECT.x, TITLE_CTA_RECT.y, TITLE_CTA_RECT.w, TITLE_CTA_RECT.h, 8, HUD_PARCHMENT_THEME.leaf, HUD_PARCHMENT_THEME.woodInk, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('[SPACE / CLICK] START', TITLE_CTA_RECT.x + TITLE_CTA_RECT.w * 0.5, TITLE_CTA_RECT.y + 20.5);
  ctx.restore();
}

function drawFestivalFinaleLedger(ctx, state, summary) {
  ctx.save();
  const c = DAYEND_CARD_RECT;
  const ink = HUD_PARCHMENT_THEME.woodInk;
  drawCardShell(ctx, c, 0.36);

  // Giant Deep-Forest Header Banner (Thumbnail-Readable)
  roundBox(ctx, c.x + 8, c.y + 8, c.w - 16, 66, 11, '#1E4029', '#E5B43B', 2.2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('DAY 12 COMPLETE', c.x + 24, c.y + 41);

  ctx.fillStyle = '#F5C84B';
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`YEAR ${summary.year} HARVEST FESTIVAL · SEASON FINALE`, c.x + 24, c.y + 62);

  // Glowing Gold Rank Seal
  roundBox(ctx, c.x + c.w - 140, c.y + 15, 122, 52, 9, HUD_PARCHMENT_THEME.goldBright, ink, 2.1);
  ctx.fillStyle = ink;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`RANK ${summary.festivalRank}`, c.x + c.w - 79, c.y + 40);
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.fillText('MASTER ALMANAC', c.x + c.w - 79, c.y + 57);

  // Giant KPI Row (4 bold tiles across 592px)
  drawStatCard(ctx, c.x + 19, c.y + 82, 162, 62, '#F9E6B8', 'YEAR TOTAL', `+${summary.totalYearGold.toLocaleString('en-US')}g`, 23);
  drawStatCard(ctx, c.x + 189, c.y + 82, 134, 62, '#FAF0D2', 'TODAY GOLD', `+${summary.earnedToday}g`, 22);
  drawStatCard(ctx, c.x + 331, c.y + 82, 136, 62, '#E5F2DB', 'ORDERS', `${summary.ordersCompletedCount}/${summary.ordersTotalCount} DONE`, 21);
  drawStatCard(ctx, c.x + 475, c.y + 82, 136, 62, '#DCF1F4', 'BOTANICALS', `${summary.cropsGrownCount}/8 CROPS`, 21);

  // 4-Season Earnings Bar Chart
  const chartX = c.x + 19;
  const chartY = c.y + 152;
  const chartW = 592;
  roundBox(ctx, chartX, chartY, chartW, 114, 11, HUD_PARCHMENT_THEME.card, ink, 1.7);
  ctx.fillStyle = ink;
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('4-SEASON EARNINGS BREAKDOWN', chartX + chartW * 0.5, chartY + 18);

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
    const bx = chartX + 52 + i * 130;
    const barH = Math.max(14, Math.round((val / maxVal) * 48));
    const by = chartY + 90 - barH;
    roundBox(ctx, bx, by, 84, barH, 6, color, ink, 1.6);
    ctx.fillStyle = ink;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillText(`${val}g`, bx + 42, by - 5);
    ctx.fillText(label, bx + 42, chartY + 106);
  }

  // Visible Upgrades Strip
  const upgTags = [
    hasUpgrade(state, 'big_can') ? '✓ COPPER CAN' : 'COPPER CAN',
    hasUpgrade(state, 'clay_olla') ? '✓ CLAY OLLA' : 'CLAY OLLA',
    hasUpgrade(state, 'rich_compost') ? '✓ RICH COMPOST' : 'RICH COMPOST',
  ].join(' · ');
  roundBox(ctx, c.x + 19, c.y + 272, 592, 26, 8, '#FAF0D2', ink, 1.5);
  ctx.fillStyle = '#2E6F3A';
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`UPGRADES: ${upgTags}`, c.x + c.w * 0.5, c.y + 289);

  // Tomorrow / Year 2 Carryover Bar
  roundBox(ctx, c.x + 19, c.y + 304, 592, 36, 9, '#DCEBFF', ink, 1.6);
  ctx.fillStyle = ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `TOMORROW: YEAR ${summary.year + 1} D1 ${summary.nextWeather} · ${summary.wetCarryCount} WET · ${summary.richSoilCount} RICH ★★★ · ${summary.rotationsTriggered} ROTATION`,
    c.x + c.w * 0.5,
    c.y + 326.5,
  );

  drawCtaButton(ctx, DAYEND_CTA_RECT, `[SPACE / CLICK] START YEAR ${summary.year + 1}`);
  ctx.restore();
}

function drawDayEndAlmanac(ctx, summary) {
  ctx.save();
  const c = DAYEND_CARD_RECT;
  const ink = HUD_PARCHMENT_THEME.woodInk;
  drawCardShell(ctx, c, 0.28);

  const dayStr = String(summary.completedDay).padStart(2, '0');
  const nextStr = String(summary.nextDay).padStart(2, '0');
  roundBox(ctx, c.x + 8, c.y + 8, c.w - 16, 56, 11, '#2B4C3B', '#E5B43B', 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`DAY ${dayStr} COMPLETE · ${summary.completedSeason.toUpperCase()}`, c.x + c.w * 0.5, c.y + 45);

  drawStatCard(ctx, c.x + 19, c.y + 74, 190, 74, '#F9E6B8', 'TODAY GOLD', `+${summary.earnedToday}g`, 22);
  drawStatCard(ctx, c.x + 221, c.y + 74, 190, 74, '#E5F2DB', 'ORDERS FILLED', `${summary.ordersFilledToday} DONE`, 22);
  drawStatCard(ctx, c.x + 423, c.y + 74, 188, 74, '#FAF0D2', 'GROWING PLOTS', `${summary.growingPlotCount} PLOTS`, 22);

  roundBox(ctx, c.x + 19, c.y + 158, 592, 92, 11, '#DCF1F4', ink, 1.8);
  ctx.fillStyle = ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(`SOIL & MOISTURE CARRIED TO DAY ${nextStr}`, c.x + c.w * 0.5, c.y + 182);
  ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
  ctx.fillText(`${summary.wetCarryCount} WET PLOTS  ·  ${summary.richSoilCount} RICH ★★★`, c.x + c.w * 0.5, c.y + 214);
  ctx.fillStyle = summary.wiltedRiskCount > 0 ? '#B5381D' : HUD_PARCHMENT_THEME.leaf;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(summary.wiltedRiskCount > 0 ? `${summary.wiltedRiskCount} DRY PLOT AT WILT RISK` : 'ZERO CROPS AT WILT RISK', c.x + c.w * 0.5, c.y + 238);

  roundBox(ctx, c.x + 19, c.y + 260, 592, 80, 11, HUD_PARCHMENT_THEME.card, ink, 1.8);
  renderCropIcon(ctx, summary.featuredCropId, c.x + 68, c.y + 300, 0.65);
  ctx.fillStyle = ink;
  ctx.font = 'bold 13.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`D${nextStr} ${summary.nextWeather}: ${getWeatherEffectSummary(summary.nextWeather)}`, c.x + 108, c.y + 290);
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.fillText(
    summary.daysUntilMarket === 0
      ? `DAY 12 MARKET: 2x ${summary.featuredCropName.toUpperCase()} TODAY!`
      : `DAY 12 MARKET: 2x ${summary.featuredCropName.toUpperCase()} IN ${summary.daysUntilMarket}D`,
    c.x + 108,
    c.y + 320,
  );

  drawCtaButton(ctx, DAYEND_CTA_RECT, `[SPACE / CLICK] WAKE DAY ${nextStr}`);
  ctx.restore();
}

function drawStatCard(ctx, x, y, w, h, fill, title, value, valSize = 20) {
  roundBox(ctx, x, y, w, h, 10, fill, HUD_PARCHMENT_THEME.woodInk, 1.6);
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w * 0.5, y + 20);
  ctx.fillStyle = HUD_PARCHMENT_THEME.woodInk;
  ctx.font = `bold ${valSize}px "Trebuchet MS", sans-serif`;
  ctx.fillText(value, x + w * 0.5, y + 48);
}
