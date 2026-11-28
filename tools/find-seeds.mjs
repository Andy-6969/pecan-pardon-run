// Plays many seeds with the autopilot in Node and reports how far each gets, so the screenshot
// scenes can name a seed whose run reaches the kitchen with feathers to spare.
//   node tools/find-seeds.mjs [difficulty] [count]
import { makeRun, stepRun } from '../game/sim/step.js';
import { autopilot } from '../game/shots/autopilot.js';
import { coverMoment } from '../game/shots/moments.js';
import { STEP } from '../game/core/config.js';

const difficulty = process.argv[2] ?? 'fair';
const count = Number(process.argv[3] ?? 40);
const opts = { hide: process.argv[4] === 'hide' };
for (let seed = 1; seed <= count; seed += 1) {
  const s = makeRun({ seed, difficulty });
  let cover = null;
  while (!s.result) {
    stepRun(s, autopilot(s, opts), STEP);
    s.events.length = 0;
    if (!cover && coverMoment(s)) cover = `${s.time.toFixed(1)}s @${Math.floor(s.turkey.x)}m`;
  }
  console.log(`seed ${seed}: ${s.result.kind} ${s.result.cause} ${s.result.stage} ${s.result.distance} m score ${s.score} hidden ${s.stageStats.reduce((n, x) => n + x.hidden, 0)} cover ${cover ?? '-'}`);
}
