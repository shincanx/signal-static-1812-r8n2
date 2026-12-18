// Signal & Static — synthesized radio audio. No audio files: every sound is
// generated with WebAudio (static noise, tuning sweeps, station idents).

let ctx = null;
let master = null;
let muted = false;
let humNodes = null;

export function audioReady() {
  return ctx !== null;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function initAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}

function tone(freq, dur, type = "sine", vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol = 0.18, filterFreq = 1800, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export function sfxCard(band) {
  const base = [196, 294, 440, 330][band] || 294;
  tone(base, 0.16, "triangle", 0.22, base * 1.5);
  noiseBurst(0.08, 0.06, 2600);
}

export function sfxResonance(level) {
  const notes = [523, 587, 659, 784, 880, 1047];
  const n = notes[Math.min(level, notes.length - 1)];
  tone(n, 0.22, "sine", 0.2);
  tone(n * 2, 0.3, "sine", 0.08, null, 0.03);
}

export function sfxHit(big = false) {
  noiseBurst(big ? 0.4 : 0.22, big ? 0.3 : 0.2, big ? 700 : 1100);
  tone(big ? 90 : 130, 0.28, "sawtooth", 0.16, 45);
}

export function sfxShield() {
  tone(392, 0.2, "sine", 0.16, 523);
  tone(784, 0.26, "sine", 0.07, null, 0.05);
}

export function sfxRetune() {
  tone(300, 0.34, "sine", 0.14, 1250);
  noiseBurst(0.3, 0.1, 3200);
}

export function sfxJam() {
  tone(1180, 0.12, "square", 0.08, 1170);
  tone(1180, 0.12, "square", 0.08, 1170, 0.16);
  tone(1180, 0.2, "square", 0.08, 900, 0.32);
}

export function sfxDraw() {
  noiseBurst(0.07, 0.05, 4200);
}

export function sfxTurn() {
  tone(659, 0.12, "triangle", 0.14);
  tone(880, 0.16, "triangle", 0.14, null, 0.09);
}

export function sfxHurt() {
  tone(220, 0.3, "sawtooth", 0.18, 110);
  noiseBurst(0.25, 0.16, 500);
}

export function sfxWin() {
  [523, 659, 784, 1047, 1319].forEach((n, i) => tone(n, 0.4, "triangle", 0.2, null, i * 0.13));
  noiseBurst(0.6, 0.05, 5200, 0.2);
}

export function sfxLose() {
  [440, 415, 392, 311].forEach((n, i) => tone(n, 0.5, "triangle", 0.18, n * 0.97, i * 0.22));
  noiseBurst(1.1, 0.12, 900, 0.3);
}

export function sfxAchievement() {
  tone(988, 0.16, "sine", 0.16);
  tone(1319, 0.3, "sine", 0.16, null, 0.1);
}

export function sfxClick() {
  tone(740, 0.06, "triangle", 0.1);
}

// A quiet carrier hum under the battle, like a transmitter left on.
export function startCarrierHum() {
  if (!ctx || humNodes) return;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.value = 60;
  const gain = ctx.createGain();
  gain.gain.value = 0.012;
  osc.connect(gain).connect(master);
  osc.start();
  humNodes = { osc, gain };
}

export function stopCarrierHum() {
  if (!humNodes) return;
  try { humNodes.osc.stop(); } catch { /* already stopped */ }
  humNodes = null;
}
