// Hiding: duck (S) beside a hay bale, corn shock, tablecloth or woodpile and the turkey vanishes
// into it. His nerve drains while he waits; if the farmer saw him go in, he is yanked out; if he
// keeps still until the search ends, the farmer gives up and falls back. Jump or run to break cover.
import { TURKEY } from '../core/config.js';
import { KINDS } from './hazards.js';

/** The hiding spot the turkey is standing at, or null. */
export function hideSpotAt(state) {
  const t = state.turkey;
  for (const e of state.course.near) {
    if (e.role === 'hide' && t.x > e.x - 0.4 && t.x < e.x + e.w + 0.4) return e;
  }
  return null;
}

export function stepHiding(state, c, dt, hooks) {
  const t = state.turkey;
  if (!t.hidden) {
    t.nerve = Math.min(TURKEY.nerveMax, t.nerve + dt * 0.8);
    const spot = hideSpotAt(state);
    state.hidePrompt = spot && t.onGround ? spot : null;
    if (spot && c.downPressed && t.onGround && t.stumbleT <= 0 && t.nerve > 1) {
      t.hidden = true;
      t.hideSpot = spot;
      t.speed = 0;
      t.ducking = false;
      t.slideT = 0;
      t.x = Math.min(Math.max(t.x, spot.x + 0.6), spot.x + spot.w - 0.4);
      state.events.push({ type: 'hide' });
      hooks.hid(spot);
    }
    return;
  }
  state.hidePrompt = null;
  t.nerve -= dt;
  const leave = c.jumpPressed || c.right || c.dashPressed;
  if (leave || t.nerve <= 0) {
    unhide(state, t.nerve <= 0 ? 'panic' : 'leave');
  }
}

export function unhide(state, why) {
  const t = state.turkey;
  if (!t.hidden) return;
  t.hidden = false;
  t.hideSpot = null;
  t.speed = TURKEY.runSpeed * 0.6;
  if (why === 'panic') {
    state.events.push({ type: 'panic' });
    state.popup('NERVE GONE! GOBBLE!', '#ffcf5a');
  } else {
    state.events.push({ type: 'unhide' });
  }
}

/** The farmer saw the turkey dive in: he drags him out and it costs a feather. */
export function yankFromHiding(state, hurt) {
  unhide(state, 'yank');
  state.popup('YANKED OUT!', '#ff6b5a');
  hurt('yank');
}

export function hideLabel(spot) {
  return KINDS[spot.kind]?.label ?? 'S TO HIDE';
}
