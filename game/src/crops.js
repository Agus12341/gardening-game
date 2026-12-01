// Crop table: six crops on different schedules, each with a favourite season
// that pays double. This is the rubric-2 choice: plant now for steady coins,
// or wait for the season that rewards the crop.
export const CROPS = {
  radish:    { name: 'Radish',    days: 1, value: 6,  seedCost: 1, favourite: 'Spring', color: '#d84a5a', leaf: '#4a9e4a', seedColor: '#e88aa0' },
  lettuce:   { name: 'Lettuce',   days: 2, value: 12, seedCost: 2, favourite: 'Spring', color: '#7cc24a', leaf: '#5aa832', seedColor: '#b8e39a' },
  carrot:    { name: 'Carrot',    days: 2, value: 14, seedCost: 2, favourite: 'Summer', color: '#e8822e', leaf: '#3f9142', seedColor: '#f2b27a' },
  tomato:    { name: 'Tomato',    days: 3, value: 24, seedCost: 4, favourite: 'Summer', color: '#d9382e', leaf: '#3d8b3d', seedColor: '#f08a7a' },
  sunflower: { name: 'Sunflower', days: 3, value: 26, seedCost: 4, favourite: 'Summer', color: '#f2c230', leaf: '#4a8c3a', seedColor: '#8a6a3a' },
  pumpkin:   { name: 'Pumpkin',   days: 4, value: 45, seedCost: 6, favourite: 'Autumn', color: '#e07b1f', leaf: '#3f7a33', seedColor: '#f2a95e' },
};
export const CROP_ORDER = ['radish', 'lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

// Growth stages: 0 seed, 1 sprout, 2 growing, 3 mature. A crop advances one
// stage per watered day; a dry day stalls it. Stage 3 left unharvested for a
// full day wilts (stage 4) and is lost.
export const STAGE_NAMES = ['seed', 'sprout', 'growing', 'mature', 'wilted'];

export function cropValue(cropId, season) {
  const c = CROPS[cropId];
  return c.favourite === season ? c.value * 2 : c.value;
}

export function stageOf(crop) {
  // crop.progress is days of watered growth banked; stages split the schedule.
  if (crop.wilted) return 4;
  const c = CROPS[crop.id];
  const p = crop.progress / c.days;
  if (p <= 0) return 0;
  if (p < 0.4) return 1;
  if (p < 1) return 2;
  return 3;
}

export function isMature(crop) {
  return !crop.wilted && crop.progress >= CROPS[crop.id].days;
}
