// Every tuning number of Pecan's Pardon Run in one place: the view, the turkey's moves, the
// farmer's chase, the difficulty presets and the scoring table. Distances are metres along the
// course; heights are pixels above the floor line.

export const VIEW = { w: 1280, h: 800 };
export const GROUND_Y = 652;
export const PX_PER_M = 40;
export const STEP = 1 / 120;

export const TURKEY = {
  screenX: 520,
  runSpeed: 8.4,
  sprintSpeed: 10.6,
  brakeSpeed: 5.6,
  accel: 14,
  jumpV: 1000,
  flapV: 820,
  gravity: 2900,
  width: 1.25,
  height: 82,
  duckHeight: 40,
  slideTime: 0.7,
  dashSpeed: 17,
  dashTime: 0.34,
  dashCooldown: 3.4,
  staminaMax: 3,
  staminaRegen: 0.6,
  stumbleTime: 0.65,
  stumbleSpeed: 3.2,
  invulnTime: 1.4,
  nerveMax: 4.5,
};

export const FARMER = {
  baseSpeed: 8.15,
  catchUpGap: 13,
  catchUpBoost: 2.6,
  maxGap: 19,
  lungeGap: 3.3,
  windupTime: 0.42,
  lungeTime: 0.32,
  lungeReach: 3.6,
  stumbleTime: 0.9,
  searchTime: 2.4,
  sightGap: 4.2,
  giveUpGap: 11,
  throwWindup: 0.62,
  throwCooldown: [3.2, 5.4],
  throwGapMin: 4.5,
  throwGapMax: 11,
  knifeSpeed: 19,
};

export const DIFFICULTIES = {
  sprout: { label: 'SPROUT', note: 'slower farmer, 4 feathers', farmer: 0.93, hazards: 0.8, feathers: 4, score: 0.8 },
  fair: { label: 'FAIR FOWL', note: 'the intended chase, 3 feathers', farmer: 1, hazards: 1, feathers: 3, score: 1 },
  harvest: { label: 'HARVEST MOON', note: 'faster farmer, 2 feathers, x1.5 score', farmer: 1.06, hazards: 1.2, feathers: 2, score: 1.5 },
};

export const SCORE = {
  perMetre: 10,
  corn: 25,
  closeShave: 50,
  lungeDodge: 150,
  hidden: 200,
  stageClear: 500,
  escape: 2000,
  comboMax: 5,
  comboWindow: 6,
};

export const PLUMES = [
  { id: 'harvest', name: 'Harvest Bronze', unlock: 0, colors: ['#7a3e1d', '#c2702e', '#f2c46d'] },
  { id: 'maple', name: 'Maple Flame', unlock: 15000, colors: ['#8e1f12', '#e0582a', '#ffd166'] },
  { id: 'cranberry', name: 'Cranberry Velvet', unlock: 30000, colors: ['#5a1030', '#b02b4f', '#f5b3c3'] },
  { id: 'heritage', name: 'Heritage Slate', unlock: 50000, colors: ['#2b2b35', '#6d6f80', '#e9e4d8'] },
];
