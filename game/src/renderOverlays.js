import {
  DAYEND_CARD_RECT,
  DAYEND_CTA_RECT,
  TITLE_CTA_RECT,
} from './gardenLayout.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderCropIcon } from './renderCropStages.js';
import { getWeatherEffectSummary } from './weather.js';

export function renderGardenOverlays(ctx, state) {
  drawParticles(ctx, state);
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
  const w = 594;
  const h = 48;
  const x = 394;
  const y = 310;

  ctx.save();
  ctx.fillStyle = 'rgba(30, 36, 30, 0.2)';
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 4, w, h, 12);
  ctx.fill();

  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TERRACROP', x + 16, y + 31);

  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.fillText('· 4 SEASONS · SYNERGIES', x + 160, y + 30);

  ctx.fillStyle = HUD_PARCHMENT_THEME.leaf;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(TITLE_CTA_RECT.x, TITLE_CTA_RECT.y, TITLE_CTA_RECT.w, TITLE_CTA_RECT.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('[SPACE / CLICK] START', TITLE_CTA_RECT.x + TITLE_CTA_RECT.w * 0.5, TITLE_CTA_RECT.y + 22.5);
  ctx.restore();
}

function drawFestivalFinaleLedger(ctx, summary) {
  ctx.save();
  drawLeftGardenBadge(ctx, 260, 318, `FROST-SAFE! YEAR ${summary.year + 1}`, '#DCEBFF', 184);
  drawLeftGardenBadge(ctx, 456, 318, `${summary.richSoilCount} RICH ★★★ SAVED`, '#F9E6B8', 184);

  const c = DAYEND_CARD_RECT;
  ctx.fillStyle = 'rgba(20, 24, 38, 0.34)';
  ctx.beginPath();
  ctx.roundRect(c.x + 5, c.y + 7, c.w, c.h, 16);
  ctx.fill();

  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(c.x, c.y, c.w, c.h, 16);
  ctx.fill();
  ctx.stroke();

  // Header & Rank A gold seal
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`YEAR ${summary.year} SEASON FINALE`, c.x + 28, c.y + 32);

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('HARVEST FESTIVAL', c.x + 28, c.y + 64);

  // Rank A Gold Seal
  ctx.fillStyle = HUD_PARCHMENT_THEME.goldBright;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(c.x + c.w - 154, c.y + 20, 126, 52, 11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`RANK ${summary.festivalRank}`, c.x + c.w - 91, c.y + 46);
  ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
  ctx.fillText('GOLD ALMANAC', c.x + c.w - 91, c.y + 63);

  // 3 KPI tiles
  drawStatCard(ctx, c.x + 28, c.y + 88, 162, 86, '#F9E6B8', 'YEAR GOLD', `+${summary.totalYearGold.toLocaleString('en-US')}g`);
  drawStatCard(ctx, c.x + 200, c.y + 88, 162, 86, '#E5F2DB', 'ORDERS', `${summary.ordersCompletedCount}/${summary.ordersTotalCount} DONE`);
  drawStatCard(ctx, c.x + 372, c.y + 88, 162, 86, '#DCF1F4', 'SYNERGIES', `${summary.synergiesTriggered} ACTIVE`);

  // 4-Season Earnings Bar Chart
  const chartX = c.x + 28;
  const chartY = c.y + 190;
  const chartW = 506;
  const chartH = 160;
  ctx.fillStyle = HUD_PARCHMENT_THEME.card;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(chartX, chartY, chartW, chartH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('4-SEASON EARNINGS BREAKDOWN', chartX + chartW * 0.5, chartY + 24);

  const se = summary.seasonEarnings;
  const bars = [
    { label: 'SPR', val: se.spring ?? 0, color: '#5D9B56' },
    { label: 'SUM', val: se.summer ?? 0, color: '#1B7A6E' },
    { label: 'AUT', val: se.autumn ?? 0, color: '#D97724' },
    { label: 'WIN', val: se.winter ?? 0, color: '#4F5BA6' },
  ];
  const maxVal = Math.max(100, ...bars.map((b) => b.val));
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const bx = chartX + 46 + i * 112;
    const barH = Math.max(18, Math.round((b.val / maxVal) * 76));
    const by = chartY + 128 - barH;
    ctx.fillStyle = b.color;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, 72, barH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`${b.val}g`, bx + 36, by - 7);
    ctx.fillText(b.label, bx + 36, chartY + 148);
  }

  // Carryover into Year 2
  ctx.fillStyle = '#DCEBFF';
  ctx.beginPath();
  ctx.roundRect(c.x + 28, c.y + 366, 506, 54, 11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 13.5px "Trebuchet MS", sans-serif';
  ctx.fillText(
    `YEAR ${summary.year + 1} SOIL CARRYOVER: ${summary.wetCarryCount} WET PLOTS · ${summary.richSoilCount} RICH ★★★`,
    c.x + c.w * 0.5,
    c.y + 398,
  );

  // Oversized Year 2 CTA
  ctx.fillStyle = HUD_PARCHMENT_THEME.leaf;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(DAYEND_CTA_RECT.x, DAYEND_CTA_RECT.y, DAYEND_CTA_RECT.w, DAYEND_CTA_RECT.h, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillText(`[SPACE / CLICK] START YEAR ${summary.year + 1}`, DAYEND_CTA_RECT.x + DAYEND_CTA_RECT.w * 0.5, DAYEND_CTA_RECT.y + 31);
  ctx.restore();
}

function drawDayEndAlmanac(ctx, summary) {
  ctx.save();
  drawLeftGardenBadge(ctx, 260, 318, `MOISTURE -> D${String(summary.nextDay).padStart(2, '0')}`, '#DCF1F4', 184);
  drawLeftGardenBadge(ctx, 456, 318, `D${String(summary.nextDay).padStart(2, '0')}: ${summary.nextWeather}`, '#F9E6B8', 184);

  const c = DAYEND_CARD_RECT;
  ctx.fillStyle = 'rgba(20, 24, 20, 0.28)';
  ctx.beginPath();
  ctx.roundRect(c.x + 5, c.y + 7, c.w, c.h, 16);
  ctx.fill();

  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(c.x, c.y, c.w, c.h, 16);
  ctx.fill();
  ctx.stroke();

  const dayStr = String(summary.completedDay).padStart(2, '0');
  const nextStr = String(summary.nextDay).padStart(2, '0');
  const seasonLabel = summary.completedSeason.toUpperCase();

  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${seasonLabel} ALMANAC & MARKET LEDGER`, c.x + c.w * 0.5, c.y + 32);

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 29px Georgia, serif';
  ctx.fillText(`DAY ${dayStr} COMPLETE`, c.x + c.w * 0.5, c.y + 66);

  drawStatCard(ctx, c.x + 28, c.y + 88, 162, 92, '#F9E6B8', 'HARVEST & ORDERS', `+${summary.earnedToday}g`);
  drawStatCard(ctx, c.x + 200, c.y + 88, 162, 92, '#E5F2DB', 'ORDERS FILLED', `${summary.ordersFilledToday} DONE`);
  drawStatCard(ctx, c.x + 372, c.y + 88, 162, 92, '#FAF0D2', 'GROWING BEDS', `${summary.growingPlotCount} PLOTS`);

  ctx.fillStyle = '#DCF1F4';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(c.x + 28, c.y + 198, 506, 108, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`SOIL & MOISTURE CARRIED TO DAY ${nextStr}`, c.x + c.w * 0.5, c.y + 226);
  ctx.font = 'bold 23px "Trebuchet MS", sans-serif';
  ctx.fillText(`${summary.wetCarryCount} WET PLOTS  ·  ${summary.richSoilCount} RICH ★★★`, c.x + c.w * 0.5, c.y + 264);
  ctx.fillStyle = summary.wiltedRiskCount > 0 ? '#B5381D' : HUD_PARCHMENT_THEME.leaf;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(
    summary.wiltedRiskCount > 0
      ? `${summary.wiltedRiskCount} DRY PLOT AT WILT RISK (RAIN SAVES IT!)`
      : 'ZERO DRY CROPS AT WILT RISK',
    c.x + c.w * 0.5,
    c.y + 290,
  );

  ctx.fillStyle = HUD_PARCHMENT_THEME.card;
  ctx.beginPath();
  ctx.roundRect(c.x + 28, c.y + 324, 506, 98, 12);
  ctx.fill();
  ctx.stroke();

  renderCropIcon(ctx, summary.featuredCropId, c.x + 74, c.y + 372, 0.72);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`TOMORROW D${nextStr} ${summary.nextWeather}: ${getWeatherEffectSummary(summary.nextWeather)}`, c.x + 112, c.y + 358);
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  const mktTxt =
    summary.daysUntilMarket === 0
      ? `DAY 12 MARKET: 2x ${summary.featuredCropName.toUpperCase()} TODAY!`
      : `DAY 12 MARKET: 2x ${summary.featuredCropName.toUpperCase()} IN ${summary.daysUntilMarket} DAYS`;
  ctx.fillText(mktTxt, c.x + 112, c.y + 388);

  ctx.fillStyle = HUD_PARCHMENT_THEME.leaf;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(DAYEND_CTA_RECT.x, DAYEND_CTA_RECT.y, DAYEND_CTA_RECT.w, DAYEND_CTA_RECT.h, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`[SPACE / CLICK] WAKE DAY ${nextStr}`, DAYEND_CTA_RECT.x + DAYEND_CTA_RECT.w * 0.5, DAYEND_CTA_RECT.y + 31);
  ctx.restore();
}

function drawLeftGardenBadge(ctx, x, y, label, fill, w = 184) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 32, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w * 0.5, y + 20.5);
}

function drawStatCard(ctx, x, y, w, h, fill, title, value) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w * 0.5, y + 26);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText(value, x + w * 0.5, y + 63);
}
