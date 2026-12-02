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
    drawDayEndAlmanac(ctx, state.daySummary);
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
  // Compact promenade ribbon centered cleanly between upper & lower beds (zero bed obstruction)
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
  ctx.fillText('· ORDERS · WEATHER · SOIL', x + 160, y + 30);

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

  // Soil & Water Carryover Card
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

  // Tomorrow Weather & Market Preview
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

  // Oversized Wake CTA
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

function drawLeftGardenBadge(ctx, x, y, label, fill, w = 194) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 32, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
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
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText(value, x + w * 0.5, y + 66);
}
