// The turkey: Tom, who runs on his own and answers the player's steering. He runs right
// across a scrolling track, jumps fences and ovens, and hides in haystacks, bushes and crates
// when the farmer is too close. A hit costs a life and a knockback; three hits and he is caught.

import { FIELD, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: 160,
    y: FIELD.groundY - TURKEY.height,
    vy: 0,
    speed: TURKEY.cruise,
    onGround: true,
    hidden: false,
    hideSpot: null,
    invulnerable: 0,
    runPhase: 0,
    facing: 1,
  };
}

/**
 * Advance the turkey one step. `steer` is -1 to slow down, +1 to sprint; `jump` fires once;
 * `hide` holds him inside a nearby hiding spot. Returns whether he is still hidden.
 */
export function stepTurkey(t, dt, steer, jump, hide, nearSpot) {
  if (t.invulnerable > 0) t.invulnerable -= dt;

  if (t.hidden) {
    if (!hide || !nearSpot) {
      t.hidden = false;
      t.hideSpot = null;
    }
    t.speed = 0;
    return t.hidden;
  }

  if (hide && nearSpot && t.onGround) {
    t.hidden = true;
    t.hideSpot = nearSpot;
    t.speed = 0;
    return true;
  }

  const target = steer > 0 ? TURKEY.max : steer < 0 ? TURKEY.min : TURKEY.cruise;
  const rate = TURKEY.accel * dt;
  t.speed += Math.max(-rate, Math.min(rate, target - t.speed));
  t.x += t.speed * dt;
  t.runPhase += (t.speed / TURKEY.cruise) * dt * 10;

  if (jump && t.onGround) {
    t.vy = -TURKEY.jump;
    t.onGround = false;
  }
  if (!t.onGround) {
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= FIELD.groundY - TURKEY.height) {
      t.y = FIELD.groundY - TURKEY.height;
      t.vy = 0;
      t.onGround = true;
    }
  }
  return false;
}

/** Knock the turkey back after a hit and grant brief invulnerability. */
export function hurtTurkey(t, fromX) {
  t.invulnerable = TURKEY.invulnerable;
  t.speed = Math.max(60, t.speed * 0.4);
  t.x = Math.max(40, t.x - (t.x >= fromX ? 90 : -40));
  if (t.hidden) {
    t.hidden = false;
    t.hideSpot = null;
  }
}
