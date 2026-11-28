// Stage 3, THE BARN: lantern-lit and cramped. Low beams to duck under, a pitchfork left on the
// floor to hop, barrels the farmer kicks loose, and hay to hide in while he searches the stalls.
import { cornArc, cornLine } from './farmyard.js';

export default {
  id: 'barn',
  name: 'THE BARN',
  tagline: 'Duck the beams. He knows every stall.',
  length: 380,
  farmerSpeed: 1.06,
  throwRate: 0.6,
  farmerLine: ['Nowhere left to run, bird!', 'I\'ll check every stall!', 'That hay\'s movin\'...'],
  gambits: [
    { kind: 'bold', name: 'ACROSS THE HAY LOFT', text: 'x2 score · farmer faster · more knives' },
    { kind: 'sneaky', name: 'UNDER THE STALLS', text: '1/3 of hazards cleared · farmer slower' },
  ],
  goals: [
    { text: 'Duck 4 low beams', stat: 'beam', target: 4 },
    { text: 'Make 3 close shaves', stat: 'closeShave', target: 3 },
    { text: 'Dodge a farmer lunge', stat: 'lungeDodge', target: 1 },
  ],
  beats: [
    { weight: 3, build: (rng, x) => [{ kind: 'beam', x: x + 5 }, ...cornLine(x + 4, 3, 12)], span: 13 },
    { weight: 2, build: (rng, x) => [{ kind: 'barrel', x: x + 26, speed: rng.range(3, 4.2) }, ...cornArc(x + 2, 4, 110)], span: 15 },
    { weight: 2, build: (rng, x) => [{ kind: 'pitchfork', x: x + 4 }, { kind: 'beam', x: x + 11 }], span: 17 },
    { weight: 2, build: (rng, x) => [{ kind: 'hay', x: x + 3 }, { kind: 'pitchfork', x: x + 13 }, ...cornLine(x + 15, 3)], span: 20 },
    { weight: 1, build: (rng, x) => [{ kind: 'beam', x: x + 3 }, { kind: 'beam', x: x + 8 }, { kind: 'barrel', x: x + 34, speed: 3.5 }], span: 18 },
  ],
};
