// Lays the five stages end to end into one seeded course, Farmyard to Pardon Road: each stage
// strings its weighted beats from its own file, with a breather at its start, a feather pickup at
// its middle and a gate at its end. Also keeps the short list of entities near the turkey.
import farmyard from '../stages/farmyard.js';
import cornfield from '../stages/cornfield.js';
import barn from '../stages/barn.js';
import kitchen from '../stages/kitchen.js';
import road from '../stages/pardon-road.js';
import { makeEntity } from './hazards.js';

export const STAGES = [farmyard, cornfield, barn, kitchen, road];

function pickBeat(rng, beats) {
  const total = beats.reduce((s, b) => s + b.weight, 0);
  let r = rng.next() * total;
  for (const b of beats) {
    r -= b.weight;
    if (r <= 0) return b;
  }
  return beats[beats.length - 1];
}

export function buildCourse(rng, diff) {
  const stages = [];
  const entities = [];
  let start = 0;
  STAGES.forEach((def, index) => {
    const end = start + def.length;
    stages.push({ def, index, start, end });
    let x = start + (index === 0 ? 22 : 14);
    // Two spare feathers per stage, at about a third and two thirds of the way.
    const featherAt = [0.35, 0.72];
    while (x < end - 22) {
      const beat = pickBeat(rng, def.beats);
      for (const spec of beat.build(rng, x)) entities.push(makeEntity(spec));
      // Harder settings pack the beats tighter.
      x += beat.span / diff.hazards + rng.range(1, 4);
      if (featherAt.length && x > start + def.length * featherAt[0]) {
        entities.push(makeEntity({ kind: 'feather', x: x + 1, y: 120 }));
        featherAt.shift();
        x += 4;
      }
    }
    start = end;
  });
  entities.sort((a, b) => a.x - b.x);
  return { stages, entities, total: start, near: [], cursor: 0 };
}

/** The stage at a course position. */
export function stageAt(course, x) {
  for (const s of course.stages) if (x < s.end) return s;
  return course.stages[course.stages.length - 1];
}

/** Refreshes course.near: the entities from 30 m behind to 60 m ahead of the turkey. */
export function refreshNear(course, x) {
  const lo = x - 30;
  const hi = x + 60;
  course.near = course.entities.filter((e) => e.alive && e.x + (e.w || 0) > lo && e.x < hi);
}
