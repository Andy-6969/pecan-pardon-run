// Every sound is synthesised with WebAudio at run time (no sound files): Pecan's gobble, the jump
// and flap, corn pickups, the close-shave ding, the farmer's "spotted" sting and his face-plant,
// the knife's warning shing and whoosh, the oven's roar, mud splashes, the hay rustle when hiding,
// the caught trombone and the pardon fanfare.

let ac = null;
let master = null;
let muted = false;

export function audioContext() {
  return ac;
}

export function unlockAudio() {
  if (!ac) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.55;
    master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

export function masterOut() {
  return master;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.55;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(type, f0, f1, dur, vol = 0.3, delay = 0) {
  if (!ac) return;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, filterFreq, vol = 0.3, delay = 0, type = 'lowpass') {
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = filterFreq;
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(f);
  f.connect(g);
  g.connect(master);
  src.start(t);
}

/** A turkey gobble: a fast warble of short square-wave chirps. */
export function gobble(pitch = 1, delay = 0) {
  for (let i = 0; i < 6; i += 1) tone('square', (520 + (i % 2) * 180) * pitch, (380 + (i % 2) * 120) * pitch, 0.06, 0.09, delay + i * 0.055);
}

const SOUNDS = {
  jump: () => tone('triangle', 300, 620, 0.14, 0.18),
  flap: () => {
    noise(0.12, 1800, 0.25);
    tone('triangle', 420, 760, 0.1, 0.12);
  },
  land: () => noise(0.06, 500, 0.12),
  dash: () => {
    noise(0.25, 2400, 0.3, 0, 'bandpass');
    tone('sawtooth', 200, 700, 0.2, 0.08);
  },
  corn: () => {
    tone('sine', 880, 1320, 0.08, 0.16);
    tone('sine', 1320, 1760, 0.08, 0.12, 0.05);
  },
  feather: () => [660, 880, 1100].forEach((f, i) => tone('sine', f, f, 0.12, 0.15, i * 0.07)),
  closeShave: () => {
    tone('sine', 1200, 1500, 0.1, 0.16);
    tone('sine', 1800, 2000, 0.12, 0.1, 0.06);
  },
  hit: () => {
    noise(0.2, 900, 0.45);
    tone('square', 300, 90, 0.25, 0.16);
    gobble(1.4, 0.06);
  },
  spotted: () => {
    tone('sawtooth', 220, 230, 0.12, 0.16);
    tone('sawtooth', 330, 340, 0.2, 0.14, 0.1);
  },
  lunge: () => noise(0.3, 700, 0.35),
  faceplant: () => {
    noise(0.25, 300, 0.5);
    tone('triangle', 160, 60, 0.3, 0.2);
  },
  knifeWarn: () => {
    tone('sawtooth', 2200, 3200, 0.18, 0.06);
    noise(0.2, 6000, 0.12, 0, 'highpass');
  },
  knifeThrow: () => noise(0.22, 3000, 0.25, 0, 'bandpass'),
  rackDrop: () => tone('sawtooth', 2600, 3600, 0.14, 0.05),
  thunk: () => {
    tone('square', 200, 80, 0.12, 0.16);
    noise(0.05, 4000, 0.1);
  },
  ovenBlast: () => {
    noise(0.9, 500, 0.4);
    tone('sawtooth', 70, 50, 0.8, 0.08);
  },
  splash: () => noise(0.25, 800, 0.3),
  hide: () => noise(0.35, 2500, 0.22, 0, 'bandpass'),
  unhide: () => noise(0.15, 2500, 0.15, 0, 'bandpass'),
  panic: () => gobble(1.3),
  decoy: () => tone('triangle', 500, 900, 0.16, 0.15),
  comboMax: () => [784, 988, 1175, 1568].forEach((f, i) => tone('square', f, f, 0.08, 0.07, i * 0.06)),
  stage: () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.18, 0.18, i * 0.09)),
  caught: () => {
    [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.9 : 0.3, 0.12, i * 0.32));
    gobble(0.8, 1.4);
  },
  escaped: () => {
    [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone('square', f, f, i === 5 ? 0.6 : 0.14, 0.1, i * 0.13));
    gobble(1.1, 0.9);
  },
};

export function playEvent(ev) {
  if (!ac || muted) return;
  const s = SOUNDS[ev.type];
  if (s) s(ev);
}
