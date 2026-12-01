// SUNROW boot and the one loop: input is read every frame, the world advances
// in fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, day-end and year-end (plus paused).
//
// ?seed=N fixes the garden, weather and pests. ?shot=spring|summer|autumn|winter
// (with &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { BEST_KEY, DAY_LENGTH_S, STEP, TOTAL_DAYS, WIN_COINS } from './config.js';
import { createRandom } from './random.js';
import { CROPS, cropValue, isMature } from './crops.js';
import { createWorld, plotAt, allPlots } from './world.js';
import { createCalendar, seasonOf, dayInSeason, weatherOf, isMarketDay, weatherLabel, rollWeatherText } from './seasons.js';
import { createPlayer, selectSeed, buySeed } from './player.js';
import { spawnPests } from './pests.js';
import { interact, waterPlot, harvestPlot, endDayPlots, refillCan } from './actions.js';
import { createRenderer } from './render.js';
import { drawHud, drawTitle, drawDayEnd, drawYearEnd, drawPaused } from './hud.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const rng = createRandom(seed);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const cal = createCalendar(rng);
const player = createPlayer();
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas);

const state = {
  world, player, cal,
  weather: weatherOf(cal),
  dayTime: 0,
  dayLength: DAY_LENGTH_S,
  screen: 'title',
  summary: null,
  best: 0,
  stats: { frames: 0, planted: 0, watered: 0, harvested: 0 },
  muted: false,
};
try { state.best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { /* storage off */ }
function saveBest(v) {
  try { window.localStorage.setItem(BEST_KEY, String(v)); } catch { /* storage off */ }
}

function setStatus(text) { status.textContent = text; }

function screenToWorld(sx, sy) {
  const cam = renderer.camera();
  return { x: sx + cam.x, y: sy + cam.y };
}

function popup(text, wx, wy, color) {
  renderer.addPopup(text, wx, wy, color);
}

function nearPond() {
  const p = world.pond;
  return player.x > p.x - 30 && player.x < p.x + p.w + 30 && player.y > p.y - 30 && player.y < p.y + p.h + 30;
}

function nearFarmhouse() {
  const f = world.farmhouse;
  return player.x > f.x - 40 && player.x < f.x + f.w + 40 && player.y > f.y - 40 && player.y < f.y + f.h + 40;
}

function doInteract() {
  const m = input.mouse();
  const w = screenToWorld(m.x, m.y);
  const plot = plotAt(world, w.x, w.y);
  if (!plot) return;
  const season = seasonOf(cal.day);
  const before = player.harvestedTotal;
  const result = interact(player, plot, season);
  if (result === 'planted') {
    audio.plant();
    popup(`Planted ${CROPS[player.selectedSeed].name}`, plot.x + 32, plot.y, '#b8e39a');
    state.stats.planted++;
  } else if (result === 'watered') {
    audio.water();
    renderer.addSplash(plot.x + 32, plot.y + 20);
    popup('Watered', plot.x + 32, plot.y, '#7ab8e8');
    state.stats.watered++;
  } else if (result && result.kind === 'harvested') {
    audio.harvest();
    popup(`+1 ${CROPS[result.id].name} (${result.value}c at dusk)`, plot.x + 32, plot.y, '#ffd94a');
    state.stats.harvested++;
  } else if (result === 'weed') {
    audio.weed();
    popup('Weed pulled', plot.x + 32, plot.y, '#9ed46a');
  } else if (result === 'aphid') {
    audio.weed();
    popup('Aphids shooed', plot.x + 32, plot.y, '#9ed46a');
  } else if (result === 'no-seed') {
    audio.error();
    popup(`No ${CROPS[player.selectedSeed].name} seeds - press B to buy`, plot.x + 32, plot.y, '#ff9a8a');
  } else if (result === 'can-empty') {
    audio.error();
    popup('Can is empty - visit the pond', plot.x + 32, plot.y, '#ff9a8a');
  }
  if (player.harvestedTotal !== before) { /* harvested count moved */ }
}

function endDay() {
  // Sell the harvest basket at the market stall.
  const season = seasonOf(cal.day);
  const market = isMarketDay(cal.day);
  let earned = 0;
  const sold = [];
  for (const id in player.harvest) {
    const n = player.harvest[id];
    if (n <= 0) continue;
    const v = cropValue(id, season) * (market ? 1.25 : 1);
    const total = Math.round(v * n);
    earned += total;
    sold.push(`${n}x ${CROPS[id].name} ${total}c`);
  }
  player.harvest = {};
  player.coins += earned;
  if (earned > 0) audio.coin();
  // Age the plots, roll pests for the new day.
  const aged = endDayPlots(world, state.weather);
  const grownCount = aged.grown.length;
  const wiltedCount = aged.wilted.length;
  spawnPests(rng, world, cal.day + 1);
  const lines = [];
  if (sold.length > 0) lines.push(`Sold at the market: ${sold.join(', ')}${market ? ' (market day +25%)' : ''}`);
  else lines.push('Nothing to sell at the market today.');
  lines.push(grownCount > 0 ? `${grownCount} crops grew a stage.` : 'No crops grew today - dry soil stalls growth.');
  if (wiltedCount > 0) lines.push(`${wiltedCount} mature crop${wiltedCount > 1 ? 's' : ''} wilted, unharvested.`);
  if (state.weather === 'rain') lines.push('Rain watered every bed for free.');
  cal.day += 1;
  state.dayTime = 0;
  if (cal.day >= TOTAL_DAYS) {
    // The year is over.
    const score = player.coins;
    const won = score >= WIN_COINS;
    if (score > state.best) { state.best = score; saveBest(score); }
    state.summary = {
      won, score, harvested: player.harvestedTotal, best: state.best,
      lines: [
        `${player.harvestedTotal} crops harvested across 4 seasons`,
        `${state.stats.planted} planted, ${state.stats.watered} waterings`,
        won ? `Goal reached: ${score} coins, past the ${WIN_COINS} target.` : `Goal missed: ${score} of ${WIN_COINS} coins. Plant for the season next year.`,
      ],
    };
    state.screen = 'yearend';
    setStatus(`Year over. ${score} coins. ${won ? 'The farm thrives.' : 'The farm endures.'}`);
    return;
  }
  state.weather = weatherOf(cal);
  audio.dawn();
  if (state.weather === 'rain') audio.startRain(); else audio.stopRain();
  state.summary = {
    season: seasonOf(cal.day - 1), dayInSeason: dayInSeason(cal.day - 1),
    lines, coins: player.coins,
    tomorrow: `Tomorrow: ${seasonOf(cal.day)} Day ${dayInSeason(cal.day)}, ${weatherLabel(state.weather)}. ${rollWeatherText(state.weather)}`,
  };
  state.screen = 'dayend';
  setStatus(`Day ${cal.day} of ${TOTAL_DAYS} begins. ${seasonOf(cal.day)}, ${weatherLabel(state.weather)}.`);
}

function update(dt) {
  if (state.screen !== 'play') return;
  state.dayTime += dt;
  // Movement.
  const a = input.axis();
  const len = Math.hypot(a.x, a.y) || 1;
  player.vx = (a.x / len) * player.speed * (a.x || a.y ? 1 : 0);
  player.vy = (a.y / len) * player.speed * (a.x || a.y ? 1 : 0);
  player.moving = !!(a.x || a.y);
  if (a.x !== 0) player.facing = a.x > 0 ? 1 : -1;
  player.x = Math.max(20, Math.min(world.w - 20, player.x + player.vx * dt));
  player.y = Math.max(20, Math.min(world.h - 20, player.y + player.vy * dt));
  // Pond refill.
  if (nearPond() && player.can < 10) {
    const wasEmpty = player.can === 0;
    refillCan(player);
    if (wasEmpty) { popup('Can refilled at the pond', player.x, player.y - 30, '#7ab8e8'); audio.water(); }
  }
  // Click / keys.
  if (input.mouse().clicked) doInteract();
  if (input.wasPressed(' ')) {
    const m = input.mouse();
    const w = screenToWorld(m.x, m.y);
    const plot = plotAt(world, w.x, w.y);
    if (plot && plot.crop) {
      const r = waterPlot(player, plot);
      if (r === 'watered') { audio.water(); renderer.addSplash(plot.x + 32, plot.y + 20); state.stats.watered++; }
      else if (r === 'can-empty') { audio.error(); popup('Can is empty - visit the pond', plot.x + 32, plot.y, '#ff9a8a'); }
    }
  }
  if (input.wasPressed('e')) {
    const m = input.mouse();
    const w = screenToWorld(m.x, m.y);
    const plot = plotAt(world, w.x, w.y);
    if (plot && plot.crop && isMature(plot.crop)) {
      const r = harvestPlot(player, plot, seasonOf(cal.day));
      if (r && r.kind === 'harvested') { audio.harvest(); popup(`+1 ${CROPS[r.id].name}`, plot.x + 32, plot.y, '#ffd94a'); state.stats.harvested++; }
      else if (r === 'aphid') { audio.error(); popup('Aphids! Click the crop to shoo them', plot.x + 32, plot.y, '#ff9a8a'); }
    }
  }
  for (let i = 0; i < 6; i++) {
    if (input.wasPressed(String(i + 1))) selectSeed(player, i);
  }
  if (input.wasPressed('b')) {
    const id = player.selectedSeed;
    if (buySeed(player, id, 1)) { audio.coin(); popup(`Bought 1 ${CROPS[id].name} seed (${CROPS[id].seedCost}c)`, player.x, player.y - 30, '#ffd94a'); }
    else { audio.error(); popup('Not enough coins for a seed', player.x, player.y - 30, '#ff9a8a'); }
  }
  if (input.wasPressed('n')) endDay();
  if (input.wasPressed('p')) { state.screen = 'paused'; }
  if (input.wasPressed('m')) { state.muted = audio.toggleMute(); }
  // Birdsong on sunny days, now and then.
  if (state.weather === 'sunny' && Math.random() < dt * 0.05) audio.bird();
  // The day ends cleanly when the timer runs out.
  if (state.dayTime >= state.dayLength) endDay();
}

function onKeyGlobal(e) {
  const k = e.key.toLowerCase();
  if (k === 'm' && state.screen !== 'play') { state.muted = audio.toggleMute(); }
  if (state.screen === 'title' && (k === 'enter' || k === ' ')) {
    audio.unlock(); audio.dawn();
    if (state.weather === 'rain') audio.startRain();
    state.screen = 'play';
    setStatus(`Spring Day 1. Plant seeds, water the beds, earn ${WIN_COINS} coins by Winter's end.`);
  } else if (state.screen === 'dayend' && k === 'enter') {
    state.screen = 'play';
  } else if (state.screen === 'yearend' && k === 'r') {
    location.reload();
  } else if (state.screen === 'paused' && k === 'p') {
    state.screen = 'play';
  }
  if (k === 'enter' || k === ' ') input.consume(k);
}
window.addEventListener('keydown', onKeyGlobal);

let last = performance.now();
let acc = 0;
let t = 0;
function frame(now) {
  const dt = Math.min(MAX_FRAME, (now - last) / 1000);
  last = now;
  t += dt;
  acc += dt;
  while (acc >= STEP) { update(STEP); acc -= STEP; }
  input.endFrame();
  state.stats.frames++;
  renderer.draw(state, state.screen, t, rng);
  if (state.screen === 'play' || state.screen === 'paused') drawHud(canvas.getContext('2d'), state, t);
  if (state.screen === 'title') drawTitle(canvas.getContext('2d'), state.best);
  if (state.screen === 'dayend' && state.summary) drawDayEnd(canvas.getContext('2d'), state.summary);
  if (state.screen === 'yearend' && state.summary) drawYearEnd(canvas.getContext('2d'), state.summary);
  if (state.screen === 'paused') drawPaused(canvas.getContext('2d'));
  requestAnimationFrame(frame);
}

function runShot(name) {
  const staged = stageShot(name, state);
  state.screen = staged.screen;
  if (staged.summary) state.summary = staged.summary;
  state.best = staged.best;
  renderer.snapTo(state.player.x, state.player.y);
  let painted = 0;
  function paint() {
    renderer.draw(state, state.screen, 1.2, rng);
    if (state.screen === 'play') drawHud(canvas.getContext('2d'), state, 1.2);
    if (state.screen === 'yearend' && state.summary) drawYearEnd(canvas.getContext('2d'), state.summary);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// Self-test hooks: the headless test drives the game through these.
window.__sunrow = {
  game: () => state,
  debug: {
    state: () => state.screen,
    plotAt: (x, y) => plotAt(world, x, y),
    allPlots: () => allPlots(world),
    endDay,
    doInteractAt: (wx, wy) => {
      const plot = plotAt(world, wx, wy);
      if (!plot) return null;
      return interact(player, plot, seasonOf(cal.day));
    },
    teleport: (x, y) => { player.x = x; player.y = y; },
    selectSeed: (i) => selectSeed(player, i),
    camera: () => renderer.camera(),
    start: () => { state.screen = 'play'; },
  },
};

if (shot) {
  canvas.width = 1280; canvas.height = 720;
  window.__sunrowReady = true;
  runShot(shot);
} else {
  canvas.width = 1280; canvas.height = 720;
  window.__sunrowReady = true;
  setStatus('SUNROW: Four Seasons on Willowbrook Farm. Press Enter to start the year.');
  requestAnimationFrame(frame);
}
