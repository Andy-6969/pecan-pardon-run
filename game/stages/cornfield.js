// Stage 2, THE CORNFIELD: tall autumn stalks, crows that swoop at head height (duck), corn shocks
// to vanish into, and the first carving knife the farmer throws once he is close enough to aim.
import { cornArc, cornLine } from './farmyard.js';

export default {
  id: 'cornfield',
  name: 'THE CORNFIELD',
  tagline: 'Lose him in the stalks. Mind the crows.',
  length: 380,
  farmerSpeed: 1.03,
  throwRate: 0.45,
  farmerLine: ['I can hear you rustlin\'!', 'Come out, drumstick!', 'You\'re only making me hungrier!'],
  gambits: [
    { kind: 'bold', name: 'DOWN THE TRACTOR ROW', text: 'x2 score · farmer faster · more knives' },
    { kind: 'sneaky', name: 'DEEP IN THE STALKS', text: '1/3 of hazards cleared · farmer slower' },
  ],
  goals: [
    { text: 'Hide in a corn shock', stat: 'hideCornShock', target: 1 },
    { text: 'Duck 3 crows', stat: 'crow', target: 3 },
    { text: 'Lose no feather', stat: 'hits', target: 0, mode: 'zero' },
  ],
  beats: [
    { weight: 3, build: (rng, x) => [{ kind: 'crow', x: x + 24, speed: rng.range(4, 5.5) }, ...cornLine(x + 2, 5, 22)], span: 15 },
    { weight: 2, build: (rng, x) => [{ kind: 'cornShock', x: x + 3 }, ...cornArc(x + 9, 5, 120)], span: 17 },
    { weight: 2, build: (rng, x) => [{ kind: 'pumpkin', x: x + 24, speed: rng.range(3, 4) }, { kind: 'fence', x: x + 6 }], span: 16 },
    { weight: 1, build: (rng, x) => [{ kind: 'mud', x: x + 2, w: 3 }, { kind: 'crow', x: x + 30, speed: 5 }], span: 16 },
    { weight: 1, build: (rng, x) => [{ kind: 'fence', x: x + 3 }, { kind: 'fence', x: x + 8.5 }, ...cornArc(x + 3, 6, 160)], span: 16 },
  ],
};
