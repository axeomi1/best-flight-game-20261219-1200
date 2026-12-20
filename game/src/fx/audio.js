// WebAudio synth: engine drone tied to throttle, wind rush, UI chimes.
let ctx = null, engineOsc = null, engineGain = null, windSrc = null, windGain = null, muted = false;
export function initAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth';
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0;
    engineOsc.connect(filt).connect(engineGain).connect(ctx.destination);
    engineOsc.start();
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    windSrc = ctx.createBufferSource(); windSrc.buffer = buf; windSrc.loop = true;
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 900;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    windSrc.connect(wf).connect(windGain).connect(ctx.destination);
    windSrc.start();
  } catch (e) { ctx = null; }
}
export function setMuted(m) { muted = m; if (engineGain) engineGain.gain.value = 0; if (windGain) windGain.gain.value = 0; }
export function engineSound(throttle, speed, flying) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  engineOsc.frequency.setTargetAtTime(52 + throttle * 88, t, 0.08);
  engineGain.gain.setTargetAtTime(flying ? 0.028 + throttle * 0.05 : 0, t, 0.1);
  windGain.gain.setTargetAtTime(flying ? Math.min(0.06, speed / 1600) : 0, t, 0.15);
}
export function chime(freq = 880, dur = 0.16, type = 'sine', vol = 0.12) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + dur + 0.02);
}
export function ringChime(n) { chime(740 + n * 90, 0.22); setTimeout(() => chime(1108 + n * 90, 0.26), 70); }
export function thud() { chime(72, 0.3, 'triangle', 0.22); }
