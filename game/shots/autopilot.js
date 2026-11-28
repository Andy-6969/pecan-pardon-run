// A simple player that reads the same state a person sees and presses the same keys: jump low
// hazards, duck beams, crows and high knives, wait out an oven's blast, sprint past knife racks and
// hop the farmer's lunge. The screenshot scenes and the course tests play the real rules with it.
import { ovenPhase } from '../sim/hazards.js';
import { hideSpotAt } from '../sim/hiding.js';

export function autopilot(state, opts = {}) {
  const t = state.turkey;
  const c = { right: false, left: false, jumpPressed: false, jumpHeld: false, down: false, downPressed: false, dashPressed: false, decoyPressed: false };
  if (state.result) return c;
  if (state.gambit) {
    // bold route while there are feathers to spare, sneaky otherwise
    c.choice = opts.choice ?? (t.feathers >= 2 ? 0 : 1);
    return c;
  }
  if (opts.hide) {
    // Explorer style: duck into hiding spots when the farmer is far enough not to see, and wait
    // until he gives up the search.
    const f0 = state.farmer;
    if (t.hidden) {
      if (f0.state === 'giveup' || t.nerve < 0.7) c.right = true;
      return c;
    }
    const spot = hideSpotAt(state);
    if (spot && t.onGround && t.x - f0.x > 5.5 && f0.state === 'chase' && state.knives.length === 0 && t.nerve > 3) {
      c.downPressed = true;
      c.down = true;
      return c;
    }
  }
  const sloppy = opts.sloppy ?? 0;
  const rel = (e) => Math.max(0.5, t.speed - (e.vx || 0));
  let wantJump = false;
  let wantDuck = false;
  let overheadSoon = false;
  let lowUnder = false;
  let ovenJump = false;
  for (const e of state.course.near) {
    if (!e.alive || e.passed) continue;
    const d = e.x - (t.x + 0.55);
    if (e.role === 'block') {
      if (d < -e.w - 1.2 || d > 14) continue;
      const ttc = d / rel(e);
      if (e.y0 >= 45) {
        if (ttc < 0.42 + sloppy) wantDuck = true;
        if (ttc < 0.8) overheadSoon = true;
      } else {
        if (ttc > 0.02 && ttc < 0.17 - sloppy) wantJump = true;
        // Coming down onto something low: flap to stay over it.
        if (!t.onGround && t.vy < 0 && ttc < 0.3 && d > -e.w - 1.1 && t.y < e.y1 + 50) lowUnder = true;
      }
    } else if (e.role === 'oven') {
      const lead = d - 0.4;
      if (lead > -e.w - 1.2 && lead < 8) {
        const p = ovenPhase(e);
        const closedLeft = p.name === 'closed' ? (1 - p.u) * 1.9 : 0;
        const need = (Math.max(0, lead) + e.w + 1.3) / Math.max(t.speed, 6);
        const hot = p.name !== 'closed' || closedLeft < need;
        const pressed = t.x - state.farmer.x < 5;
        if (lead > 0 && hot) {
          if (pressed) {
            // No room to wait with the farmer this close: sprint and jump the flame.
            c.right = true;
            if (lead / Math.max(t.speed, 6) < 0.12) wantJump = true;
            ovenJump = true;
          } else {
            c.left = true;
          }
        }
        if (lead <= 0 && hot) c.right = true;
        if (lead <= 0 && !t.onGround) ovenJump = true;
      }
    } else if (e.role === 'rack') {
      if (d > -1 && d < 8) c.right = true;
    }
  }
  for (const k of state.knives) {
    if (!k.alive || k.passed) continue;
    const behind = t.x - 0.55 - (k.x + 0.5);
    if (behind < -1.2 || behind > 9) continue;
    const ttc = behind / 10.6;
    if (k.high && ttc < 0.34 + sloppy) wantDuck = true;
    if (k.high && ttc < 0.7) overheadSoon = true;
    if (!k.high && ttc < 0.16 - sloppy && ttc > -0.05) wantJump = true;
  }
  const f = state.farmer;
  if (f.state === 'windup' && f.t > 0.18 - sloppy) {
    if (t.dashCd <= 0 && !opts.noDash) c.dashPressed = true;
    else wantJump = true;
  }
  if (wantJump && overheadSoon) {
    // A jump would meet the crow or beam: dash under-and-through instead when we can.
    if (t.dashCd <= 0 && !opts.noDash) c.dashPressed = true;
  }
  if (wantJump && t.onGround && !(overheadSoon && c.dashPressed)) c.jumpPressed = true;
  if (lowUnder && t.flapsLeft > 0 && !overheadSoon) c.jumpPressed = true;
  if (wantDuck && !wantJump) c.down = true;
  if (!t.onGround && overheadSoon && !lowUnder) c.down = true;
  if (!c.left && !c.down && t.x - f.x < 6) c.right = true;
  // Toss a corn decoy when the farmer is close and the way ahead needs waiting (an oven, say).
  if (c.left && t.x - f.x < 5.5 && state.cornBank >= 5 && f.state === 'chase') c.decoyPressed = true;
  c.jumpHeld = !t.onGround && (t.vy > 0 || ovenJump);
  if (ovenJump && !t.onGround && t.vy < -150 && t.flapsLeft > 0) c.jumpPressed = true;
  return c;
}
