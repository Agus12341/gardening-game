// Garden layout: 6 beds x 4 plots, the farmhouse, the pond, the market stall,
// paths and flower borders. Pure geometry: no game logic lives here.
import { WORLD_W, WORLD_H } from './config.js';

export const PLOT_W = 64;
export const PLOT_H = 52;
export const PLOT_GAP = 14;
export const BED_GAP_X = 20;

export function createWorld() {
  const beds = [];
  const bedW = 4 * PLOT_W + 3 * PLOT_GAP;
  const bedH = PLOT_H;
  const startX = 60;
  const startY = 190;
  for (let b = 0; b < 6; b++) {
    const bx = startX + b * (bedW + BED_GAP_X);
    const by = startY + (b % 2) * 190;
    const plots = [];
    for (let p = 0; p < 4; p++) {
      plots.push({
        x: bx + p * (PLOT_W + PLOT_GAP),
        y: by,
        w: PLOT_W,
        h: PLOT_H,
        crop: null, // { id, progress, wilted, matureDays } or null
        moisture: 55, // 0-100; watered soil grows crops, dry soil stalls them
        tilth: 0, // consecutive watered days: 2+ grows one stage faster
        weed: false,
        aphid: false,
      });
    }
    beds.push({ x: bx, y: by, w: bedW, h: bedH, plots });
  }
  return {
    w: WORLD_W,
    h: WORLD_H,
    beds,
    farmhouse: { x: 90, y: 60, w: 150, h: 96 },
    pond: { x: 1650, y: 90, w: 260, h: 150 },
    stall: { x: 1560, y: 950, w: 240, h: 110 },
    flowers: [
      { x: 120, y: 700, c: '#e86a8a' }, { x: 200, y: 760, c: '#f2c230' },
      { x: 1650, y: 700, c: '#e86a8a' }, { x: 1750, y: 780, c: '#c86ae8' },
      { x: 900, y: 1080, c: '#f2c230' }, { x: 1000, y: 1120, c: '#e86a8a' },
      { x: 420, y: 1100, c: '#c86ae8' }, { x: 1900, y: 420, c: '#f2c230' },
    ],
    trees: [
      { x: 60, y: 420 }, { x: 1990, y: 620 }, { x: 90, y: 980 },
      { x: 1980, y: 150 }, { x: 1150, y: 60 }, { x: 700, y: 60 },
    ],
  };
}

export function plotAt(world, x, y) {
  for (const bed of world.beds) {
    for (const plot of bed.plots) {
      if (x >= plot.x && x < plot.x + plot.w && y >= plot.y && y < plot.y + plot.h) return plot;
    }
  }
  return null;
}

export function allPlots(world) {
  const out = [];
  for (const bed of world.beds) for (const plot of bed.plots) out.push(plot);
  return out;
}
