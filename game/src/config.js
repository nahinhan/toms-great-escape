// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
// One metre of the escape is 40 pixels of track; the woods (freedom) are 1000 metres out.

export const FIELD = { width: 1280, height: 720, groundY: 664 };
export const PX_PER_M = 40;
export const ESCAPE_M = 1000;

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const LIVES = 3;

export const TURKEY = {
  width: 58,
  height: 52,
  cruise: 240,
  max: 345,
  min: 0,
  accel: 900,
  gravity: 2100,
  jump: 880,
  invulnerable: 1.6,
  hideRadius: 70,
};

export const FARMER = {
  width: 56,
  height: 84,
  patrol: 200,
  chase: 305,
  search: 170,
  cutoff: 340,
  spotRange: 300,
  catchGap: 34,
  chaseAlert: 0.6,
  searchTime: 1.4,
};

export const KNIFE = {
  width: 14,
  height: 44,
  warn: 1.3,
  fall: 600,
  interval: 2.8,
  intervalScale: 0.9,
  minInterval: 1.2,
};

export const PICKUP = {
  corn: 50,
  pie: 100,
  feather: 250,
};

/** Chain pickups without a hit and the points multiply: every 5 in a row adds one, up to x3. */
export const COMBO = {
  perStep: 5,
  maxMul: 3,
};

/** How long a zone's name banner stays on screen when Tom enters it. */
export const BANNER_SECONDS = 1.8;

export const SCORE = {
  escapeBonus: 500,
  lifeBonus: 100,
};

export const ZONES = [
  { name: 'Farmyard', from: 0, to: 350, farmer: 1.0, knives: 1.0, label: 'the farmyard' },
  { name: 'Barn', from: 350, to: 700, farmer: 1.12, knives: 1.25, label: 'the barn' },
  { name: 'Kitchen', from: 700, to: 900, farmer: 1.25, knives: 1.5, label: 'the kitchen' },
  // The woods: the last 100 metres. Ben gives up at the tree line and the knives stop —
  // a clear sprint to freedom, lined with corn and golden feathers.
  { name: 'Woods', from: 900, to: 1000, farmer: 0, knives: 0, label: 'the woods' },
];

export const PALETTE = {
  skyTop: ['#f7b267', '#f4845f', '#c96a3f', '#2f6b3a'],
  skyMid: ['#f4845f', '#e76f51', '#93401f', '#1e4d2a'],
  ground: ['#8a5a2b', '#6b4423', '#4a2c14', '#2a4a1e'],
  grass: ['#c98f2e', '#a06a1f', '#7a4a16', '#4a7c3a'],
  turkey: '#8a5230',
  turkeyDark: '#6b3d22',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#c0392b'],
  head: '#e8dcc8',
  wattle: '#e5534b',
  beak: '#f2a33c',
  farmerShirt: '#3e6b8e',
  farmerOveralls: '#2f4a63',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9a441',
  knife: '#dfe3ea',
  knifeHandle: '#7a4a26',
  corn: '#f2c94c',
  pie: '#d2691e',
  feather: '#ffd700',
  hay: '#e8c15a',
  bush: '#4a7c3a',
  oven: '#3a3f4a',
  ovenGlow: '#ff7b24',
  panel: '#241a12',
  text: '#fdf6e3',
  muted: '#d8b98a',
  danger: '#ff5347',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-run.best';
