// The hazards of the course and how each behaves: fences and pitchforks to hop, beams and crows to
// duck, pumpkins, barrels and rolling pins that roll at the turkey, ovens that glow then blast
// flame along the floor, knife racks that drop a carving knife, mud and gravy underfoot, and the
// carving knives the farmer throws. Each kind has a hitbox (metres along, pixels above the floor).
import { FARMER } from '../core/config.js';
import { turkeyHeight } from './turkey.js';

export const KINDS = {
  fence: { role: 'block', w: 0.5, y0: 0, y1: 72, stat: 'fence', label: 'FENCE · JUMP' },
  pitchfork: { role: 'block', w: 1.4, y0: 0, y1: 28, stat: 'pitchfork', label: 'PITCHFORK · JUMP' },
  pie: { role: 'block', w: 1.0, y0: 0, y1: 42, stat: 'pie', label: 'HOT PIE · JUMP' },
  pumpkin: { role: 'block', w: 0.95, y0: 0, y1: 56, stat: 'pumpkin', rolls: true, label: 'PUMPKIN!' },
  barrel: { role: 'block', w: 1.05, y0: 0, y1: 70, stat: 'barrel', rolls: true, label: 'BARREL!' },
  pin: { role: 'block', w: 1.1, y0: 0, y1: 30, stat: 'pin', rolls: true, label: 'ROLLING PIN' },
  crow: { role: 'block', w: 1.1, y0: 50, y1: 104, stat: 'crow', flies: true, label: 'CROW · DUCK' },
  beam: { role: 'block', w: 1.6, y0: 52, y1: 520, stat: 'beam', label: 'LOW BEAM · DUCK' },
  oven: { role: 'oven', w: 3.2, y0: 0, y1: 96, stat: 'oven', label: 'OVEN 425°F' },
  knifeRack: { role: 'rack', w: 0.5, y0: 0, y1: 0, stat: 'knife', label: 'KNIFE RACK' },
  mud: { role: 'zone', zone: 'mud', stat: 'mud' },
  gravy: { role: 'zone', zone: 'gravy', stat: 'gravy' },
  hay: { role: 'hide', w: 2.4, stat: 'hideHay', label: 'HAY · S TO HIDE' },
  cornShock: { role: 'hide', w: 2.1, stat: 'hideCornShock', label: 'CORN SHOCK · S TO HIDE' },
  table: { role: 'hide', w: 3.4, stat: 'hideTable', label: 'TABLE · S TO HIDE' },
  woodpile: { role: 'hide', w: 2.5, stat: 'hideWoodpile', label: 'WOODPILE · S TO HIDE' },
  corn: { role: 'pickup' },
  feather: { role: 'pickup' },
};

export const OVEN_CYCLE = { closed: 1.9, glow: 0.85, blast: 1.15 };

/** Makes a course entity from a stage beat's spec. */
export function makeEntity(spec) {
  const kind = KINDS[spec.kind];
  return {
    ...spec,
    w: spec.w ?? kind?.w ?? 0.6,
    y0: kind?.y0 ?? 0,
    y1: kind?.y1 ?? 0,
    role: kind?.role ?? 'decor',
    alive: true,
    passed: false,
    hitThis: false,
    minGap: Infinity,
    t: spec.phase ?? 0,
    vx: spec.speed ? -spec.speed : 0,
    drop: null,
  };
}

/** The oven's phase at its own clock: closed, glow (warning) or blast. */
export function ovenPhase(e) {
  const total = OVEN_CYCLE.closed + OVEN_CYCLE.glow + OVEN_CYCLE.blast;
  const u = ((e.t % total) + total) % total;
  if (u < OVEN_CYCLE.closed) return { name: 'closed', u: u / OVEN_CYCLE.closed };
  if (u < OVEN_CYCLE.closed + OVEN_CYCLE.glow) return { name: 'glow', u: (u - OVEN_CYCLE.closed) / OVEN_CYCLE.glow };
  return { name: 'blast', u: (u - OVEN_CYCLE.closed - OVEN_CYCLE.glow) / OVEN_CYCLE.blast };
}

