// Stage 1, THE FARMYARD: out of the pen at dawn. Split-rail fences to hop, mud wallows that slow
// the turkey, pumpkins rolling down from the cart, and hay bales to hide in. The farmer only runs
// here; he has not started throwing the carving knife yet.

export default {
  id: 'farmyard',
  name: 'THE FARMYARD',
  tagline: 'Out of the pen before the farmer finishes his coffee',
  length: 380,
  farmerSpeed: 1.0,
  throwRate: 0,
  farmerLine: ['Get back in that pen!', 'Here, turkey turkey...', 'Dinner\'s at six, bird!'],
  gambits: [
    { kind: 'bold', name: 'THROUGH THE PIGPEN', text: 'x2 score · farmer faster · more knives' },
    { kind: 'sneaky', name: 'BEHIND THE HAY WAGON', text: '1/3 of hazards cleared · farmer slower' },
  ],
  goals: [
    { text: 'Hop 6 fences', stat: 'fence', target: 6 },
    { text: 'Peck 15 corn', stat: 'corn', target: 15 },
    { text: 'Stay out of the mud', stat: 'mud', target: 0, mode: 'zero' },
  ],
  beats: [
    { weight: 3, build: (rng, x) => [{ kind: 'fence', x: x + 4 }, ...cornArc(x + 1, 5, 150)], span: 15 },
    { weight: 2, build: (rng, x) => [{ kind: 'mud', x: x + 3, w: rng.range(3, 4.5) }, ...cornLine(x + 9, 4)], span: 15 },
    { weight: 2, build: (rng, x) => [{ kind: 'hay', x: x + 3 }, { kind: 'fence', x: x + 12 }, ...cornLine(x + 14, 3)], span: 19 },
    { weight: 2, build: (rng, x) => [{ kind: 'pumpkin', x: x + 26, speed: rng.range(2.5, 3.6) }, ...cornLine(x + 3, 4)], span: 15 },
    { weight: 1, build: (rng, x) => [{ kind: 'fence', x: x + 3 }, { kind: 'mud', x: x + 9, w: 3 }, { kind: 'fence', x: x + 15 }], span: 21 },
  ],
};

export function cornLine(x, n, height = 26) {
  const out = [];
  for (let i = 0; i < n; i += 1) out.push({ kind: 'corn', x: x + i * 1.4, y: height });
  return out;
}

export function cornArc(x, n, peak) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const u = n === 1 ? 0.5 : i / (n - 1);
    out.push({ kind: 'corn', x: x + i * 1.5, y: 30 + Math.sin(u * Math.PI) * peak });
  }
  return out;
}
