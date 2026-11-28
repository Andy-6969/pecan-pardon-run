// What each screenshot waits for, as plain tests on the run state, shared by the browser scenes and
// the Node seed finder: the cover is a kitchen moment with an oven blasting just ahead of Pecan and
// the farmer close behind, winding up a carving-knife throw.
import { PX_PER_M } from '../core/config.js';
import { ovenPhase } from '../sim/hazards.js';
import { cameraX, ZOOM } from '../render/draw-world.js';

export function screenX(s, x) {
  return (x * PX_PER_M - cameraX(s)) * ZOOM;
}

export function coverMoment(st) {
  if (st.stage.def.id !== 'kitchen' || st.turkey.hidden || st.turkey.feathers < 2 || st.banner || st.result) return false;
  const oven = st.course.near.find((e) => {
    if (e.kind !== 'oven') return false;
    const sx = screenX(st, e.x);
    return sx > 640 && sx < 980 && ovenPhase(e).name === 'blast' && ovenPhase(e).u > 0.3;
  });
  const fx = screenX(st, st.farmer.x);
  return Boolean(oven) && fx > 120 && st.farmer.state === 'throw' && st.farmer.t > 0.3;
}

export function hideMoment(st) {
  return st.turkey.hidden && st.farmer.state === 'search' && st.farmer.speed === 0 && st.farmer.t > 1.1;
}
