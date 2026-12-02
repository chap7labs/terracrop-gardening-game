import {
  CANVAS_W,
  DAYEND_CARD_RECT,
  DAYEND_CTA_RECT,
  TITLE_CTA_RECT,
} from './gardenLayout.js';
import { HUD_PARCHMENT_THEME } from './palette.js';
import { renderCropIcon } from './renderCropStages.js';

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
  const w = 620;
  const h = 204;
  const x = (CANVAS_W - w) * 0.5;
  const y = 82;

  ctx.save();
  ctx.fillStyle = 'rgba(30, 36, 30, 0.22)';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 6, w, h, 16);
  ctx.fill();

  ctx.fillStyle = HUD_PARCHMENT_THEME.bg;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();

  // Header & botanical emblem
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TERRACROP', CANVAS_W * 0.5, y + 42);

  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.fillText('SUNLIT RAISED-BED BOTANICAL ALMANAC · DAY 01 MORNING', CANVAS_W * 0.5, y + 64);

  // 3 oversized concise badges
  const steps = [
    { title: '1. PLANT', sub: '1d–4d Schedules', fill: '#E5F2DB' },
    { title: '2. WATER & SOIL', sub: 'Carryover Loam', fill: '#DCF1F4' },
    { title: '3. DAY 7 MARKET', sub: '2x Season Bonus', fill: '#F9E6B8' },
  ];
  for (let i = 0; i < 3; i++) {
    const bx = x + 22 + i * 194;
    const by = y + 78;
    ctx.fillStyle = steps[i].fill;
    ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, 186, 58, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
    ctx.font = 'bold 13.5px "Trebuchet MS", sans-serif';
    ctx.fillText(steps[i].title, bx + 93, by + 24);
    ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillText(steps[i].sub, bx + 93, by + 44);
  }

  // CTA button
  ctx.fillStyle = HUD_PARCHMENT_THEME.leaf;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(TITLE_CTA_RECT.x, TITLE_CTA_RECT.y, TITLE_CTA_RECT.w, TITLE_CTA_RECT.h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 15.5px "Trebuchet MS", sans-serif';
  ctx.fillText('[SPACE / CLICK] START GARDEN', CANVAS_W * 0.5, TITLE_CTA_RECT.y + 28);
  ctx.restore();
}

function drawDayEndAlmanac(ctx, summary) {
  ctx.save();
  // Floating carryover badges placed cleanly in the wide walkway between Bed I and Bed III
  drawLeftGardenBadge(ctx, 152, 314, `MOISTURE -> DAY ${String(summary.nextDay).padStart(2, '0')}`, '#DCF1F4', 216);
  drawLeftGardenBadge(ctx, 380, 314, 'GROWTH +1 STAGE', '#E5F2DB', 190);

  // Right-hand Almanac Card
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
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${seasonLabel} ALMANAC LEDGER`, c.x + c.w * 0.5, c.y + 34);

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`DAY ${dayStr} COMPLETE`, c.x + c.w * 0.5, c.y + 70);

  // Large KPI boxes
  drawStatCard(ctx, c.x + 30, c.y + 94, 246, 94, '#F9E6B8', 'HARVESTED TODAY', `+${summary.earnedToday}g`);
  drawStatCard(ctx, c.x + 296, c.y + 94, 246, 94, '#E5F2DB', 'CROPS GROWING', `${summary.growingPlotCount} PLOTS`);

  // Soil & Water Carryover Card
  ctx.fillStyle = '#DCF1F4';
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(c.x + 30, c.y + 208, 512, 108, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('SOIL & WATER CARRIED OVERNIGHT', c.x + c.w * 0.5, c.y + 236);
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText(`${summary.wetCarryCount} WET PLOTS  ·  ${summary.richSoilCount} RICH ★★★`, c.x + c.w * 0.5, c.y + 278);

  // Market & Weather Preview
  ctx.fillStyle = HUD_PARCHMENT_THEME.card;
  ctx.beginPath();
  ctx.roundRect(c.x + 30, c.y + 334, 512, 84, 12);
  ctx.fill();
  ctx.stroke();

  renderCropIcon(ctx, summary.featuredCropId, c.x + 76, c.y + 374, 0.72);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  const marketText =
    summary.daysUntilMarket === 0
      ? `TODAY IS MARKET: 2x ${summary.featuredCropName.toUpperCase()}!`
      : `NEXT MARKET: 2x ${summary.featuredCropName.toUpperCase()} IN ${summary.daysUntilMarket} DAYS`;
  ctx.fillText(marketText, c.x + 114, c.y + 368);
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`DAY ${nextStr} FORECAST: ${summary.nextWeather}`, c.x + 114, c.y + 396);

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
  ctx.fillText(`[SPACE / CLICK] WAKE TO DAY ${nextStr}`, DAYEND_CTA_RECT.x + DAYEND_CTA_RECT.w * 0.5, DAYEND_CTA_RECT.y + 32);
  ctx.restore();
}

function drawLeftGardenBadge(ctx, x, y, label, fill, w = 220) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 32, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w * 0.5, y + 21);
}

function drawStatCard(ctx, x, y, w, h, fill, title, value) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = HUD_PARCHMENT_THEME.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = HUD_PARCHMENT_THEME.muted;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w * 0.5, y + 28);
  ctx.fillStyle = HUD_PARCHMENT_THEME.ink;
  ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
  ctx.fillText(value, x + w * 0.5, y + 68);
}
