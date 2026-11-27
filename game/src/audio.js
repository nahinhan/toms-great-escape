// All sound is synthesized with WebAudio, so the game ships no audio files and makes no
// network request. Sounds start only after the player's first gesture (browsers demand it)
// and M mutes everything.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    /** Two quick descending chirps: the turkey's gobble. */
    gobble() {
      tone(520, 0.09, 'square', 0.08, 340);
      setTimeout(() => tone(460, 0.1, 'square', 0.08, 300), 90);
    },
    jump() {
      tone(300, 0.12, 'sine', 0.1, 620);
    },
    pickup() {
      tone(880, 0.08, 'triangle', 0.1, 1320);
    },
    feather() {
      tone(660, 0.1, 'triangle', 0.1, 990);
      setTimeout(() => tone(990, 0.12, 'triangle', 0.1, 1320), 90);
    },
    /** A rising alarm when the farmer spots the turkey. */
    alarm() {
      tone(220, 0.28, 'sawtooth', 0.09, 520);
    },
    hit() {
      tone(180, 0.25, 'sawtooth', 0.14, 60);
    },
    caught() {
      tone(392, 0.16, 'square', 0.1, 392);
      setTimeout(() => tone(311, 0.16, 'square', 0.1, 311), 160);
      setTimeout(() => tone(233, 0.4, 'square', 0.11, 116), 320);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.11), i * 130));
    },
    click() {
      tone(600, 0.05, 'sine', 0.07);
    },
  };
}
