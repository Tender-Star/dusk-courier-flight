// Synthesised sound only: a puttering engine whose pitch follows the throttle,
// a soft wind rush, gate chimes and a thud for hard arrivals. M toggles mute.

export function createAudio() {
  let ctx = null, engineOsc = null, engineGain = null, windGain = null, muted = false;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 62;
    const lowpass = ctx.createBiquadFilter(); lowpass.type = 'lowpass'; lowpass.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
    engineOsc.connect(lowpass).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
    const noise = ctx.createBufferSource();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buf; noise.loop = true;
    const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 900;
    windGain = ctx.createGain(); windGain.gain.value = 0.0;
    noise.connect(band).connect(windGain).connect(ctx.destination);
    noise.start();
  }
  function tone(freq, at, dur, gain) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime + at);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + dur + 0.05);
  }
  return {
    start: ensure,
    toggleMute() { muted = !muted; if (engineGain) engineGain.gain.value = 0; return muted; },
    update(state) {
      if (!ctx || muted) return;
      engineOsc.frequency.value = 48 + state.throttle * 88 + state.speed * 0.12;
      engineGain.gain.value = state.phase === 'flying' ? 0.035 + state.throttle * 0.05 : 0.012;
      windGain.gain.value = Math.max(0, (state.speed - 70)) * 0.00045;
    },
    gate() { tone(880, 0, 0.35, 0.12); tone(1318, 0.12, 0.45, 0.12); },
    warn() { tone(440, 0, 0.18, 0.08); tone(440, 0.24, 0.18, 0.08); },
    thud() { tone(72, 0, 0.5, 0.22); },
    fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.16, 0.6, 0.13)); },
  };
}
