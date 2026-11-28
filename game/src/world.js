// The world: a 1000-metre escape from the farmyard, through the barn, to the kitchen and out
// to the woods. It spawns fences to jump, mud that slows, haystacks, bushes and crates to hide
// in, corn, pie and golden feathers to collect, carving knives that fall where they are
// telegraphed, and the kitchen's ovens. It scores the run and reports what happened.

import { BANNER_SECONDS, COMBO, ESCAPE_M, FARMER, FIELD, KNIFE, LIVES, PICKUP, PX_PER_M, SCORE, STEP, ZONES } from './config.js';
import { createFarmer, MODE_CHASE, MODE_PATROL, MODE_SEARCH, stepFarmer } from './farmer.js';
import { createTurkey, hurtTurkey, stepTurkey } from './turkey.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_SPOTTED = 8;
export const EVENT_PICKUP = 16;

const FENCE_H = 56;
const OVEN_H = 84;
const MUD_H = 10;

export function createWorld(random) {
  const state = {
    random,
    turkey: createTurkey(),
    farmer: createFarmer(),
    distanceM: 0,
    score: 0,
    pickupScore: 0,
    combo: 0,
    comboMul: 1,
    banner: '',
    bannerT: 0,
    lives: LIVES,
    zone: 0,
    obstacles: [],
    spots: [],
    pickups: [],
    knives: [],
    particles: [],
    spawnedUpTo: 0,
    knifeTimer: 1.6,
    leafTimer: 0.2,
    over: false,
    escaped: false,
    time: 0,
    events: 0,
    lastHit: null,
  };
  resetWorld(state);
  return state;
}

export function resetWorld(s) {
  s.turkey = createTurkey();
  s.farmer = createFarmer();
  s.distanceM = 0;
  s.score = 0;
  s.pickupScore = 0;
  s.combo = 0;
  s.comboMul = 1;
  s.banner = '';
  s.bannerT = 0;
  s.lives = LIVES;
  s.zone = 0;
  s.obstacles = [];
  s.spots = [];
  s.pickups = [];
  s.knives = [];
  s.particles = [];
  s.spawnedUpTo = 600;
  s.lastSolidX = 900;
  s.knifeTimer = 1.6;
  s.leafTimer = 0.2;
  s.over = false;
  s.escaped = false;
  s.time = 0;
  s.events = 0;
  // The first stretch is gentle: one fence, one haystack and a line of corn to learn on.
  s.obstacles.push({ kind: 'fence', x: 900, width: 26, height: FENCE_H });
  s.spots.push({ kind: 'hay', x: 1180, width: 96, height: 78 });
  for (let i = 0; i < 3; i += 1) s.pickups.push({ kind: 'corn', x: 1020 + i * 56, y: FIELD.groundY - 46, taken: false });
}

/** The zone the turkey is in now, from its distance. */
export function zoneOf(distanceM) {
  for (let i = ZONES.length - 1; i >= 0; i -= 1) if (distanceM >= ZONES[i].from) return i;
  return 0;
}

