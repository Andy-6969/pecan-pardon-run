// Course tests in Node (no browser): builds runs from several seeds and difficulties, plays them
// with the autopilot, and checks the rules hold: the course has all 5 stages and their hazards, the
// farmer catches a turkey that stands still, a careful run reaches the Pardon Gate, and the same
// seed replays to the same score.
//   node tools/simtest.mjs
import { makeRun, stepRun } from '../game/sim/step.js';
import { autopilot } from '../game/shots/autopilot.js';
import { STEP } from '../game/core/config.js';

let failed = 0;
const check = (ok, msg) => {
  console.log(`${ok ? 'pass' : 'FAIL'}  ${msg}`);
  if (!ok) failed += 1;
};
const idle = { right: false, left: false, jumpPressed: false, jumpHeld: false, down: false, downPressed: false, dashPressed: false, decoyPressed: false, choice: 1 };

function play(seed, difficulty, opts = {}, maxSeconds = 400) {
  const s = makeRun({ seed, difficulty, startStage: opts.startStage ?? 0 });
  for (let i = 0; i < maxSeconds / STEP && !(s.result && s.endT > 0.5); i += 1) {
    const c = opts.idle ? idle : autopilot(s, opts);
    stepRun(s, c, STEP);
    s.events.length = 0;
  }
  return s;
}

const s0 = makeRun({ seed: 7 });
const kinds = new Set(s0.course.entities.map((e) => e.kind));
check(s0.course.stages.length === 5, `5 stages, ${Math.round(s0.course.total)} m course`);
for (const k of ['fence', 'mud', 'hay', 'crow', 'cornShock', 'beam', 'barrel', 'oven', 'knifeRack', 'gravy', 'table', 'pie', 'woodpile', 'corn', 'feather']) {
  check(kinds.has(k), `course has ${k}`);
}
const ovens = s0.course.entities.filter((e) => e.kind === 'oven').length;
check(ovens >= 6, `kitchen has ${ovens} ovens`);

const still = play(3, 'fair', { idle: true }, 60);
check(still.result?.kind === 'caught', `a turkey that never dodges is caught (${still.result?.cause} in ${still.result?.stage} at ${still.result?.distance} m)`);

let escapes = 0;
for (const seed of [12, 13, 14, 17, 20, 21]) {
  const r = play(seed, 'sprout');
  const hits = r.stageStats.reduce((a, b) => a + b.hits, 0);
  console.log(`      seed ${seed}: ${r.result?.kind} (${r.result?.cause}) at ${r.result?.distance} m in ${r.result?.stage}, score ${r.score}, hits ${hits}, close shaves ${r.closeShaves}, ${r.time.toFixed(0)} s`);
  if (r.result?.kind === 'escaped') escapes += 1;
}
check(escapes >= 3, `careful autopilot escapes on ${escapes}/6 sprout seeds`);

const a = play(11, 'harvest');
const b = play(11, 'harvest');
check(a.score === b.score && a.result?.distance === b.result?.distance, `seed 11 replays identically (score ${a.score})`);

const sloppy = play(5, 'harvest', { sloppy: 0.12, noDash: true });
console.log(`      sloppy harvest: ${sloppy.result?.kind} (${sloppy.result?.cause}) at ${sloppy.result?.distance} m`);

const kitchen = play(9, 'fair', { startStage: 3 }, 120);
check(kitchen.stageStats[3].reached, `practice start in the kitchen works (${kitchen.result?.kind} at ${kitchen.result?.distance} m)`);

// The Escape Gambit: the run waits for a route, bold doubles score, sneaky clears a third of the hazards.
const g = makeRun({ seed: 21 });
stepRun(g, { ...idle, choice: null }, 1);
check(Boolean(g.gambit) && g.time === 0, 'a run waits on the Escape Gambit card before it starts');
const before = g.course.entities.filter((e) => e.alive && e.x < g.stage.end && ['block', 'oven', 'rack'].includes(e.role)).length;
stepRun(g, { ...idle, choice: 1 }, STEP);
const after = g.course.entities.filter((e) => e.alive && e.x < g.stage.end && ['block', 'oven', 'rack'].includes(e.role)).length;
check(!g.gambit && g.route.kind === 'sneaky' && after < before * 0.75, `the sneaky route clears hazards (${before} -> ${after})`);
const bold = makeRun({ seed: 21 });
stepRun(bold, { ...idle, choice: 0 }, STEP);
for (let i = 0; i < 240; i += 1) stepRun(bold, idle, STEP);
const plain = makeRun({ seed: 21 });
stepRun(plain, { ...idle, choice: 1 }, STEP);
for (let i = 0; i < 240; i += 1) stepRun(plain, idle, STEP);
check(bold.score >= plain.score * 1.8, `the bold route pays double (${bold.score} vs ${plain.score})`);

console.log(failed ? `${failed} failed` : 'all passed');
process.exitCode = failed ? 1 : 0;
