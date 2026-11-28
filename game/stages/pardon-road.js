// Stage 5, PARDON ROAD: out the back door at dusk and down the lane to the Governor's Pardon Gate.
// Everything comes back at once (fences, mud, crows, pies cooling on the path) and the farmer
// throws the carving knife at his fastest. Reach the gate to be pardoned.
import { cornArc, cornLine } from './farmyard.js';

export default {
  id: 'road',
  name: 'PARDON ROAD',
  tagline: 'The Governor\'s gate closes at sundown. Run!',
  length: 340,
  farmerSpeed: 1.14,
  throwRate: 1.25,
  farmerLine: ['That gate won\'t save you!', 'No pardon for you, bird!', 'I\'m right behind ya!'],
  gambits: [
    { kind: 'bold', name: 'STRAIGHT DOWN THE LANE', text: 'x2 score · farmer faster · more knives' },
    { kind: 'sneaky', name: 'THROUGH THE ORCHARD', text: '1/3 of hazards cleared · farmer slower' },
  ],
  goals: [
    { text: 'Reach the gate with 2+ feathers', stat: 'feathersAtGate', target: 2 },
    { text: 'Dodge 3 carving knives', stat: 'knife', target: 3 },
    { text: 'Build a x5 combo', stat: 'comboPeak', target: 5 },
  ],
  beats: [
    { weight: 2, build: (rng, x) => [{ kind: 'fence', x: x + 4 }, { kind: 'crow', x: x + 32, speed: 5 }], span: 16 },
    { weight: 2, build: (rng, x) => [{ kind: 'pie', x: x + 5 }, ...cornArc(x + 3, 5, 150)], span: 14 },
    { weight: 2, build: (rng, x) => [{ kind: 'woodpile', x: x + 3 }, { kind: 'mud', x: x + 12, w: 3 }], span: 18 },
    { weight: 1, build: (rng, x) => [{ kind: 'pumpkin', x: x + 28, speed: 4 }, { kind: 'pie', x: x + 8 }, ...cornLine(x + 12, 3)], span: 16 },
  ],
};