function spawnPattern(s, x) {
  const r = s.random;
  const zone = s.zone;
  // The woods are a clear sprint to freedom: no fences, ovens or mud, just a trail of
  // corn, pie and golden feathers to run through.
  if (zone >= 3) {
    const roll = r.next();
    if (roll < 0.5) {
      const n = 3 + Math.floor(r.next() * 3);
      for (let i = 0; i < n; i += 1) s.pickups.push({ kind: 'corn', x: x + i * 56, y: FIELD.groundY - 46, taken: false });
    } else if (roll < 0.75) {
      s.pickups.push({ kind: 'feather', x, y: FIELD.groundY - 150, taken: false });
    } else {
      s.pickups.push({ kind: 'pie', x, y: FIELD.groundY - 46, taken: false });
    }
    return;
  }
  const roll = r.next();
  // Solid obstacles never stand close together: one jump clears one fence or oven, and the
  // turkey always lands on clear ground with room to jump again.
  const solidOk = x - s.lastSolidX >= 380;
  if (roll < 0.22) {
    if (solidOk) {
      s.obstacles.push({ kind: 'fence', x, width: 26, height: FENCE_H });
      s.lastSolidX = x;
    } else {
      for (let i = 0; i < 3; i += 1) s.pickups.push({ kind: 'corn', x: x + i * 56, y: FIELD.groundY - 46, taken: false });
    }
  } else if (roll < 0.34) {
    s.obstacles.push({ kind: 'mud', x, width: r.range(120, 200), height: MUD_H });
  } else if (roll < 0.46) {
    const kind = zone >= 2 ? 'crate' : r.next() < 0.6 ? 'hay' : 'bush';
    s.spots.push({ kind, x, width: kind === 'hay' ? 96 : 84, height: kind === 'hay' ? 78 : 66 });
  } else if (roll < 0.62) {
    const n = 3 + Math.floor(r.next() * 3);
    for (let i = 0; i < n; i += 1) s.pickups.push({ kind: 'corn', x: x + i * 56, y: FIELD.groundY - 46, taken: false });
  } else if (roll < 0.72) {
    s.pickups.push({ kind: 'pie', x, y: FIELD.groundY - 46, taken: false });
  } else if (roll < 0.78) {
    s.pickups.push({ kind: 'feather', x, y: FIELD.groundY - 150, taken: false });
  } else if (roll < 0.88 && zone >= 2) {
    if (solidOk) {
      s.obstacles.push({ kind: 'oven', x, width: 64, height: OVEN_H });
      s.lastSolidX = x;
    } else {
      s.pickups.push({ kind: 'pie', x, y: FIELD.groundY - 46, taken: false });
    }
  } else {
    if (solidOk) {
      s.obstacles.push({ kind: 'fence', x, width: 26, height: FENCE_H });
      s.lastSolidX = x;
    } else {
      for (let i = 0; i < 3; i += 1) s.pickups.push({ kind: 'corn', x: x + i * 56, y: FIELD.groundY - 46, taken: false });
    }
  }
  // A hiding spot never stays far away: one appears at least every stretch.
  const lastSpot = s.spots.length > 0 ? s.spots[s.spots.length - 1].x : 0;
  if (x - lastSpot > 900) {
    const kind = zone >= 2 ? 'crate' : 'hay';
    s.spots.push({ kind, x: x + 60, width: 96, height: 78 });
  }
}

/** The hiding spot the turkey stands by, or null. */
function nearSpot(s) {
  const t = s.turkey;
  for (const spot of s.spots) {
    if (Math.abs(t.x + 29 - (spot.x + spot.width / 2)) < 70 && t.onGround) return spot;
  }
  return null;
}

/** Whether the farmer can see a visible turkey: in front of him, in range, on the ground. */
function canSeeFarmer(s) {
  const t = s.turkey;
  const f = s.farmer;
  if (t.hidden) return false;
  const gap = t.x - f.x;
  return gap > 0 && gap < FARMER.spotRange;
}

function hit(s, fromX, cause) {
  if (s.turkey.invulnerable > 0 || s.over) return;
  s.lives -= 1;
  s.lastHit = cause;
  // A hit breaks the pickup chain: the combo is gone.
  s.combo = 0;
  s.comboMul = 1;
  hurtTurkey(s.turkey, fromX);
  s.events |= EVENT_HIT;
  if (s.lives <= 0) {
    s.over = true;
    s.events |= EVENT_OVER;
  }
}

/** The farmer catches the turkey: a hit, then the farmer is pushed back and calmed so the
 * player gets room to recover instead of being hit again the moment invulnerability ends. */
