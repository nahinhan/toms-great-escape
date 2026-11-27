// Keyboard and mouse, read as one input. The turkey runs on its own; the player steers it:
// left/right (or A/D) to slow down or sprint, up/W/Space (or a click) to jump, down/S to hide
// near a haystack, bush or crate. P pauses, M mutes, R restarts, Enter/Space confirms.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 8;

const KEY_LEFT = ['ArrowLeft', 'a', 'A'];
const KEY_RIGHT = ['ArrowRight', 'd', 'D'];
const KEY_JUMP = ['ArrowUp', 'w', 'W', ' '];
const KEY_HIDE = ['ArrowDown', 's', 'S'];
const KEY_CONFIRM = ['Enter', ' '];
const KEY_PAUSE = ['p', 'P', 'Escape'];
const KEY_MUTE = ['m', 'M'];
const KEY_RESTART = ['r', 'R'];

export function createInput(canvas) {
  const keys = new Set();
  const actions = { bits: 0 };
  let jumpQueued = false;
  let mouseJump = false;

  function onKeyDown(event) {
    if (KEY_LEFT.includes(event.key) || KEY_RIGHT.includes(event.key) || KEY_JUMP.includes(event.key) || KEY_HIDE.includes(event.key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(event.key);
    if (KEY_JUMP.includes(event.key)) jumpQueued = true;
    if (KEY_CONFIRM.includes(event.key)) actions.bits |= ACTION_CONFIRM;
    if (KEY_PAUSE.includes(event.key)) actions.bits |= ACTION_PAUSE;
    if (KEY_MUTE.includes(event.key)) actions.bits |= ACTION_MUTE;
    if (KEY_RESTART.includes(event.key)) actions.bits |= ACTION_RESTART;
  }

  function onKeyUp(event) {
    keys.delete(event.key);
  }

  function onMouseDown(event) {
    event.preventDefault();
    mouseJump = true;
    jumpQueued = true;
    actions.bits |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    /** -1 to slow down, +1 to sprint, 0 to cruise; jump true for one step; hide while held. */
    read() {
      const left = KEY_LEFT.some((k) => keys.has(k));
      const right = KEY_RIGHT.some((k) => keys.has(k));
      const hide = KEY_HIDE.some((k) => keys.has(k));
      const jump = jumpQueued || mouseJump;
      jumpQueued = false;
      mouseJump = false;
      return { steer: (right ? 1 : 0) - (left ? 1 : 0), jump, hide };
    },
    takeActions() {
      const bits = actions.bits;
      actions.bits = 0;
      return bits;
    },
    /** For scripted playtests: pretend these keys are held. */
    setKeys(list) {
      keys.clear();
      for (const k of list) keys.add(k);
    },
  };
}
