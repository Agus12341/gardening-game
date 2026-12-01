// Wren, the gardener: movement, the watering can in hand, and the two
// inventories the HUD shows - seeds to plant, harvests to sell.
import { CAN_MAX } from './config.js';
import { CROPS, CROP_ORDER } from './crops.js';

export function createPlayer() {
  const seeds = {};
  for (const id of CROP_ORDER) seeds[id] = 4;
  return {
    x: 640, y: 640, vx: 0, vy: 0, speed: 260,
    facing: 1, moving: false,
    can: CAN_MAX, // pours left; refill at the pond
    selectedSeed: 'radish',
    seeds,
    harvest: {}, // crop id -> count, sold at the day-end market
    coins: 12, // starting purse: enough for a few extra seeds
    harvestedTotal: 0,
    plantedTotal: 0,
    wateredTotal: 0,
  };
}

export function selectSeed(player, index) {
  const id = CROP_ORDER[index];
  if (id) player.selectedSeed = id;
}

export function cycleSeed(player, dir) {
  const i = CROP_ORDER.indexOf(player.selectedSeed);
  const n = (i + dir + CROP_ORDER.length) % CROP_ORDER.length;
  player.selectedSeed = CROP_ORDER[n];
}

export function buySeed(player, id, count = 1) {
  const cost = CROPS[id].seedCost * count;
  if (player.coins < cost) return false;
  player.coins -= cost;
  player.seeds[id] = (player.seeds[id] || 0) + count;
  return true;
}

export function addHarvest(player, id, count = 1) {
  player.harvest[id] = (player.harvest[id] || 0) + count;
  player.harvestedTotal += count;
}

export function harvestCount(player) {
  let n = 0;
  for (const id in player.harvest) n += player.harvest[id];
  return n;
}

export function seedCount(player) {
  let n = 0;
  for (const id in player.seeds) n += player.seeds[id];
  return n;
}
