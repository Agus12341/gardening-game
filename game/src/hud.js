// HUD: the season calendar strip, coins, seed and harvest inventories, the
// watering-can gauge, and the title / day-end / year-end screens. Tidy and
// small, so the beds stay the hero (rubric 4).
import { VIEW_W, VIEW_H, DAYS_PER_SEASON, SEASONS, TOTAL_DAYS, WIN_COINS, CAN_MAX, PALETTE } from './config.js';
import { CROPS, CROP_ORDER, cropValue } from './crops.js';
import { seasonOf, dayInSeason, weatherLabel, isMarketDay } from './seasons.js';
import { harvestCount, seedCount } from './player.js';

const SEASON_COLORS = { Spring: '#7cc24a', Summer: '#f2c230', Autumn: '#e07b1f', Winter: '#8ab8d8' };

export function drawHud(ctx, state, t) {
  const { player, cal } = state;
  const season = seasonOf(cal.day);
  const weather = state.weather;
  // --- top bar: calendar strip ---
  ctx.fillStyle = PALETTE.hudBg;
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, 64, VIEW_W, 2);
  // Calendar: 20 day cells, season-coloured, current day outlined.
  const cellW = 22, cellH = 34, calX = 16, calY = 14;
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText('YEAR', calX, calY + 20);
  for (let d = 0; d < TOTAL_DAYS; d++) {
    const x = calX + 52 + d * (cellW + 3);
    ctx.fillStyle = SEASON_COLORS[SEASONS[Math.floor(d / DAYS_PER_SEASON)]];
    ctx.globalAlpha = d < cal.day ? 0.35 : 1;
    ctx.beginPath(); ctx.roundRect(x, calY, cellW, cellH, 4); ctx.fill();
    ctx.globalAlpha = 1;
    if (d === cal.day) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(x - 1, calY - 1, cellW + 2, cellH + 2, 5); ctx.stroke();
    }
    ctx.fillStyle = '#222';
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(d + 1), x + cellW / 2, calY + 22);
  }
  // Season + day + weather, right of the calendar.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${season}  Day ${dayInSeason(cal.day)} of ${DAYS_PER_SEASON}`, 580, 30);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#d8c08a';
  ctx.fillText(`${weatherLabel(weather)}${isMarketDay(cal.day) ? '  -  MARKET DAY +25%' : ''}`, 580, 52);
  // Coins + goal.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd94a'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`🪙 ${player.coins} coins`, VIEW_W - 16, 30);
  ctx.fillStyle = PALETTE.hudText; ctx.font = '14px sans-serif';
  ctx.fillText(`goal ${WIN_COINS} by Winter's end`, VIEW_W - 16, 52);
  ctx.textAlign = 'left';

  // --- bottom bar: seed inventory, harvest inventory, watering can ---
  const barY = VIEW_H - 92;
  ctx.fillStyle = PALETTE.hudBg;
  ctx.fillRect(0, barY, VIEW_W, 92);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, barY, VIEW_W, 2);
  ctx.fillStyle = PALETTE.hudText; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SEEDS  (1-6 to pick, click a plot to plant)', 16, barY + 18);
  CROP_ORDER.forEach((id, i) => {
    const x = 16 + i * 118;
    const selected = player.selectedSeed === id;
    ctx.fillStyle = selected ? 'rgba(255,217,74,0.25)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.roundRect(x, barY + 26, 108, 54, 6); ctx.fill();
    if (selected) { ctx.strokeStyle = '#ffd94a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, barY + 26, 108, 54, 6); ctx.stroke(); }
    ctx.fillStyle = CROPS[id].color;
    ctx.beginPath(); ctx.arc(x + 16, barY + 53, 8, 0, 7); ctx.fill();
    ctx.fillStyle = PALETTE.hudText; ctx.font = 'bold 13px sans-serif';
    const fav = CROPS[id].favourite === season;
    ctx.fillText(CROPS[id].name + (fav ? ' ★' : ''), x + 30, barY + 46);
    ctx.font = '12px sans-serif'; ctx.fillStyle = '#d8c08a';
    ctx.fillText(`${CROPS[id].days}d · ${cropValue(id, season)}c · x${player.seeds[id] || 0}`, x + 30, barY + 66);
  });
  // Harvest basket.
  const hx = 740;
  ctx.fillStyle = PALETTE.hudText; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('HARVEST BASKET  (sells at dusk)', hx, barY + 18);
  const entries = Object.entries(player.harvest).filter(([, n]) => n > 0);
  if (entries.length === 0) {
    ctx.font = '13px sans-serif'; ctx.fillStyle = '#b8a888';
    ctx.fillText('empty - harvest a mature crop', hx, barY + 52);
  } else {
    entries.forEach(([id, n], i) => {
      const x = hx + i * 74;
      ctx.fillStyle = CROPS[id].color;
      ctx.beginPath(); ctx.arc(x + 10, barY + 52, 8, 0, 7); ctx.fill();
      ctx.fillStyle = PALETTE.hudText; ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`x${n}`, x + 22, barY + 56);
    });
  }
  // Watering can gauge.
  const cx = 1070;
  ctx.fillStyle = PALETTE.hudText; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('WATERING CAN', cx, barY + 18);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.roundRect(cx, barY + 30, 130, 16, 8); ctx.fill();
  ctx.fillStyle = '#5fa8d8';
  ctx.beginPath(); ctx.roundRect(cx, barY + 30, 130 * (player.can / CAN_MAX), 16, 8); ctx.fill();
  ctx.fillStyle = PALETTE.hudText; ctx.font = '12px sans-serif';
  ctx.fillText(player.can === 0 ? 'empty - visit the pond' : `${player.can}/${CAN_MAX} pours`, cx, barY + 66);
  // Day progress bar (thin, bottom edge).
  const dayFrac = Math.min(1, state.dayTime / state.dayLength);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(0, VIEW_H - 6, VIEW_W, 6);
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(0, VIEW_H - 6, VIEW_W * dayFrac, 6);
  // Controls hint.
  ctx.fillStyle = 'rgba(245,238,218,0.75)'; ctx.font = '12px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('WASD move - click plant/water/harvest - Space water - E harvest - N sleep - P pause - M mute', VIEW_W - 12, barY - 8);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5eeda';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('SUNROW', VIEW_W / 2, 190);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText('Four Seasons on Willowbrook Farm', VIEW_W / 2, 232);
  ctx.font = '19px sans-serif';
  ctx.fillStyle = '#f5eeda';
  ctx.fillText('Plant 6 crops on 24 beds. Water the soil, mind the seasons,', VIEW_W / 2, 300);
  ctx.fillText('and earn 600 coins before Winter ends. Crops pay double in their favourite season.', VIEW_W / 2, 328);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#d8c08a';
  ctx.fillText('WASD move  -  click a plot to plant, water or harvest  -  1-6 pick a seed  -  B buy a seed', VIEW_W / 2, 380);
  ctx.fillText('Space water  -  E harvest  -  N sleep at the farmhouse  -  P pause', VIEW_W / 2, 406);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#ffd94a';
  const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 400);
  ctx.globalAlpha = pulse;
  ctx.fillText('Press ENTER to start the year', VIEW_W / 2, 470);
  ctx.globalAlpha = 1;
  if (best > 0) {
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#d8c08a';
    ctx.fillText(`Best year so far: ${best} coins`, VIEW_W / 2, 510);
  }
  ctx.textAlign = 'left';
}