function caughtByFarmer(s) {
  const f = s.farmer;
  hit(s, f.x, 'farmer');
  f.x = s.turkey.x - 600;
  f.mode = MODE_PATROL;
  f.alert = 0;
  f.searchTarget = null;
  f.searchTime = 0;
}

export function stepWorld(s, dt, input) {
  s.events = 0;
  if (s.over || s.escaped) return s.events;
  s.time += dt;
  const t = s.turkey;
  const f = s.farmer;

  // A new zone gets its name banner, shown for a couple of seconds.
  const newZone = zoneOf(s.distanceM);
  if (newZone !== s.zone) {
    s.zone = newZone;
    s.banner = ZONES[newZone].name;
    s.bannerT = BANNER_SECONDS;
  }
  if (s.bannerT > 0) s.bannerT -= dt;
  const zone = ZONES[s.zone];
  const farmerMul = zone.farmer;
  const knifeMul = zone.knives;

  // Spawn the track ahead of the turkey.
  while (s.spawnedUpTo < t.x + 1500 && s.spawnedUpTo < ESCAPE_M * PX_PER_M) {
    spawnPattern(s, s.spawnedUpTo);
    s.spawnedUpTo += s.random.range(150, 280);
  }

  // Falling knives, telegraphed first by a glint and a shadow. None fall in the woods.
  s.knifeTimer -= dt;
  if (knifeMul > 0 && s.knifeTimer <= 0) {
    // Knives land well ahead of the turkey: he reaches them after they have landed (and can
    // jump the stuck blade) or while they are still high — never on his head as they fall.
    let x = t.x + s.random.range(700, 1100);
    // Never drop a knife right after a fence or an oven: the turkey needs clear ground to
    // land from that jump before he can jump the knife.
    for (const o of s.obstacles) {
      if (o.kind !== 'mud' && o.x < x && x - o.x < 220) x = o.x + 260;
    }
    s.knives.push({ x, y: -60, state: 'warn', warnT: KNIFE.warn, speed: KNIFE.fall * (0.9 + s.random.next() * 0.2) });
    s.knifeTimer = (KNIFE.interval / knifeMul) * s.random.range(0.8, 1.25);
  }
  for (const k of s.knives) {
    if (k.state === 'warn') {
      k.warnT -= dt;
      if (k.warnT <= 0) k.state = 'falling';
    } else if (k.state === 'falling') {
      k.y += k.speed * dt;
      if (k.y >= FIELD.groundY - KNIFE.height) {
        k.y = FIELD.groundY - KNIFE.height;
        k.state = 'stuck';
        k.stuckT = 0.35;
      }
    } else if (k.state === 'stuck') {
      k.stuckT -= dt;
      if (k.stuckT <= 0) k.state = 'done';
    }
  }
  s.knives = s.knives.filter((k) => k.state !== 'done' && k.x > t.x - 500);

  // The turkey moves; mud under his feet slows him.
  const wasSearching = f.mode === MODE_SEARCH;
  const searchedSpot = f.searchTarget;
  const spot = nearSpot(s);
  const hidden = stepTurkey(t, dt, input.steer, input.jump, input.hide, spot);
  let inMud = false;
  for (const o of s.obstacles) {
    if (o.kind === 'mud' && t.x + 58 > o.x && t.x < o.x + o.width && t.onGround) inMud = true;
  }
  if (inMud && !t.hidden) t.speed = Math.min(t.speed, 180);

  // The farmer moves, and a finished search of the turkey's own hiding spot is a catch.
  const fenceAhead = s.obstacles.some((o) => o.kind !== 'mud' && o.x > t.x && o.x - t.x < 90);
  const spotted = stepFarmer(f, dt, t, canSeeFarmer(s), fenceAhead, spot, farmerMul);
  if (spotted) s.events |= EVENT_SPOTTED;
  if (wasSearching && f.mode === MODE_PATROL && t.hidden && t.hideSpot === searchedSpot) {
    caughtByFarmer(s);
  }

  // The farmer catches a visible turkey he touches.
  if (!t.hidden && t.invulnerable <= 0 && t.x - f.x <= FARMER.catchGap + 4) caughtByFarmer(s);

  // Solid obstacles: a fence or an oven met on the ground is a hit.
  if (t.invulnerable <= 0 && !t.hidden) {
    for (const o of s.obstacles) {
      if (o.kind === 'mud') continue;
      const overlapX = t.x + 58 > o.x + 6 && t.x < o.x + o.width - 6;
      const feetBelowTop = t.y + 52 > FIELD.groundY - o.height + 8;
      if (overlapX && feetBelowTop) {
        hit(s, o.x, o.kind);
        break;
      }
    }
  }

  // A falling or stuck knife that reaches the turkey is a hit.
  if (t.invulnerable <= 0 && !t.hidden) {
    for (const k of s.knives) {
      if (k.state === 'warn') continue;
      const overlapX = t.x + 58 > k.x - 4 && t.x < k.x + KNIFE.width + 4;
      const overlapY = t.y + 52 > k.y && t.y < k.y + KNIFE.height;
      if (overlapX && overlapY) {
        hit(s, k.x, 'knife');
        break;
      }
    }
  }

  // Pickups. Each one without a hit lengthens the chain, and every five in a row
  // multiplies the points, up to x3.
  for (const p of s.pickups) {
    if (p.taken || t.hidden) continue;
    const dx = t.x + 29 - p.x;
    const dy = t.y + 26 - p.y;
    if (Math.abs(dx) < 44 && Math.abs(dy) < 44) {
      p.taken = true;
      s.combo += 1;
      s.comboMul = 1 + Math.min(Math.floor(s.combo / COMBO.perStep), COMBO.maxMul - 1);
      s.pickupScore += PICKUP[p.kind] * s.comboMul;
      s.events |= EVENT_PICKUP;
    }
  }

  // Dust while running, leaves in the farmyard, embers by the ovens.
  if (t.onGround && t.speed > 120 && !t.hidden && s.random.next() < 0.35) {
    s.particles.push({ kind: 'dust', x: t.x + 6, y: FIELD.groundY - 4, vx: -40, vy: -30, life: 0.5, max: 0.5 });
  }
  s.leafTimer -= dt;
  if (s.leafTimer <= 0 && s.zone === 0) {
    s.particles.push({ kind: 'leaf', x: t.x + s.random.range(300, 1300), y: -10, vx: -30, vy: 46, life: 6, max: 6, spin: s.random.range(0, 6) });
    s.leafTimer = 0.25;
  }
  for (const o of s.obstacles) {
    if (o.kind === 'oven' && o.x > t.x - 100 && o.x < t.x + 1300 && s.random.next() < 0.2) {
      s.particles.push({ kind: 'ember', x: o.x + s.random.range(10, 80), y: FIELD.groundY - o.height + 20, vx: s.random.range(-8, 8), vy: -60, life: 0.8, max: 0.8 });
    }
  }
  for (const p of s.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.kind === 'leaf') p.spin += dt * 3;
  }
  s.particles = s.particles.filter((p) => p.life > 0 && p.x > t.x - 600);

  // Prune what the turkey left behind.
  s.obstacles = s.obstacles.filter((o) => o.x + o.width > t.x - 600);
  s.spots = s.spots.filter((o) => o.x + o.width > t.x - 600);
  s.pickups = s.pickups.filter((p) => !p.taken && p.x > t.x - 600);

  s.distanceM = Math.max(s.distanceM, Math.floor((t.x - 160) / PX_PER_M));
  s.score = s.distanceM + s.pickupScore;

  if (s.distanceM >= ESCAPE_M) {
    s.escaped = true;
    s.score += SCORE.escapeBonus + s.lives * SCORE.lifeBonus;
    s.events |= EVENT_ESCAPED;
  }
  return s.events;
}
