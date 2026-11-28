// Plays many seeds with the autopilot in Node and reports how far each gets, so the screenshot
// scenes can name a seed whose run shows what each shot needs.
//   node tools/find-seeds.mjs [difficulty] [count] [hide|barnhide]
//     (default)  full runs: the result and whether the cover moment came up
//     hide       the explorer autopilot that hides at spots (the end shot's run)
//     barnhide   the hide shot's steering: does a barn hide with a searching farmer come up
import { makeRun, stepRun } from '../game/sim/step.js';
import { autopilot } from '../game/shots/autopilot.js';
import { coverMoment, hideMoment, hideSteer } from '../game/shots/moments.js';
import { STEP } from '../game/core/config.js';

const difficulty = process.argv[2] ?? 'fair';
const count = Number(process.argv[3] ?? 40);
const mode = process.argv[4] ?? 'run';
const opts = { hide: mode === 'hide' };
for (let seed = 1; seed <= count; seed += 1) {
  const s = makeRun({ seed, difficulty });
  const steer = mode === 'barnhide' ? hideSteer(autopilot) : (st) => autopilot(st, opts);
  let cover = null;
  let hideAt = null;
  while (!s.result && s.time < 400) {
    stepRun(s, steer(s), STEP);
    s.events.length = 0;
    if (!cover && coverMoment(s)) cover = `${s.time.toFixed(1)}s @${Math.floor(s.turkey.x)}m`;
    if (mode === 'barnhide' && hideMoment(s)) {
      hideAt = `${s.time.toFixed(1)}s @${Math.floor(s.turkey.x)}m, ${s.turkey.feathers} feathers`;
      break;
    }
  }
  if (mode === 'barnhide') {
    if (hideAt) console.log(`seed ${seed}: barn hide ${hideAt}`);
    continue;
  }
  console.log(`seed ${seed}: ${s.result.kind} ${s.result.cause} ${s.result.stage} ${s.result.distance} m score ${s.score} hidden ${s.stageStats.reduce((n, x) => n + x.hidden, 0)} cover ${cover ?? '-'}`);
}
