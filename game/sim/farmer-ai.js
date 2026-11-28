// Farmer Bramble's chase brain, a state machine shown on screen as his label:
//   CHASING   runs after the turkey, faster when he falls far behind
//   LUNGING!  telegraphs (arms out, "!") then dives; a jump, sprint or dash slips it
//   FLAT ON HIS FACE  after a missed dive
//   AIMING    winds up and throws the carving knife, high (duck) or low (jump)
//   SEARCHING reaches a hiding spot and pokes around; gives up if the turkey keeps still
//   DISTRACTED  stops for a tossed corn decoy
//   GOT YOU   the grab that ends the run
import { FARMER } from '../core/config.js';

export function makeFarmer(x) {
  return { x, speed: FARMER.baseSpeed, state: 'chase', t: 0, throwCd: 3, aim: 'high', say: null, sayT: 0, sayCd: 2, searchSpot: null, lungeDodged: false, armT: 0 };
}

export const FARMER_LABELS = {
  chase: 'CHASING', windup: 'LUNGING!', lunge: 'LUNGING!', stumble: 'FLAT ON HIS FACE', throw: 'AIMING THE KNIFE',
  search: 'SEARCHING...', giveup: 'LOST YOU', decoy: 'DISTRACTED', grab: 'GOT YOU!', sawHide: 'SAW YOU HIDE!',
};

const CORNER_LINES = ['Nowhere to go now!', 'End of the line, bird!', 'Got you cornered!'];

function setState(f, state) {
  f.state = state;
  f.t = 0;
}

function say(f, text, time = 1.8) {
  f.say = text;
  f.sayT = time;
}

