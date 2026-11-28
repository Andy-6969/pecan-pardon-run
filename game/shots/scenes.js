// The screenshot scenes behind ?shot=cover|title|hide|end. Each plays the real rules forward from a
// seeded run with the autopilot pressing the keys, and stops on the first frame that shows what
// the shot is for: a kitchen chase with an oven blasting and the farmer's knife coming, a hide in
// the barn while the farmer searches, the end ledger. The title shot first plays a few runs so the
// save holds real medals and a best score. When the frame is drawn the page title says shot-ready.
import { STEP } from '../core/config.js';
import { autopilot } from './autopilot.js';
import { coverMoment, hideMoment } from './moments.js';
import { hideSpotAt } from '../sim/hiding.js';
import { stepRun } from '../sim/step.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 3);

function play(env, s, until, maxSeconds, steer = autopilot) {
  for (let i = 0; i < maxSeconds / STEP; i += 1) {
    stepRun(s, steer(s), STEP);
    env.handleEvents(s);
    env.app.time = s.time;
    if (until(s)) return true;
    if (s.result && s.endT > 1.4) return false;
  }
  return false;
}

const SCENES = {
  title(env) {
    // three quick runs, recorded as any player's would be
    for (const [k, difficulty] of [[11, 'fair'], [3, 'sprout'], [1, 'sprout']]) {
      env.app.ui.difficulty = difficulty;
      env.startRun({ seed: k });
      play(env, env.app.run, () => false, 400);
      env.finishRun();
    }
    env.app.mode = 'title';
    env.app.ui.startStage = 0;
    env.app.ui.difficulty = 'fair';
    env.app.time = 2.15;
  },
  cover(env) {
    env.startRun({ seed, difficulty: 'fair' });
    const s = env.app.run;
    play(env, s, coverMoment, 300);
  },
  hide(env) {
    env.startRun({ seed: seed + 1, difficulty: 'fair' });
    const s = env.app.run;
    let hiding = false;
    const steer = (st) => {
      const c = autopilot(st);
      const gap = st.turkey.x - st.farmer.x;
      if (st.stage.def.id === 'barn' && !st.turkey.hidden && !hiding) {
        const spot = hideSpotAt(st);
        if (spot && spot.kind === 'hay' && gap > 5 && st.turkey.onGround) {
          hiding = true;
          return { ...c, right: false, jumpPressed: false, down: true, downPressed: true };
        }
      }
      if (st.turkey.hidden) return { right: false, left: false, jumpPressed: false, jumpHeld: false, down: false, downPressed: false, dashPressed: false, decoyPressed: false };
      return c;
    };
    play(env, s, hideMoment, 300, steer);
  },
  end(env) {
    SCENES.title(env);
    env.app.ui.difficulty = params.get('difficulty') ?? 'sprout';
    env.startRun({ seed });
    play(env, env.app.run, () => false, 400, (st) => autopilot(st, { hide: true }));
    env.finishRun();
    env.app.time = env.app.run.time;
    env.app.run.endT = 2;
  },
};

export function stageShot(name, env) {
  (SCENES[name] ?? SCENES.cover)(env);
  env.render();
  document.title = 'shot-ready';
}
