// SUNROW tuning: canvas, world size, palette, day length, win target.
// One job: every number the other modules read lives here, so tuning is one edit.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 2048;
export const WORLD_H = 1280;
export const STEP = 1 / 60;
export const DAY_LENGTH_S = 75; // seconds of play per day
export const DAYS_PER_SEASON = 5;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 20
export const WIN_COINS = 600; // earn this many coins by the end of Winter
export const BEST_KEY = 'sunrow-best-coins';
export const CAN_MAX = 10; // watering-can pours before a pond refill

export const PALETTE = {
  grassSpring: '#7fae56', grassSummer: '#6da344', grassAutumn: '#a8894a', grassWinter: '#c8d4d8',
  soil: '#6b4a2f', soilWet: '#4a3220', soilDry: '#8a6a48',
  path: '#c9b18a', pond: '#5fa8c9', farmhouse: '#b0713c', stall: '#8a5a2e',
  hudBg: 'rgba(40, 32, 20, 0.82)', hudEdge: '#d8c08a', hudText: '#f5eeda',
  banner: '#f5eeda',
};

export const SEASON_SKY = {
  Spring: { top: '#bfe3a8', horizon: '#eef7d8' },
  Summer: { top: '#8ec8ee', horizon: '#fdf0b8' },
  Autumn: { top: '#d8a86a', horizon: '#f7ddae' },
  Winter: { top: '#a8bdd0', horizon: '#e8eef2' },
};