/** Advances the farmer one step; calls hooks.caught() when he grabs the turkey. */
export function stepFarmer(state, dt, hooks) {
  const f = state.farmer;
  const t = state.turkey;
  const stage = state.stage.def;
  const route = state.route ?? { farmerMod: 1, throwMod: 1 };
  const mult = stage.farmerSpeed * state.diff.farmer * route.farmerMod;
  const chaseSpeed = FARMER.baseSpeed * mult;
  f.t += dt;
  if (f.sayT > 0) f.sayT -= dt;
  f.armT += dt;
  let gap = t.x - f.x;

  switch (f.state) {
    case 'chase': {
      f.speed = chaseSpeed + (gap > FARMER.catchUpGap ? FARMER.catchUpBoost : 0);
      if (t.hidden) {
        f.searchSpot = t.hideSpot;
        if (gap < FARMER.sightGap) {
          setState(f, 'sawHide');
          say(f, 'I saw that, bird!');
        } else {
          setState(f, 'search');
        }
        break;
      }
      if (gap < FARMER.lungeGap) {
        setState(f, 'windup');
        f.lungeDodged = false;
        state.events.push({ type: 'spotted' });
        say(f, 'GOTCHA!', 1);
        break;
      }
      f.throwCd -= dt * stage.throwRate * state.diff.hazards * route.throwMod;
      if (stage.throwRate > 0 && f.throwCd <= 0 && gap > FARMER.throwGapMin && gap < FARMER.throwGapMax) {
        setState(f, 'throw');
        f.aim = state.rng.chance(0.5) ? 'high' : 'low';
        state.events.push({ type: 'knifeWarn', aim: f.aim });
        break;
      }
      f.sayCd -= dt;
      if (f.sayCd <= 0) {
        say(f, state.rng.pick(stage.farmerLine), 2.2);
        f.sayCd = state.rng.range(5, 8);
      }
      break;
    }
    case 'windup':
      f.speed = chaseSpeed * 0.85;
      if (f.t >= FARMER.windupTime) {
        setState(f, 'lunge');
        state.events.push({ type: 'lunge' });
      }
      break;
    case 'lunge': {
      f.speed = 21;
      const reachEnd = f.x + 0.7;
      if (reachEnd >= t.x - 0.55 && t.y < 58 && t.dashT <= 0 && !t.hidden) {
        setState(f, 'grab');
        f.speed = 0;
        hooks.caught('grabbed');
        break;
      }
      if (f.t >= FARMER.lungeTime) {
        setState(f, 'stumble');
        state.events.push({ type: 'faceplant' });
        if (!f.lungeDodged) {
          f.lungeDodged = true;
          hooks.lungeDodged();
        }
      }
      break;
    }
    case 'stumble':
      f.speed = Math.max(0, f.speed - 60 * dt);
      if (f.t >= FARMER.stumbleTime) {
        setState(f, 'chase');
        say(f, state.rng.pick(['Dagnabbit!', 'Slippery bird!', 'Why I oughta...']), 1.4);
      }
      break;
    case 'throw':
      f.speed = chaseSpeed * 0.92;
      if (f.t >= FARMER.throwWindup) {
        const high = f.aim === 'high';
        state.knives.push({ x: f.x + 0.6, y0: high ? 56 : 8, y1: high ? 78 : 30, high, spin: 0, age: 0, alive: true, passed: false, minGap: Infinity });
        state.events.push({ type: 'knifeThrow' });
        f.throwCd = state.rng.range(FARMER.throwCooldown[0], FARMER.throwCooldown[1]);
        setState(f, 'chase');
      }
      break;
    case 'sawHide':
      f.speed = chaseSpeed;
      if (gap < 1.6) {
        hooks.yanked();
        setState(f, 'chase');
        f.throwCd = Math.max(f.throwCd, 1.5);
      }
      break;
    case 'search': {
      const spot = f.searchSpot;
      const standAt = spot ? spot.x - 1.4 : t.x - 2;
      if (!t.hidden) {
        // The turkey broke cover mid-search: if he is close, the farmer lunges at once.
        if (gap < FARMER.lungeGap + 1.2) {
          setState(f, 'windup');
          f.t = FARMER.windupTime * 0.5;
          say(f, 'THERE you are!', 1.2);
          state.events.push({ type: 'spotted' });
        } else {
          setState(f, 'chase');
        }
        break;
      }
      if (f.x < standAt - 0.1) {
        f.speed = Math.min(chaseSpeed, Math.max(3.5, (standAt - f.x) * 1.5));
        f.t = 0;
      } else {
        f.speed = 0;
        if (f.t > 0.2 && f.sayT <= 0) say(f, state.rng.pick(['Where\'d that bird go?', 'Hmm... smells like stuffing.', 'Come out, come out...']), 2);
        if (f.t >= FARMER.searchTime) {
          setState(f, 'giveup');
          hooks.searchFailed();
          say(f, 'Must\'ve gone the other way...', 2.2);
        }
      }
      break;
    }
    case 'giveup':
      f.speed = -6.5;
      if (f.t >= 1.5 || gap > FARMER.maxGap - 0.5) setState(f, 'chase');
      break;
    case 'decoy':
      f.speed = 0;
      if (f.t >= 1.4) {
        setState(f, 'chase');
        say(f, 'Hey! That ain\'t a turkey!', 1.6);
      }
      break;
    case 'grab':
      f.speed = 0;
      break;
    default:
      setState(f, 'chase');
  }

  f.x += f.speed * dt;
  gap = t.x - f.x;
  if (gap > FARMER.maxGap) f.x = t.x - FARMER.maxGap;
  // Cornered: he is close and the turkey has had to slow for something in the way.
  const wasCornered = f.cornered;
  f.cornered = !t.hidden && gap < 5 && t.speed < 7 && t.stumbleT <= 0 && ['chase', 'throw', 'windup'].includes(f.state);
  // (picked by the clock, not the course's random stream, so a seed's course and run stay the same)
  if (f.cornered && !wasCornered) say(f, CORNER_LINES[Math.floor(state.time * 7) % CORNER_LINES.length], 1.4);
}

/** A tossed corn decoy stops the farmer if he is close enough to see it land. */
export function distractFarmer(state) {
  const f = state.farmer;
  if (f.state === 'chase' || f.state === 'throw' || f.state === 'windup') {
    f.state = 'decoy';
    f.t = 0;
    f.say = 'Ooh, corn?';
    f.sayT = 1.2;
    return true;
  }
  return false;
}
