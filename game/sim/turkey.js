// Pecan the turkey: running speed (sprint, brake), the jump and its mid-air double flap, the duck
// and slide, the feather dash, and how a hit staggers him. Pure rules on the state, no drawing.
import { TURKEY } from '../core/config.js';

export function makeTurkey(feathers) {
  return {
    x: 4, y: 0, vy: 0, speed: TURKEY.runSpeed,
    onGround: true, flapsLeft: 1, ducking: false, slideT: 0,
    dashT: 0, dashCd: 0, stamina: TURKEY.staminaMax,
    stumbleT: 0, invulnT: 0, feathers, maxFeathers: feathers,
    hidden: false, hideSpot: null, nerve: TURKEY.nerveMax,
    runPhase: 0, flapT: 0, skid: 0, airTime: 0, decoys: 0,
  };
}

/** The turkey's hitbox height right now: low while ducking or sliding. */
export function turkeyHeight(t) {
  return t.ducking || t.slideT > 0 ? TURKEY.duckHeight : TURKEY.height;
}

export function stepTurkey(state, c, dt) {
  const t = state.turkey;
  if (t.hidden) return;
  if (t.dashCd > 0) t.dashCd -= dt;
  if (t.invulnT > 0) t.invulnT -= dt;

  // Speed: the run speed, sprint while stamina lasts, brake, a stumble after a hit, mud and gravy.
  let target = TURKEY.runSpeed;
  const sprinting = c.right && t.stamina > 0.05 && t.stumbleT <= 0;
  if (sprinting) {
    target = TURKEY.sprintSpeed;
    t.stamina = Math.max(0, t.stamina - dt);
  } else {
    t.stamina = Math.min(TURKEY.staminaMax, t.stamina + TURKEY.staminaRegen * dt);
  }
  if (c.left) target = TURKEY.brakeSpeed;
  const zone = state.floorZone;
  if (zone === 'mud' && t.onGround) target *= 0.55;
  if (t.stumbleT > 0) {
    t.stumbleT -= dt;
    target = TURKEY.stumbleSpeed;
  }
  if (t.dashT > 0) {
    t.dashT -= dt;
    target = TURKEY.dashSpeed;
  }
  const accel = zone === 'gravy' && t.onGround ? 3 : TURKEY.accel;
  if (zone === 'gravy' && t.onGround) {
    target = Math.max(target, TURKEY.runSpeed + 2.2);
    t.skid = 0.25;
  }
  if (t.skid > 0) t.skid -= dt;
  t.speed += Math.sign(target - t.speed) * Math.min(Math.abs(target - t.speed), accel * dt * (t.dashT > 0 ? 6 : 1));
  t.x += t.speed * dt;
  t.runPhase += t.speed * dt * 1.6;

  // Feather dash: a burst of speed that slips out of the farmer's grab.
  if (c.dashPressed && t.dashCd <= 0 && t.stumbleT <= 0) {
    t.dashT = TURKEY.dashTime;
    t.dashCd = TURKEY.dashCooldown;
    state.events.push({ type: 'dash' });
  }

  // Jump from the ground, then one flap in the air.
  if (c.jumpPressed) {
    if (t.onGround) {
      t.vy = TURKEY.jumpV;
      t.onGround = false;
      t.flapsLeft = 1;
      t.slideT = 0;
      state.events.push({ type: 'jump' });
    } else if (t.flapsLeft > 0) {
      t.vy = TURKEY.flapV;
      t.flapsLeft -= 1;
      t.flapT = 0.3;
      state.events.push({ type: 'flap' });
    }
  }
  if (t.flapT > 0) t.flapT -= dt;
  if (!t.onGround) {
    t.airTime += dt;
    // Holding jump floats a little: a glide on the way down.
    const glide = c.jumpHeld && t.vy < 0 ? 0.55 : 1;
    t.vy -= TURKEY.gravity * glide * dt;
    t.y += t.vy * dt;
    if (c.down) t.vy -= TURKEY.gravity * 1.2 * dt;
    if (t.y <= 0) {
      t.y = 0;
      t.vy = 0;
      t.onGround = true;
      t.airTime = 0;
      state.events.push({ type: 'land' });
    }
  }

  // Duck while down is held on the ground; a tap while running fast becomes a short slide.
  const wasDucking = t.ducking;
  t.ducking = t.onGround && c.down;
  if (t.ducking && !wasDucking && t.speed > TURKEY.runSpeed - 0.5) t.slideT = TURKEY.slideTime;
  if (t.slideT > 0) t.slideT -= dt;
}

/** A hazard hit: lose a feather, stagger, and a short spell of safety. Returns true if it was the last. */
export function hurtTurkey(state, cause) {
  const t = state.turkey;
  if (t.invulnT > 0 || t.dashT > 0 || t.hidden) return false;
  t.feathers -= 1;
  t.stumbleT = 0.65;
  t.invulnT = 1.4;
  t.vy = Math.max(t.vy, 380);
  if (t.y <= 0) {
    t.y = 1;
    t.onGround = false;
  }
  state.events.push({ type: 'hit', cause });
  return t.feathers <= 0;
}
