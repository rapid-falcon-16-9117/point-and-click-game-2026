// Tiny WebAudio sound kit: every sound is synthesized, no audio files. All calls are safe
// before any user gesture (the context is created lazily and every failure is swallowed),
// so headless screenshot runs never crash on sound.

let ctx = null;

/** Create (or reuse) the audio context after a user gesture; null when audio is unavailable. */
export function ensureAudio() {
  if (ctx !== null) return ctx;
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

/** One soft tone: frequency, seconds, wave shape, volume. */
function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Sound is garnish; a silent game is still a complete game.
  }
}

/** A short filtered noise burst, for the oil pour. */
function noiseBurst(dur, vol = 0.05) {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = ac.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  } catch {
    // Silent is fine.
  }
}

export const sfx = {
  /** Hover tick when the cursor lands on a hotspot. */
  hover() { tone(660, 0.05, 'triangle', 0.04); },
  /** A plain click on wood, floor or panel. */
  click() { tone(220, 0.07, 'triangle', 0.08); },
  /** Picking an object up: two rising notes. */
  pickup() { tone(523, 0.12, 'sine', 0.1); tone(784, 0.18, 'sine', 0.1, 0.09); },
  /** Oil poured into the gears. */
  pour() { noiseBurst(0.5, 0.06); tone(392, 0.3, 'sine', 0.05, 0.1); },
  /** The key sticks: a dull clunk. */
  stuck() { tone(110, 0.15, 'square', 0.07); tone(82, 0.2, 'square', 0.06, 0.08); },
  /** Winding: ratchet clicks, then the midnight chime. */
  wind() {
    for (let i = 0; i < 5; i++) tone(980 + i * 60, 0.05, 'square', 0.05, i * 0.09);
  },
  /** Twelve chimes for midnight, low to high. */
  chime() {
    const notes = [523, 659, 784, 1047];
    for (let i = 0; i < 12; i++) {
      const n = notes[i % notes.length];
      tone(n, 0.9, 'sine', 0.09, i * 0.42);
      tone(n / 2, 0.9, 'sine', 0.05, i * 0.42);
    }
  },
};
