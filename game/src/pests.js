// Pests: weeds sprout on empty plots and aphids settle on mature crops in
// Summer. Both are cleared with one click; left alone they cost growth.
import { allPlots } from './world.js';
import { isMature } from './crops.js';
import { seasonOf } from './seasons.js';

export function spawnPests(rng, world, day) {
  const season = seasonOf(day);
  const plots = allPlots(world);
  // Weeds: up to 2 empty plots a day.
  let weeds = 0;
  for (const plot of plots) {
    if (weeds >= 2) break;
    if (!plot.crop && !plot.weed && rng() < 0.06) { plot.weed = true; weeds++; }
  }
  // Aphids: Summer only, on mature crops.
  if (season === 'Summer') {
    for (const plot of plots) {
      if (plot.crop && isMature(plot.crop) && !plot.aphid && rng() < 0.08) plot.aphid = true;
    }
  }
}

export function clearPest(plot) {
  if (plot.weed) { plot.weed = false; return 'weed'; }
  if (plot.aphid) { plot.aphid = false; return 'aphid'; }
  return null;
}

export function countPests(world) {
  let n = 0;
  for (const plot of allPlots(world)) if (plot.weed || plot.aphid) n++;
  return n;
}
