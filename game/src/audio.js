// Tiny WebAudio synth: every sound is generated, no audio files needed.
// Context is created lazily on the first user-triggered sound (autoplay rules).
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  playCard() { tone(520, 0.12, 'triangle', 0.1, 780); },
  hit() { tone(180, 0.16, 'square', 0.08, 70); },
  block() { tone(300, 0.14, 'sine', 0.1, 240); },
  hurt() { tone(140, 0.25, 'sawtooth', 0.07, 60); },
  reward() { tone(660, 0.15, 'triangle', 0.1); setTimeout(() => tone(880, 0.2, 'triangle', 0.1), 110); },
  click() { tone(440, 0.06, 'sine', 0.05); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.1), i * 140)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sine', 0.1), i * 170)); },
};