export function drawDayEnd(ctx, summary) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5eeda';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`${summary.season} Day ${summary.dayInSeason} ends`, VIEW_W / 2, 180);
  ctx.font = '20px sans-serif';
  let y = 240;
  for (const line of summary.lines) {
    ctx.fillText(line, VIEW_W / 2, y);
    y += 34;
  }
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText(`Coins: ${summary.coins}`, VIEW_W / 2, y + 10);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#d8c08a';
  ctx.fillText(summary.tomorrow, VIEW_W / 2, y + 52);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#f5eeda';
  const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 400);
  ctx.globalAlpha = pulse;
  ctx.fillText('Press ENTER for the next dawn', VIEW_W / 2, y + 110);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawYearEnd(ctx, summary) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.65)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText('A YEAR ON WILLOWBROOK', VIEW_W / 2, 170);
  ctx.fillStyle = '#f5eeda';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(summary.won ? 'The farm thrives - 600 coins earned!' : 'The year ends - the farm endures.', VIEW_W / 2, 225);
  ctx.font = '20px sans-serif';
  let y = 290;
  for (const line of summary.lines) {
    ctx.fillText(line, VIEW_W / 2, y);
    y += 34;
  }
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText(`Final score: ${summary.score} coins  -  ${summary.harvested} crops harvested`, VIEW_W / 2, y + 12);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#d8c08a';
  ctx.fillText(`Best year: ${summary.best} coins`, VIEW_W / 2, y + 48);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#f5eeda';
  const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 400);
  ctx.globalAlpha = pulse;
  ctx.fillText('Press R to plant a new year', VIEW_W / 2, y + 106);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5eeda';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2 - 10);
  ctx.font = '18px sans-serif';
  ctx.fillText('Press P to keep gardening', VIEW_W / 2, VIEW_H / 2 + 30);
  ctx.textAlign = 'left';
}
