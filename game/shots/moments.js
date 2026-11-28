// What each screenshot waits for, as plain tests on the run state, shared by the browser scenes and
// the Node seed finder: the cover is a kitchen moment with an oven blasting just ahead of Pecan and
// the farmer close behind, winding up a carving-knife throw.
import { PX_PER_M } from '../core/config.js';
import { ovenPhase } from '../sim/hazards.js';
import { hideSpotAt } from '../sim/hiding.js';
import { cameraX, ZOOM } from '../render/draw-world.js';

export function screenX(s, x) {
  return (x * PX_PER_M - cameraX(s)) * ZOOM;
}

export function coverMoment(st) {
  if (st.stage.def.id !== 'kitchen' || st.turkey.hidden || st.turkey.feathers < 2 || st.banner || st.result) return false;
  const oven = st.course.near.find((e) => {
    if (e.kind !== 'oven') return false;
    const sx = screenX(st, e.x);
    return sx > 600 && sx < 1060 && ovenPhase(e).name === 'blast' && ovenPhase(e).u > 0.3;
  });
  const fx = screenX(st, st.farmer.x);
  return Boolean(oven) && fx > 150 && st.farmer.state === 'throw' && st.farmer.t > 0.3;
}

export function hideMoment(st) {
  return st.turkey.hidden && st.farmer.state === 'search' && st.farmer.speed === 0 && st.farmer.t > 1.1 && st.stage.def.id === 'barn';
}

const STILL = { right: false, left: false, jumpPressed: false, jumpHeld: false, down: false, downPressed: false, dashPressed: false, decoyPressed: false, choice: null };

/** Steering for the hide shot: the autopilot, but in the barn it dives into the first hay bale it can. */
export function hideSteer(autopilot) {
  let hiding = false;
  return (st) => {
    const c = autopilot(st);
    const gap = st.turkey.x - st.farmer.x;
    if (st.stage.def.id === 'barn' && !st.turkey.hidden && !hiding && !st.gambit) {
      const spot = hideSpotAt(st);
      if (spot && spot.kind === 'hay' && gap > 5 && st.turkey.onGround && st.farmer.state === 'chase') {
        hiding = true;
        return { ...c, right: false, jumpPressed: false, down: true, downPressed: true };
      }
    }
    if (st.turkey.hidden) return STILL;
    return c;
  };
}
