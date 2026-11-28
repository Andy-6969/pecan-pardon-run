// Small effects that make hits and dodges read: loose feathers when Pecan is hit, dust puffs on
// landing, mud splashes, oven sparks, corn sparkles, confetti at the Pardon Gate and autumn leaves
// drifting across the farmyard. World positions in pixels, so they scroll with the scene.
import { ellipse, fillStroke } from './paint.js';
import { drawFeather } from './draw-hazards.js';

export function makeParticles() {
  return { list: [] };
}

function add(p, n, make) {
  for (let i = 0; i < n; i += 1) p.list.push(make(i));
}

/** Turns sim events into bursts at the turkey's world position (wx, wy in px). */
export function burst(p, type, wx, wy, plume) {
  const r = Math.random;
  if (type === 'hit') {
    add(p, 9, () => ({ kind: 'feather', x: wx, y: wy - 50, vx: (r() - 0.6) * 260, vy: -r() * 320 - 80, life: 1.4, t: 0, spin: r() * 6, color: plume[1] }));
  } else if (type === 'land' || type === 'jump' || type === 'dash') {
    add(p, 6, () => ({ kind: 'dust', x: wx - 10, y: wy, vx: (r() - 0.7) * 120, vy: -r() * 60, life: 0.5, t: 0, size: 6 + r() * 6 }));
  } else if (type === 'splash') {
    add(p, 10, () => ({ kind: 'mud', x: wx, y: wy, vx: (r() - 0.5) * 220, vy: -r() * 300 - 60, life: 0.7, t: 0, size: 4 + r() * 4 }));
  } else if (type === 'corn') {
    add(p, 6, () => ({ kind: 'spark', x: wx + 10, y: wy - 60, vx: (r() - 0.5) * 160, vy: -r() * 160, life: 0.5, t: 0, size: 3 + r() * 2, color: '#ffe066' }));
  } else if (type === 'ovenBlast') {
    add(p, 12, () => ({ kind: 'spark', x: wx, y: wy - 40, vx: r() * 260, vy: -r() * 260, life: 0.8, t: 0, size: 3 + r() * 3, color: '#ffb02e' }));
  } else if (type === 'escaped') {
    add(p, 80, () => ({ kind: 'confetti', x: wx + (r() - 0.5) * 600, y: wy - 400 - r() * 200, vx: (r() - 0.5) * 80, vy: r() * 120, life: 3, t: 0, spin: r() * 6, color: ['#d8352a', '#f2b632', '#2f8a4a', '#fff4dc'][Math.floor(r() * 4)] }));
  }
}

export function stepParticles(p, dt) {
  for (const q of p.list) {
    q.t += dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vy += (q.kind === 'feather' || q.kind === 'confetti' ? 220 : 700) * dt;
    if (q.kind === 'feather' || q.kind === 'confetti') q.vx *= 0.98;
  }
  p.list = p.list.filter((q) => q.t < q.life);
}

export function drawParticles(ctx, p, camX, t) {
  for (const q of p.list) {
    const a = 1 - q.t / q.life;
    const x = q.x - camX;
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    if (q.kind === 'feather') drawFeather(ctx, x, q.y, t + q.spin, 0.8, q.color);
    else if (q.kind === 'dust') {
      ellipse(ctx, x, q.y, q.size * (1 + q.t * 2), q.size * 0.7);
      ctx.fillStyle = 'rgba(230,210,170,0.8)';
      ctx.fill();
    } else if (q.kind === 'mud') {
      ellipse(ctx, x, q.y, q.size, q.size);
      fillStroke(ctx, '#6b4426', 0);
    } else if (q.kind === 'spark') {
      ellipse(ctx, x, q.y, q.size, q.size);
      ctx.fillStyle = q.color;
      ctx.fill();
    } else if (q.kind === 'confetti') {
      ctx.translate(x, q.y);
      ctx.rotate(q.t * 6 + q.spin);
      ctx.fillStyle = q.color;
      ctx.fillRect(-5, -3, 10, 6);
    }
    ctx.restore();
  }
}

/** Autumn leaves drifting over outdoor stages (screen space, endless). */
export function drawLeaves(ctx, t, count, colors) {
  for (let i = 0; i < count; i += 1) {
    const speed = 40 + (i % 5) * 14;
    const x = (((i * 197 + t * speed * 2) % 1400) + 1400) % 1400 - 60;
    const y = ((i * 131 + t * speed) % 700) + 40;
    ctx.save();
    ctx.translate(1280 - x, y + Math.sin(t * 2 + i) * 14);
    ctx.rotate(t * 2 + i);
    ellipse(ctx, 0, 0, 7, 4);
    fillStroke(ctx, colors[i % colors.length], 1.5);
    ctx.restore();
  }
}