/** Moves what moves: rollers and crows come at the turkey once he is near, ovens cycle, racks drop. */
export function stepHazards(state, dt) {
  const tx = state.turkey.x;
  for (const e of state.course.near) {
    if (!e.alive) continue;
    const kind = KINDS[e.kind];
    if (kind?.rolls || kind?.flies) {
      if (e.x - tx < 26) e.x += e.vx * dt;
      e.t += dt;
    } else if (e.role === 'oven') {
      const before = ovenPhase(e).name;
      e.t += dt;
      const now = ovenPhase(e).name;
      if (before !== now && now === 'blast' && Math.abs(e.x - tx) < 22) state.events.push({ type: 'ovenBlast' });
    } else if (e.role === 'rack') {
      if (!e.drop && e.x - tx < 5.2 && e.x - tx > -1) {
        e.drop = { t: 0, y: 430, vy: 0, landed: false };
        state.events.push({ type: 'rackDrop' });
      }
      if (e.drop && !e.drop.landed) {
        e.drop.t += dt;
        if (e.drop.t > 0.45) {
          e.drop.vy += 3600 * dt;
          e.drop.y -= e.drop.vy * dt;
          if (e.drop.y <= 0) {
            e.drop.y = 0;
            e.drop.landed = true;
            state.events.push({ type: 'thunk' });
          }
        }
      }
    }
  }
  // The farmer's thrown carving knives fly forward along the course.
  for (const k of state.knives) {
    k.x += FARMER.knifeSpeed * dt;
    k.spin += dt * 22;
    k.age += dt;
  }
  state.knives = state.knives.filter((k) => k.alive && k.age < 3);
}

/** The hitboxes a hazard presents this instant, as [x0, x1, y0, y1] lists (metres, pixels). */
export function hazardBoxes(e) {
  if (e.role === 'block') return [[e.x, e.x + e.w, e.y0, e.y1]];
  if (e.role === 'oven') {
    const p = ovenPhase(e);
    if (p.name !== 'blast') return [];
    const reach = Math.min(1, p.u * 4) * e.w;
    return [[e.x - 0.4, e.x - 0.4 + reach, 0, e.y1]];
  }
  if (e.role === 'rack' && e.drop && !e.drop.landed) return [[e.x - 0.25, e.x + 0.25, e.drop.y, e.drop.y + 60]];
  return [];
}

/** Checks the turkey against every live hazard: hits, close shaves and the hazards he has passed. */
export function collideHazards(state, onHit, onPass) {
  const t = state.turkey;
  const half = 0.55;
  const tx0 = t.x - half;
  const tx1 = t.x + half;
  const ty0 = t.y;
  const ty1 = t.y + turkeyHeight(t);
  for (const e of state.course.near) {
    if (!e.alive || e.passed) continue;
    if (e.role === 'block' || e.role === 'oven' || e.role === 'rack') {
      for (const [x0, x1, y0, y1] of hazardBoxes(e)) {
        if (x1 < tx0 || x0 > tx1) continue;
        // Vertical room left between the turkey and the hazard while they overlap along the course.
        const gap = ty0 >= y1 ? ty0 - y1 : y0 >= ty1 ? y0 - ty1 : -1;
        if (gap < 0) {
          if (!t.hidden && t.invulnT <= 0 && t.dashT <= 0) {
            e.hitThis = true;
            onHit(e);
          }
        } else {
          e.minGap = Math.min(e.minGap, gap);
        }
      }
      const end = e.role === 'oven' ? e.x + e.w : e.role === 'rack' ? e.x + 0.3 : e.x + e.w;
      if (tx0 > end) {
        e.passed = true;
        onPass(e);
      }
    }
  }
  for (const k of state.knives) {
    if (!k.alive) continue;
    const kx0 = k.x - 0.5;
    const kx1 = k.x + 0.5;
    if (kx1 < tx0 || kx0 > tx1) continue;
    const gap = ty0 >= k.y1 ? ty0 - k.y1 : k.y0 >= ty1 ? k.y0 - ty1 : -1;
    if (gap < 0 && !t.hidden && t.invulnT <= 0 && t.dashT <= 0) {
      k.alive = false;
      onHit({ kind: 'knife', thrown: true });
    } else if (gap >= 0) {
      k.minGap = Math.min(k.minGap, gap);
    }
  }
  for (const k of state.knives) {
    if (k.alive && !k.passed && k.x - 0.5 > tx1) {
      k.passed = true;
      onPass({ kind: 'knife', thrown: true, minGap: k.minGap, hitThis: false });
    }
  }
}

/** The floor underfoot at the turkey's position: 'mud', 'gravy' or null. */
export function floorZoneAt(state) {
  const x = state.turkey.x;
  for (const e of state.course.near) {
    if (e.role === 'zone' && x >= e.x && x <= e.x + e.w) return KINDS[e.kind].zone;
  }
  return null;
}
