// Boots Pecan's Pardon Run: sizes the canvas, runs the title -> run -> end loop at a fixed
// 120 Hz sim step, routes keys and clicks, turns sim events into sound, particles and screen shake,
// records finished runs, and hands ?shot= links to the screenshot scenes.
import { makeRun, stepRun } from './sim/step.js';
import { unlockAudio, playEvent, toggleMute } from './audio/sfx.js';
import { startMusic, tickMusic, setMusicMood } from './audio/music.js';
import { drawWorld } from './render/draw-world.js';
import { drawHud } from './ui/hud.js';
import { drawTitle } from './ui/title-screen.js';
import { drawEnd } from './ui/end-screen.js';
import { drawGambit } from './ui/gambit-card.js';
import { makeParticles, burst, stepParticles } from './art/particles.js';
import { stageMedal } from './sim/scoring.js';
import { VIEW, STEP, PX_PER_M, GROUND_Y, PLUMES } from './core/config.js';
import { makeInput } from './core/input.js';
import { loadSave, writeSave, recordRun } from './core/save.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fit() {
  const k = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.style.width = `${VIEW.w * k}px`;
  canvas.style.height = `${VIEW.h * k}px`;
}
addEventListener('resize', fit);
fit();

const save = loadSave();
const app = {
  mode: 'title', run: null, save, time: 0, shake: 0, paused: false,
  ui: { difficulty: save.difficulty, plume: save.plume, startStage: 0 },
  particles: makeParticles(), buttons: [], end: null,
};
const input = makeInput(canvas);

const plumeColors = () => (PLUMES.find((p) => p.id === app.ui.plume) ?? PLUMES[0]).colors;

export function startRun(opts = {}) {
  app.run = makeRun({ seed: opts.seed ?? (Date.now() & 0xffff), difficulty: app.ui.difficulty, startStage: app.ui.startStage, ...opts });
  app.mode = 'play';
  app.paused = false;
  app.particles = makeParticles();
  app.end = null;
  input.clearPresses();
  playEvent({ type: 'stage' });
  status.textContent = `Run started: stage ${app.run.stage.index + 1}, ${app.run.stage.def.name}`;
}

function finishRun() {
  const s = app.run;
  const reached = s.stageStats.reduce((n, st, i) => (st.reached ? i + 1 : n), 1);
  const medals = s.course.stages.map((stg, i) => stageMedal(stg.def, s.stageStats[i]));
  const news = s.practice ? ['PRACTICE RUN: best score not counted'] : recordRun(save, { kind: s.result.kind, stage: s.result.stage, distance: s.result.distance, score: s.score, medals, reached: Math.min(5, reached) });
  if (s.practice) medals.forEach((m, i) => { if (m > save.medals[i]) save.medals[i] = m; });
  writeSave(save);
  app.end = { news, best: save.best, runs: save.runs };
  app.mode = 'end';
  status.textContent = s.result.kind === 'escaped' ? 'Pardoned! You escaped.' : `Caught in ${s.result.stage}.`;
}

function handleEvents(s) {
  const wx = s.turkey.x * PX_PER_M;
  const wy = GROUND_Y - s.turkey.y;
  for (const ev of s.events) {
    playEvent(ev);
    burst(app.particles, ev.type, wx, wy, plumeColors());
    if (ev.type === 'hit') app.shake = 14;
    if (ev.type === 'faceplant' || ev.type === 'ovenBlast') app.shake = Math.max(app.shake, 8);
    if (ev.type === 'caught') app.shake = 18;
    if (ev.type === 'stage') status.textContent = `Stage ${ev.index + 1}: ${s.stage.def.name}`;
  }
  s.events.length = 0;
}

function clickAt(buttons, c) {
  return buttons.find((b) => c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h);
}

function update(dt) {
  app.time += dt;
  const clicks = input.takeClicks();
  if (clicks.length) unlockAudio();
  if (input.tapped('KeyM')) toggleMute();

  if (app.mode === 'title') {
    for (const c of clicks) {
      const b = clickAt(app.buttons, c);
      if (!b) continue;
      if (b.action === 'difficulty') app.ui.difficulty = b.value;
      if (b.action === 'plume') app.ui.plume = b.value;
      if (b.action === 'stage') app.ui.startStage = b.value;
      if (b.action === 'run') startRun();
      save.difficulty = app.ui.difficulty;
      save.plume = app.ui.plume;
      writeSave(save);
    }
    if (input.tapped('Space') || input.tapped('Enter')) {
      unlockAudio();
      startRun();
    }
    return;
  }

  if (app.mode === 'end') {
    for (const c of clicks) {
      const b = clickAt(app.buttons, c);
      if (b?.action === 'again') startRun();
      if (b?.action === 'title') app.mode = 'title';
    }
    if (input.tapped('KeyR') || input.tapped('Space') || input.tapped('Enter')) startRun();
    else if (input.tapped('KeyT')) app.mode = 'title';
    if (app.run) stepRun(app.run, input.controls(false), dt);
    stepParticles(app.particles, dt);
    return;
  }

  // a run in play
  if (input.tapped('KeyP') || input.tapped('Escape')) app.paused = !app.paused;
  if (app.paused) {
    if (input.tapped('KeyT')) app.mode = 'title';
    return;
  }
  unlockAudio();
  startMusic();
  const s = app.run;
  if (s.gambit) {
    const pick = clicks.map((c) => clickAt(app.buttons, c)).find((b) => b?.action === 'gambit');
    const c = input.controls(false);
    if (pick) c.choice = pick.value;
    stepRun(s, c, dt);
    handleEvents(s);
    return;
  }
  let decoy = clicks.some((c) => c.button === 0);
  let left = dt;
  while (left > 1e-6) {
    const h = Math.min(STEP, left);
    stepRun(s, input.controls(decoy), h);
    decoy = false;
    handleEvents(s);
    left -= h;
  }
  setMusicMood(s.stage.index, s.turkey.hidden);
  stepParticles(app.particles, dt);
  app.shake = Math.max(0, app.shake - dt * 40);
  if (s.result && s.endT > 1.3) finishRun();
}

export function render() {
  const view = { time: app.time, plume: plumeColors(), particles: app.particles, shake: app.shake, best: save.best, paused: app.paused };
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  if (app.mode === 'title') {
    app.buttons = drawTitle(ctx, save, app.ui, app.time);
    return;
  }
  drawWorld(ctx, app.run, view);
  if (app.mode === 'play') drawHud(ctx, app.run, view);
  if (app.mode === 'play' && app.run.gambit) app.buttons = drawGambit(ctx, app.run, app.time, view.plume);
  if (app.mode === 'end') app.buttons = drawEnd(ctx, app.run, app.end, app.time, view.plume);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  import('./shots/scenes.js').then((m) => m.stageShot(shot, { app, render, startRun, finishRun, handleEvents }));
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    update(dt);
    tickMusic();
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
