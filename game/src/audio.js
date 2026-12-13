// Generated WebAudio sounds — no audio files, no network.
let ctx = null;
let muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.1, 240),
  hit: () => { tone(180, 0.16, 'sawtooth', 0.09, -110); tone(90, 0.2, 'square', 0.05, -40); },
  block: () => tone(330, 0.14, 'triangle', 0.1, -60),
  hurt: () => tone(140, 0.22, 'sawtooth', 0.1, -70),
  draw: () => tone(700, 0.07, 'sine', 0.05, 200),
  coin: () => { tone(1180, 0.09, 'square', 0.05); tone(1560, 0.14, 'square', 0.05, 0, 0.07); },
  buff: () => { tone(440, 0.12, 'triangle', 0.09); tone(660, 0.16, 'triangle', 0.09, 0, 0.09); },
  die: () => tone(300, 0.5, 'sawtooth', 0.08, -240),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, 0, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, 0, i * 0.16)),
  click: () => tone(880, 0.05, 'sine', 0.04),
};
