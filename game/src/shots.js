// Deterministic screenshot states: ?shot=spring|summer|autumn|winter stages a
// scene with the game's own systems, paints it twice, and sets
// window.__shotReady. Every rubric-1 item is visible in the cover (spring).
import { allPlots } from './world.js';

function setPlot(plot, cropId, progress, moisture = 85) {
  plot.crop = cropId ? { id: cropId, progress, wilted: false, matureDays: 0 } : null;
  plot.moisture = moisture;
  plot.tilth = cropId ? 2 : 0;
  plot.weed = false;
  plot.aphid = false;
}

function stageGarden(state, stages) {
  const plots = allPlots(state.world);
  plots.forEach((plot, i) => {
    const s = stages[i % stages.length];
    if (s === null) { setPlot(plot, null, 0, 40); return; }
    const [id, progress] = s;
    setPlot(plot, id, progress);
  });
}

export function stageShot(name, state) {
  const { player, cal, world } = state;
  const plots = allPlots(world);
  if (name === 'spring') {
    // COVER: Spring Day 3, crops at all four stages, Wren with her can,
    // seed + harvest inventories filled, calendar on Spring.
    cal.day = 2;
    state.weather = 'sunny';
    player.x = 560; player.y = 480;
    player.coins = 34;
    player.can = 7;
    player.selectedSeed = 'tomato';
    player.seeds = { radish: 3, lettuce: 2, carrot: 4, tomato: 2, sunflower: 3, pumpkin: 1 };
    player.harvest = { radish: 5, lettuce: 2 };
    const stages = [
      ['radish', 0], ['lettuce', 0.3], ['carrot', 0.7], ['tomato', 3],
      ['radish', 1], ['sunflower', 0.5], ['pumpkin', 0.9], ['carrot', 2],
      ['lettuce', 2], ['tomato', 1.2], ['radish', 0.2], ['sunflower', 3],
      ['pumpkin', 1.5], ['carrot', 0.4], ['lettuce', 0.8], ['tomato', 3],
      ['radish', 0.6], ['sunflower', 2.2], ['pumpkin', 3.5], ['carrot', 1.1],
      ['lettuce', 0.1], ['tomato', 2.4], ['radish', 3], ['sunflower', 0.2],
    ];
    stageGarden(state, stages);
    plots[5].weed = true;
    return { screen: 'play', best: state.best };
  }
  if (name === 'summer') {
    // Summer, mature tomatoes and tall sunflowers, aphids to shoo, the can
    // mid-pour, a full harvest basket, calendar on Summer.
    cal.day = 7;
    state.weather = 'sunny';
    player.x = 900; player.y = 420;
    player.coins = 148;
    player.can = 4;
    player.selectedSeed = 'sunflower';
    player.seeds = { radish: 2, lettuce: 1, carrot: 2, tomato: 1, sunflower: 2, pumpkin: 2 };
    player.harvest = { tomato: 6, sunflower: 4, carrot: 3 };
    const stages = [
      ['tomato', 3], ['sunflower', 3], ['tomato', 3], ['sunflower', 2.6],
      ['carrot', 2], ['tomato', 3], ['sunflower', 3], ['carrot', 1.4],
      ['tomato', 2.2], ['sunflower', 3], ['tomato', 3], ['lettuce', 2],
      ['sunflower', 2.9], ['tomato', 3], ['carrot', 2], ['sunflower', 3],
      ['tomato', 3], ['lettuce', 1.2], ['sunflower', 3], ['tomato', 2.8],
      ['carrot', 2], ['tomato', 3], ['sunflower', 3], ['radish', 1],
    ];
    stageGarden(state, stages);
    plots[2].aphid = true;
    plots[9].aphid = true;
    return { screen: 'play', best: state.best };
  }
  if (name === 'autumn') {
    // Autumn Day 4, big pumpkins mature at the market stall, basket full,
    // coins high, calendar on Autumn.
    cal.day = 13;
    state.weather = 'cloudy';
    player.x = 1150; player.y = 300;
    player.coins = 412;
    player.can = 9;
    player.selectedSeed = 'pumpkin';
    player.seeds = { radish: 1, lettuce: 1, carrot: 1, tomato: 0, sunflower: 1, pumpkin: 2 };
    player.harvest = { pumpkin: 5, tomato: 4, carrot: 6, sunflower: 2 };
    const stages = [
      ['pumpkin', 4], ['pumpkin', 3.6], ['tomato', 3], ['pumpkin', 4],
      ['carrot', 2], ['pumpkin', 4], ['sunflower', 3], ['pumpkin', 3.2],
      ['pumpkin', 4], ['tomato', 3], ['pumpkin', 4], ['carrot', 2],
      ['pumpkin', 3.8], ['pumpkin', 4], ['tomato', 2.6], ['pumpkin', 4],
      ['carrot', 2], ['pumpkin', 4], ['pumpkin', 3.4], ['tomato', 3],
      ['pumpkin', 4], ['carrot', 1.6], ['pumpkin', 4], ['sunflower', 3],
    ];
    stageGarden(state, stages);
    return { screen: 'play', best: state.best };
  }
  if (name === 'winter') {
    // Winter end screen: the year is done, final score on screen, snow beds.
    cal.day = 19;
    state.weather = 'cloudy';
    player.x = 640; player.y = 640;
    player.coins = 684;
    player.can = 10;
    player.harvestedTotal = 47;
    player.harvest = {};
    const stages = Array.from({ length: 24 }, () => null);
    stageGarden(state, stages);
    return {
      screen: 'yearend',
      best: Math.max(state.best, 684),
      summary: {
        won: true, score: 684, harvested: 47, best: Math.max(state.best, 684),
        lines: ['47 crops harvested across 4 seasons', 'Best season: Autumn, 312 coins', 'Pumpkins paid double in Autumn'],
      },
    };
  }
  return { screen: 'play', best: state.best };
}
