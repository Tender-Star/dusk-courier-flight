// Tiny WebAudio synth: engine hum, gate chime, landing thud. No audio files.
let ctx = null, engineOsc = null, engineGain = null, muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
  } catch { ctx = null; }
}
export function setEngine(throttle, speed) {
  if (!ctx || !engineOsc) return;
  engineOsc.frequency.value = 52 + throttle * 88 + speed * 0.12;
  engineGain.gain.value = muted ? 0 : 0.018 + throttle * 0.05;
}
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, now);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + dur);
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + dur);
}
export const sfx = {
  gate(combo) { tone(660 + combo * 60, 0.22, 'sine', 0.18); setTimeout(() => tone(990 + combo * 60, 0.3, 'sine', 0.16), 90); },
  miss() { tone(220, 0.35, 'triangle', 0.14, -90); },
  warn() { tone(880, 0.14, 'square', 0.05); },
  thud() { tone(74, 0.4, 'sine', 0.3, -34); },
  crash() { tone(160, 0.8, 'sawtooth', 0.22, -120); },
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.42, 'triangle', 0.18), i * 150)); },
};
