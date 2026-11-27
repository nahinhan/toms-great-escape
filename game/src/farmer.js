// The farmer: Old Ben, who patrols the farm, chases when he spots Tom, searches the hiding
// spots when Tom slips out of sight, and cuts Tom off with a burst when Tom is cornered by a
// fence. He never teleports and never knows where Tom hides until he checks the spot himself.

import { FARMER } from './config.js';

export const MODE_PATROL = 'patrol';
export const MODE_CHASE = 'chase';
export const MODE_SEARCH = 'search';

export function createFarmer() {
  return {
    x: -320,
    y: 0,
    mode: MODE_PATROL,
    alert: 0,
    searchTarget: null,
    searchTime: 0,
    walkPhase: 0,
  };
}

/**
 * Advance the farmer one step. `turkey` is the turkey's state, `canSee` whether Ben has a
 * clear line of sight to a visible turkey, `fenceAhead` whether Tom is pressed against a
 * fence (Ben cuts him off with a burst), and `spotAt` the hiding spot Ben should search.
 * `speedMul` is the zone's difficulty. Returns 'spotted' the moment the chase begins.
 */
export function stepFarmer(f, dt, turkey, canSee, fenceAhead, spotAt, speedMul) {
  let spotted = false;
  const gap = turkey.x - f.x;

  if (f.mode === MODE_CHASE) {
    // A chase is lost when Tom stays out of sight long enough, or hides.
    if (turkey.hidden) {
      f.alert = Math.max(0, f.alert - dt * 0.5);
      // Ben lost sight of Tom: he creeps toward where Tom vanished, but never closer
      // than a stride and a half — he does not know exactly where Tom is.
      const keepAway = 120;
      if (gap > keepAway) f.x += FARMER.search * speedMul * dt;
      f.walkPhase += dt * 6;
      if (f.alert < 0.25) {
        f.mode = MODE_SEARCH;
        f.searchTarget = spotAt ?? turkey.hideSpot;
        f.searchTime = 0;
      }
      return spotted;
    } else if (!canSee) {
      f.alert = Math.max(0, f.alert - dt * 0.35);
      if (f.alert < 0.2) f.mode = MODE_PATROL;
    }
  } else if (canSee && !turkey.hidden) {
    f.alert = Math.min(1, f.alert + dt * 0.9);
    if (f.alert >= FARMER.chaseAlert && f.mode !== MODE_CHASE) {
      f.mode = MODE_CHASE;
      spotted = true;
    }
  } else {
    f.alert = Math.max(0, f.alert - dt * 0.25);
  }

  if (f.mode === MODE_SEARCH) {
    const target = f.searchTarget;
    if (target) {
      const dx = target.x + target.width / 2 - f.x;
      const dir = dx > 0 ? 1 : -1;
      f.x += dir * FARMER.search * speedMul * dt;
      f.walkPhase += dt * 8;
      if (Math.abs(dx) < 24) {
        f.searchTime += dt;
        if (f.searchTime >= FARMER.searchTime) {
          f.mode = MODE_PATROL;
          f.alert = 0;
          f.searchTarget = null;
          f.searchTime = 0;
        }
      }
    } else {
      f.mode = MODE_PATROL;
    }
    return spotted;
  }

  const speed = f.mode === MODE_CHASE ? FARMER.chase : FARMER.patrol;
  let mul = speedMul;
  // The cut-off burst: Tom against a fence while Ben chases is a corner, and Ben runs harder.
  if (f.mode === MODE_CHASE && fenceAhead) mul *= FARMER.cutoff / FARMER.chase;
  f.x += speed * mul * dt;
  f.walkPhase += dt * (f.mode === MODE_CHASE ? 13 : 7);

  // Ben never runs past Tom: he stops a stride short and the catch is a touch, not a pass-through.
  if (gap < FARMER.catchGap && f.x > turkey.x - FARMER.catchGap) f.x = turkey.x - FARMER.catchGap;
  return spotted;
}
