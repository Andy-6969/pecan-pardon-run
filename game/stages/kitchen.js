// Stage 4, THE KITCHEN at 425°F: ovens whose doors glow, then blast flame along the floor; a knife
// rack that drops carving knives; gravy spills that send the turkey skidding; rolling pins; and a
// long-clothed table to hide under. The farmer throws the carving knife most often here.
import { cornArc, cornLine } from './farmyard.js';

export default {
  id: 'kitchen',
  name: 'THE KITCHEN',
  tagline: 'The oven is preheated to 425°F. Do not be dinner.',
  length: 420,
  farmerSpeed: 1.1,
  throwRate: 1,
  farmerLine: ['Oven\'s hot, bird!', 'Hold still for the knife!', 'Gravy\'s waiting on you!'],
  gambits: [
    { kind: 'bold', name: 'OVEN ROW', text: 'x2 score · farmer faster · more knives' },
    { kind: 'sneaky', name: 'PANTRY CRAWL', text: '1/3 of hazards cleared · farmer slower' },
  ],
  goals: [
    { text: 'Pass 4 ovens unburnt', stat: 'oven', target: 4 },
    { text: 'Dodge 5 carving knives', stat: 'knife', target: 5 },
    { text: 'Hide under the table', stat: 'hideTable', target: 1 },
  ],
  beats: [
    { weight: 3, build: (rng, x) => [{ kind: 'oven', x: x + 6, phase: rng.range(0, 3) }, ...cornArc(x + 6, 4, 150)], span: 17 },
    { weight: 2, build: (rng, x) => [{ kind: 'knifeRack', x: x + 8 }, ...cornLine(x + 3, 3, 20)], span: 14 },
    { weight: 2, build: (rng, x) => [{ kind: 'gravy', x: x + 3, w: rng.range(3, 4) }, { kind: 'pin', x: x + 30, speed: rng.range(3, 4) }], span: 15 },
    { weight: 2, build: (rng, x) => [{ kind: 'table', x: x + 3 }, { kind: 'oven', x: x + 14, phase: rng.range(0, 3) }], span: 23 },
    { weight: 1, build: (rng, x) => [{ kind: 'oven', x: x + 4, phase: 0 }, { kind: 'oven', x: x + 13, phase: 1.6 }], span: 22 },
  ],
};
