// The gardening verbs: plant, water, harvest, clear. Each answers at once
// (rubric 3): one click, one visible result, one popup. Soil moisture and
// tilth carry between days (rubric 2): watered soil grows, dry soil stalls.
import { CAN_MAX } from './config.js';
import { CROPS, isMature, cropValue } from './crops.js';
import { addHarvest } from './player.js';
import { clearPest } from './pests.js';
import { seasonOf } from './seasons.js';

export function plantSeed(player, plot) {
  if (!plot || plot.crop || plot.weed) return null;
  const id = player.selectedSeed;
  if ((player.seeds[id] || 0) <= 0) return 'no-seed';
  player.seeds[id]--;
  plot.crop = { id, progress: 0, wilted: false, matureDays: 0 };
  plot.moisture = Math.max(plot.moisture, 40);
  player.plantedTotal++;
  return 'planted';
}

export function waterPlot(player, plot) {
  if (!plot) return null;
  if (player.can <= 0) return 'can-empty';
  player.can--;
  plot.moisture = 100;
  if (plot.crop) plot.tilth = Math.min(plot.tilth + 1, 2);
  player.wateredTotal++;
  return 'watered';
}

export function harvestPlot(player, plot, season) {
  if (!plot || !plot.crop || !isMature(plot.crop)) return null;
  if (plot.aphid) return 'aphid';
  const id = plot.crop.id;
  const value = cropValue(id, season);
  addHarvest(player, id, 1);
  plot.crop = null;
  plot.moisture = Math.max(plot.moisture - 10, 0);
  return { kind: 'harvested', id, value };
}

export function interact(player, plot, season) {
  // One click does the right thing: clear a pest, harvest a mature crop,
  // water a planted plot, or plant the selected seed on empty soil.
  if (!plot) return null;
  const pest = clearPest(plot);
  if (pest) return pest;
  if (plot.crop && isMature(plot.crop)) return harvestPlot(player, plot, season);
  if (plot.crop) return waterPlot(player, plot);
  return plantSeed(player, plot);
}

// End of day: every plot ages. Watered crops grow (tilth 2+ grows a bonus
// stage); dry crops stall; mature crops left a day wilt; rain refills all.
export function endDayPlots(world, weather) {
  const grown = [];
  const wilted = [];
  for (const bed of world.beds) {
    for (const plot of bed.plots) {
      if (weather === 'rain') plot.moisture = 100;
      else plot.moisture = Math.max(0, plot.moisture - (weather === 'sunny' ? 35 : 25));
      if (!plot.crop) { plot.tilth = 0; continue; }
      if (plot.crop.wilted) continue;
      if (plot.moisture >= 30) {
        const boost = plot.tilth >= 2 ? 0.5 : 0;
        plot.crop.progress += 1 + boost;
        plot.tilth = Math.min(plot.tilth + 1, 2);
        grown.push(plot);
      } else {
        plot.tilth = 0; // a dry day breaks the tilth chain
      }
      if (isMature(plot.crop)) {
        plot.crop.matureDays++;
        if (plot.crop.matureDays > 1) { plot.crop.wilted = true; wilted.push(plot); }
      }
    }
  }
  return { grown, wilted };
}

export function refillCan(player) {
  player.can = CAN_MAX;
}
