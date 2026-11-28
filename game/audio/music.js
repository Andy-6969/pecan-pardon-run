// A plucky barn-dance loop played by a little WebAudio sequencer: a picked banjo-like lead over an
// oom-pah bass in G major, one bar ahead of time. It speeds up a notch each stage and drops to a
// slow tick while Pecan hides.
import { audioContext, masterOut } from './sfx.js';

const LEAD = [67, 71, 74, 71, 72, 76, 74, 71, 67, 69, 71, 74, 72, 71, 69, 67, 74, 76, 78, 79, 78, 76, 74, 71, 72, 74, 71, 69, 67, 0, 67, 0];
const BASS = [43, 50, 48, 50, 43, 50, 45, 50];

let nextTime = 0;
let step = 0;
let tempo = 150;
let quiet = false;
let playing = false;

const midi = (n) => 440 * 2 ** ((n - 69) / 12);

function pluck(freq, t, dur, vol, type = 'triangle') {
  const ac = audioContext();
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(masterOut());
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function startMusic() {
  const ac = audioContext();
  if (!ac || playing) return;
  playing = true;
  nextTime = ac.currentTime + 0.1;
}

export function stopMusic() {
  playing = false;
}

export function setMusicMood(stageIndex, hidden) {
  tempo = 150 + stageIndex * 10;
  quiet = hidden;
}

/** Schedules the notes due in the next 0.2 s; call every frame. */
export function tickMusic() {
  const ac = audioContext();
  if (!ac || !playing) return;
  const eighth = 60 / tempo / 2;
  while (nextTime < ac.currentTime + 0.2) {
    if (quiet) {
      if (step % 4 === 0) pluck(midi(43), nextTime, 0.2, 0.05, 'sine');
    } else {
      const n = LEAD[step % LEAD.length];
      if (n) pluck(midi(n), nextTime, eighth * 1.6, 0.07, 'triangle');
      if (step % 2 === 0) pluck(midi(BASS[(step / 2) % BASS.length]), nextTime, eighth * 1.8, 0.09, 'sine');
      if (step % 2 === 1) pluck(midi(62 + (step % 4 === 1 ? 0 : 5)), nextTime, 0.05, 0.03, 'square');
    }
    nextTime += eighth;
    step += 1;
  }
}
