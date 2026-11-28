// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by an autopilot that jumps
// fences and ovens, dodges falling knives, hides when the farmer chases and slips out while he
// searches, so the frame is what a real game looks like and the same seed always gives the
// same frame.

import { ESCAPE_M, FIELD, KNIFE, PX_PER_M, STEP } from './config.js';
import { MODE_CHASE, MODE_SEARCH } from './farmer.js';
import { EVENT_ESCAPED, EVENT_OVER, resetWorld, stepWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './hud.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 20;
const WOODS_SECONDS = 12;
const END_LIMIT_SECONDS = 600;

/** The nearest thing to jump — a fence, an oven or a stuck knife — with its distance ahead. */
function jumpTarget(s) {
  const t = s.turkey;
  let best = null;
  const consider = (x, d) => {
    if (d >= 0 && d < 115 && (best === null || d < best)) best = d;
  };
  for (const o of s.obstacles) {
    if (o.kind === 'mud') continue;
    consider(o.x, o.x - (t.x + 58));
  }
  for (const k of s.knives) {
    if (k.state === 'stuck') consider(k.x, k.x - (t.x + 58));
  }
  return best;
}

/**
 * A knife the turkey must do something about, with a committed way past it: 'sprint' when
 * sprinting clears the knife's line before it is low, 'slow' when the only safe move is to
 * let it land and expire first (a stuck knife is jumped over instead, see jumpTarget).
 * Slowing is only offered on the ground, with no fence to jump and Ben far behind — never
 * mid-jump, never when Ben is close. The pass is judged by the turkey's whole body: his
 * front reaching the knife's line to his back clearing it, against the time the knife is low.
 */
function knifePlan(s) {
  const t = s.turkey;
  for (const k of s.knives) {
    if (k.state === 'done' || k.state === 'stuck') continue;
    const fallLeft = FIELD.groundY - KNIFE.height - k.y;
    const tLand = (k.state === 'warn' ? k.warnT : 0) + fallLeft / k.speed;
    const v = Math.max(60, t.speed);
    const tPass = (k.x - (t.x + 58)) / v;
    const tClear = (k.x + KNIFE.width + 4 - t.x) / v;
    if (tClear < 0 || tPass > 1.6) continue;
    if (tPass > tLand + 0.35 || tClear < tLand - 0.1) continue; // The pass misses the knife's low window.
    const tClearSprint = (k.x + KNIFE.width + 4 - t.x) / 345;
    if (tClearSprint < tLand - 0.1) return { action: 'sprint', x: k.x };
    const gap = t.x - s.farmer.x;
    if (t.onGround && jumpTarget(s) === null && gap > 400) return { action: 'slow', x: k.x };
    return { action: 'sprint', x: k.x };
  }
  return null;
}

/** The knife the autopilot committed to getting past, and how: 'sprint' or 'slow'. */
let knifeTarget = null;

/** The nearest hiding spot ahead of the turkey, or null. */
function spotAhead(s, maxDist) {
  const t = s.turkey;
  let best = null;
  for (const sp of s.spots) {
    const d = sp.x + sp.width / 2 - (t.x + 29);
    if (d >= -20 && d < maxDist && (best === null || d < best.d)) best = { spot: sp, d };
  }
  return best;
}

/**
 * One step's input for the turkey. Jumps what is ahead, slows for a knife about to land on
 * him, hides when the farmer chases and a spot is near, and slips out of the spot while the
 * farmer searches it.
 */
export function autopilot(s) {
  const t = s.turkey;
  const f = s.farmer;
  const input = { steer: 0, jump: false, hide: false };

  if (t.hidden) {
    // Slip out while the farmer searches this very spot.
    if (f.mode === MODE_SEARCH && f.searchTarget === t.hideSpot) {
      input.steer = 1;
      return input;
    }
    input.hide = true;
    return input;
  }

  const jump = jumpTarget(s);
  // Jump so the obstacle is under the jump's high arc: a little past the rise, well before
  // the fall — the distance grows with speed, since a faster turkey covers more ground.
  if (jump !== null && jump < 0.09 * t.speed + 4 && t.onGround) input.jump = true;

  const plan = knifePlan(s);
  if (plan) {
    knifeTarget = plan;
    input.steer = plan.action === 'sprint' ? 1 : -1;
  } else if (knifeTarget !== null) {
    // Stay committed to the way past until the knife is behind him or gone. A slow is
    // cancelled the moment a fence appears: the jump takes priority over waiting.
    const k = s.knives.find((kk) => kk.x === knifeTarget.x);
    if (knifeTarget.action === 'slow' && jumpTarget(s) !== null) {
      knifeTarget = null;
    } else if (k && k.x > t.x - 20 && k.state !== 'done') {
      input.steer = knifeTarget.action === 'sprint' ? 1 : -1;
    } else {
      knifeTarget = null;
    }
  }

  if (f.mode === MODE_CHASE) {
    const near = spotAhead(s, 160);
    if (near && near.d < 60) {
      input.hide = true;
      return input;
    }
    input.steer = 1;
    return input;
  }

  if (f.mode === MODE_SEARCH && f.searchTarget) {
    // The farmer is busy searching: sprint past while he looks the other way.
    input.steer = 1;
    return input;
  }

  return input;
}

/**
 * Set `world` to the named scene (start, play, kitchen, woods or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  resetWorld(world);
  if (name !== 'play' && name !== 'kitchen' && name !== 'woods' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'woods') {
    // Jump the escape to the woods' tree line, then sprint it from there: Ben has given
    // up, the knives have stopped, and the path is lined with corn and golden feathers.
    world.turkey.x = 900 * PX_PER_M + 160;
    world.farmer.x = world.turkey.x - 800;
    world.spawnedUpTo = world.turkey.x + 600;
    world.distanceM = 900;
    world.zone = 3;
    for (let i = 0; i < WOODS_SECONDS / STEP; i += 1) {
      const events = stepWorld(world, STEP, autopilot(world));
      if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
    }
    // Fresh banner for the frame, so the shot shows the zone's name.
    world.banner = 'Woods';
    world.bannerT = 1.8;
    return { screen: world.escaped || world.over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  if (name === 'kitchen') {
    // Jump the escape to the kitchen's door, then play it from there.
    world.turkey.x = 700 * PX_PER_M + 160;
    world.farmer.x = world.turkey.x - 260;
    world.spawnedUpTo = world.turkey.x + 600;
    world.distanceM = 700;
    for (let i = 0; i < KITCHEN_SECONDS / STEP; i += 1) {
      const events = stepWorld(world, STEP, autopilot(world));
      if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
    }
    return { screen: world.escaped || world.over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let i = 0; i < limit / STEP; i += 1) {
    const events = stepWorld(world, STEP, autopilot(world));
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
  const over = world.over || world.escaped;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
}
