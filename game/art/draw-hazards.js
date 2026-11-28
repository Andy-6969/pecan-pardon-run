// The course's things, drawn in code: split-rail fences, mud and gravy, hay bales, corn shocks, the
// tablecloth table and the woodpile (the four hiding spots), pumpkins, barrels and rolling pins,
// crows, low barn beams, the pitchfork, cooling pies, the 425°F ovens and their flame, the knife
// rack, corn cobs, the spare feather, stage gates and the Governor's Pardon Gate.
import { PX_PER_M } from '../core/config.js';
import { ovenPhase } from '../sim/hazards.js';
import { INK, ellipse, fillStroke, roundRect, outlined, text, font } from './paint.js';
import { drawCarvingKnife } from './draw-farmer.js';

const M = PX_PER_M;

function fence(ctx, x, g) {
  for (const px of [x + 2, x + 18]) {
    roundRect(ctx, px - 5, g - 80, 10, 80, 3);
    fillStroke(ctx, '#9a6a3c', 3);
  }
  for (const ry of [g - 66, g - 40]) {
    ctx.save();
    ctx.translate(x - 14, ry);
    ctx.rotate(-0.04);
    roundRect(ctx, 0, 0, 50, 10, 4);
    fillStroke(ctx, '#c08850', 3);
    ctx.restore();
  }
}

function puddle(ctx, x, g, w, color, sheen) {
  ellipse(ctx, x + w / 2, g + 6, w / 2 + 6, 10);
  fillStroke(ctx, color, 3);
  ellipse(ctx, x + w * 0.35, g + 3, w * 0.18, 3);
  ctx.fillStyle = sheen;
  ctx.fill();
}

function hay(ctx, x, g, w) {
  roundRect(ctx, x, g - 78, w, 78, 12);
  fillStroke(ctx, '#e3b54d', 3);
  ctx.strokeStyle = 'rgba(140,90,20,0.6)';
  ctx.lineWidth = 2;
  for (let i = 8; i < w - 4; i += 9) {
    ctx.beginPath();
    ctx.moveTo(x + i, g - 72);
    ctx.lineTo(x + i + 4, g - 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#9b5a22';
  ctx.fillRect(x + w * 0.25, g - 78, 6, 78);
  ctx.fillRect(x + w * 0.7, g - 78, 6, 78);
  // loose straws on top
  ctx.strokeStyle = '#f3cf6c';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10 + i * (w / 6), g - 78);
    ctx.lineTo(x + 4 + i * (w / 6), g - 90 - (i % 3) * 4);
    ctx.stroke();
  }
}

function cornShock(ctx, x, g, w) {
  const cx = x + w / 2;
  ctx.beginPath();
  ctx.moveTo(x - 6, g);
  ctx.lineTo(cx - 6, g - 120);
  ctx.lineTo(cx + 6, g - 124);
  ctx.lineTo(x + w + 6, g);
  ctx.closePath();
  fillStroke(ctx, '#d9a84e', 3);
  ctx.strokeStyle = 'rgba(120,70,20,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx, g - 112);
    ctx.lineTo(x - 2 + (i * (w + 4)) / 8, g);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a4a1c';
  ctx.fillRect(cx - 22, g - 76, 44, 7);
  // a pumpkin at its foot
  ellipse(ctx, x + w - 4, g - 13, 15, 13);
  fillStroke(ctx, '#e8772a', 3);
}

function table(ctx, x, g, w) {
  roundRect(ctx, x - 6, g - 92, w + 12, 12, 4);
  fillStroke(ctx, '#8a5530', 3);
  // red check tablecloth to the floor
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 10, g - 84);
  ctx.lineTo(x + w + 10, g - 84);
  ctx.lineTo(x + w + 14, g - 4);
  ctx.quadraticCurveTo(x + w / 2, g + 4, x - 14, g - 4);
  ctx.closePath();
  ctx.fillStyle = '#fbefe0';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = 'rgba(200,40,40,0.55)';
  for (let i = x - 20; i < x + w + 20; i += 18) ctx.fillRect(i, g - 90, 9, 100);
  for (let j = g - 84; j < g + 4; j += 18) ctx.fillRect(x - 20, j, w + 40, 9);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x - 10, g - 84);
  ctx.lineTo(x + w + 10, g - 84);
  ctx.lineTo(x + w + 14, g - 4);
  ctx.quadraticCurveTo(x + w / 2, g + 4, x - 14, g - 4);
  ctx.closePath();
  fillStroke(ctx, null, 3);
  // a pie and a candle on top
  ellipse(ctx, x + w * 0.3, g - 98, 26, 8);
  fillStroke(ctx, '#d98a3a', 3);
  roundRect(ctx, x + w * 0.7, g - 128, 8, 34, 2);
  fillStroke(ctx, '#f6efe0', 2.5);
  ellipse(ctx, x + w * 0.7 + 4, g - 134, 4, 7);
  fillStroke(ctx, '#ffb43a', 1.5);
}

function woodpile(ctx, x, g, w) {
  const r = 15;
  for (let row = 0; row < 3; row += 1) {
    const n = Math.floor((w - row * r) / (r * 2));
    for (let i = 0; i < n; i += 1) {
      const cx = x + r + row * r + i * r * 2;
      const cy = g - r - row * r * 1.7;
      ellipse(ctx, cx, cy, r, r);
      fillStroke(ctx, '#a8673a', 3);
      ellipse(ctx, cx, cy, r * 0.55, r * 0.55);
      ctx.strokeStyle = 'rgba(70,35,15,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

function pumpkin(ctx, x, y, r, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ellipse(ctx, 0, 0, r * 1.05, r);
  fillStroke(ctx, '#ea7a24', 3);
  ctx.strokeStyle = 'rgba(140,50,10,0.6)';
  ctx.lineWidth = 2.5;
  for (const k of [-0.55, 0, 0.55]) {
    ellipse(ctx, 0, 0, r * Math.abs(k) + 3, r);
    ctx.stroke();
  }
  roundRect(ctx, -3, -r - 8, 7, 11, 2);
  fillStroke(ctx, '#5d7a2a', 2.5);
  ctx.restore();
}

function barrel(ctx, x, y, r, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ellipse(ctx, 0, 0, r, r);
  fillStroke(ctx, '#9b5d2e', 3);
  ctx.strokeStyle = '#4a4a52';
  ctx.lineWidth = 4;
  ellipse(ctx, 0, 0, r * 0.72, r * 0.72);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,30,10,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();
}

function crow(ctx, x, y, t) {
  const flap = Math.sin(t * 18);
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 0, 22, 12, 0.1);
  fillStroke(ctx, '#23212a', 3);
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.quadraticCurveTo(10, -30 * flap, 26, -22 * flap);
  ctx.lineTo(10, 2);
  ctx.closePath();
  fillStroke(ctx, '#34313d', 3);
  ellipse(ctx, -20, -6, 10, 9);
  fillStroke(ctx, '#23212a', 3);
  ctx.beginPath();
  ctx.moveTo(-28, -8);
  ctx.lineTo(-40, -4);
  ctx.lineTo(-28, -1);
  ctx.closePath();
  fillStroke(ctx, '#f2b632', 2);
  ellipse(ctx, -22, -9, 2.5, 2.5);
  fillStroke(ctx, '#ffdf6a', 0);
  ctx.beginPath();
  ctx.moveTo(18, 2);
  ctx.lineTo(34, 8);
  ctx.lineTo(18, 8);
  fillStroke(ctx, '#23212a', 2.5);
  ctx.restore();
}

function beam(ctx, x, g, w) {
  const top = g - 52;
  for (const px of [x + 6, x + w - 6]) {
    ctx.beginPath();
    ctx.moveTo(px, top - 40);
    ctx.lineTo(px, 0);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = '#c9a070';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  roundRect(ctx, x - 8, top - 52, w + 16, 52, 5);
  fillStroke(ctx, '#7b4a28', 3.5);
  ctx.strokeStyle = 'rgba(40,18,6,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 2, top - 40 + i * 14);
    ctx.lineTo(x + w + 4, top - 38 + i * 14);
    ctx.stroke();
  }
  // hazard paint so it reads at a glance
  ctx.fillStyle = '#f2c14a';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    const bx = x - 4 + i * ((w + 8) / 4);
    ctx.moveTo(bx, top - 2);
    ctx.lineTo(bx + 10, top - 2);
    ctx.lineTo(bx + 20, top - 14);
    ctx.lineTo(bx + 10, top - 14);
    ctx.fill();
  }
}

function pitchfork(ctx, x, g, w) {
  ctx.beginPath();
  ctx.moveTo(x, g - 8);
  ctx.lineTo(x + w * 0.62, g - 8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = '#b07a42';
  ctx.lineWidth = 5;
  ctx.stroke();
  const hx = x + w * 0.62;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(hx, g - 8);
    ctx.lineTo(hx + 8 + i * 6, g - 30 + i * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.stroke();
    ctx.strokeStyle = '#c8ccd2';
    ctx.lineWidth = 2.8;
    ctx.stroke();
  }
}

function pie(ctx, x, g, w, t) {
  roundRect(ctx, x - 4, g - 26, w + 8, 26, 3);
  fillStroke(ctx, '#a87444', 3);
  ellipse(ctx, x + w / 2, g - 32, w / 2 + 4, 9);
  fillStroke(ctx, '#e39a45', 3);
  ctx.strokeStyle = '#c7712d';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + i * 7, g - 38);
    ctx.lineTo(x + w / 2 + i * 7 + 3, g - 27);
    ctx.stroke();
  }
  steam(ctx, x + w / 2, g - 44, t);
}

export function steam(ctx, x, y, t) {
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    const ph = t * 3 + i;
    ctx.moveTo(x + i * 10, y);
    ctx.bezierCurveTo(x + i * 10 + Math.sin(ph) * 6, y - 10, x + i * 10 - Math.sin(ph) * 6, y - 20, x + i * 10, y - 30);
    ctx.stroke();
  }
}

/** The oven body against the wall and, while it blasts, the flame along the floor. */
function oven(ctx, e, x, g, t) {
  const p = ovenPhase(e);
  const w = 132;
  const ox = x - 26;
  // body
  roundRect(ctx, ox, g - 168, w, 168, 10);
  fillStroke(ctx, '#3b3a40', 3.5);
  roundRect(ctx, ox + 8, g - 160, w - 16, 26, 5);
  fillStroke(ctx, '#55545c', 2.5);
  for (let i = 0; i < 4; i += 1) {
    ellipse(ctx, ox + 24 + i * 28, g - 147, 7, 7);
    fillStroke(ctx, '#d8d2c4', 2);
  }
  // temperature dial
  ellipse(ctx, ox + w - 22, g - 112, 13, 13);
  fillStroke(ctx, '#f2ead8', 2.5);
  ctx.beginPath();
  ctx.moveTo(ox + w - 22, g - 112);
  const needle = p.name === 'closed' ? -2.4 + p.u * 1.2 : 0.2;
  ctx.lineTo(ox + w - 22 + Math.cos(needle) * 10, g - 112 + Math.sin(needle) * 10);
  ctx.strokeStyle = '#c8261e';
  ctx.lineWidth = 3;
  ctx.stroke();
  // door window glow
  const hot = p.name === 'glow' ? 0.55 + 0.45 * Math.sin(t * 22) : p.name === 'blast' ? 1 : 0.25;
  const open = p.name === 'blast';
  roundRect(ctx, ox + 12, g - 122, w - 50, open ? 18 : 92, 8);
  const grad = ctx.createLinearGradient(0, g - 122, 0, g - 30);
  grad.addColorStop(0, `rgba(255,${180 + 60 * hot},80,${0.4 + hot * 0.6})`);
  grad.addColorStop(1, `rgba(220,${60 + 50 * hot},20,${0.5 + hot * 0.5})`);
  fillStroke(ctx, grad, 3);
  if (!open) {
    // a turkey-shaped roasting pan is waiting inside (comic timing)
    ellipse(ctx, ox + 12 + (w - 50) / 2, g - 52, 28, 10);
    fillStroke(ctx, 'rgba(60,30,20,0.55)', 0);
  }
  if (hot > 0.5) {
    // heat glow on the wall and floor around the oven
    const glow = ctx.createRadialGradient(x + 40, g - 40, 10, x + 40, g - 40, 260);
    glow.addColorStop(0, `rgba(255,140,40,${0.35 * hot})`);
    glow.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 220, g - 300, 520, 360);
  }
  if (open) {
    // the door hangs open, flame pours out along the floor
    roundRect(ctx, ox + 6, g - 30, w - 30, 16, 4);
    fillStroke(ctx, '#2e2d33', 3);
    const reach = Math.min(1, p.u * 4) * e.w * M;
    flame(ctx, x - 0.4 * M, g, reach, 96, t);
  }
  // label
  const glow = p.name !== 'closed';
  roundRect(ctx, ox + 8, g - 198, w - 16, 26, 7);
  fillStroke(ctx, glow ? '#c8261e' : '#5b2a18', 2.5);
  text(ctx, glow ? (open ? 'BLAST!' : 'HEATING!') : '425°F', ox + w / 2, g - 179, 17, '#fff4dc', { align: 'center', weight: 900 });
}

function flame(ctx, x, g, reach, h, t) {
  if (reach < 4) return;
  const tongues = Math.max(3, Math.floor(reach / 22));
  for (let layer = 0; layer < 3; layer += 1) {
    const color = ['#d8351e', '#f58a1f', '#ffd447'][layer];
    const k = 1 - layer * 0.28;
    ctx.beginPath();
    ctx.moveTo(x, g);
    for (let i = 0; i <= tongues; i += 1) {
      const fx = x + (reach * i) / tongues;
      const fy = g - h * k * (0.55 + 0.45 * Math.abs(Math.sin(t * 16 + i * 1.7 + layer)));
      ctx.lineTo(fx - reach / tongues / 2, fy);
      ctx.lineTo(fx, g - h * k * 0.35);
    }
    ctx.lineTo(x + reach, g);
    ctx.closePath();
    fillStroke(ctx, color, layer === 0 ? 3 : 0);
  }
}

function knifeRack(ctx, e, x, g, t) {
  const top = g - 300;
  roundRect(ctx, x - 40, top, 80, 16, 4);
  fillStroke(ctx, '#5a3420', 3);
  const left = e.drop ? 3 : 4;
  for (let i = 0; i < left; i += 1) drawCarvingKnife(ctx, x - 30 + i * 20, top + 22, Math.PI / 2, 40);
  text(ctx, 'KNIVES', x, top - 6, 14, '#5a3420', { align: 'center', weight: 900 });
  if (e.drop) {
    const d = e.drop;
    if (!d.landed) {
      // a red target where it will land
      const pulse = 0.5 + 0.5 * Math.sin(t * 30);
      ellipse(ctx, x, g + 4, 22, 6);
      ctx.fillStyle = `rgba(220,40,30,${0.35 + pulse * 0.4})`;
      ctx.fill();
      drawCarvingKnife(ctx, x, g - d.y - 52, Math.PI / 2, 52);
    } else {
      drawCarvingKnife(ctx, x, g - 44, Math.PI / 2, 52);
    }
  }
}

export function drawCorn(ctx, x, y, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4 + x * 0.05) * 3);
  ctx.scale(scale, scale);
  ctx.rotate(0.35);
  ellipse(ctx, 0, 0, 7, 14);
  fillStroke(ctx, '#ffd23f', 2.5);
  ctx.fillStyle = 'rgba(200,140,20,0.6)';
  for (let i = -8; i <= 8; i += 5) ctx.fillRect(-4, i, 8, 1.6);
  ctx.beginPath();
  ctx.moveTo(-6, 6);
  ctx.quadraticCurveTo(-14, 16, -4, 22);
  ctx.quadraticCurveTo(0, 14, 0, 10);
  ctx.quadraticCurveTo(4, 16, 9, 20);
  ctx.quadraticCurveTo(12, 12, 6, 6);
  fillStroke(ctx, '#7ab648', 2.5);
  ctx.restore();
}

export function drawFeather(ctx, x, y, t, scale = 1, color = '#c2702e') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.5 + Math.sin(t * 3) * 0.15);
  ellipse(ctx, 0, 0, 7, 17);
  fillStroke(ctx, color, 2.5);
  ellipse(ctx, 0, -9, 6, 7);
  fillStroke(ctx, '#f2d6a2', 0);
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 22);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** A stage's welcome sign at its start; the last one is the Governor's Pardon Gate. */
export function drawGate(ctx, x, g, label, final, t) {
  if (final) {
    for (const px of [x - 90, x + 90]) {
      roundRect(ctx, px - 12, g - 250, 24, 250, 4);
      fillStroke(ctx, '#f6efe0', 3);
    }
    roundRect(ctx, x - 130, g - 300, 260, 64, 10);
    fillStroke(ctx, '#2f6b3a', 3.5);
    outlined(ctx, "GOVERNOR'S", x, g - 276, 20, '#ffe28a', { line: 4 });
    outlined(ctx, 'PARDON GATE', x, g - 250, 24, '#fff4dc', { line: 5 });
    for (let i = 0; i < 5; i += 1) {
      const a = t * 2 + i;
      ctx.save();
      ctx.translate(x - 100 + i * 50, g - 316 + Math.sin(a) * 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(16, 0);
      ctx.lineTo(8, 22);
      ctx.closePath();
      fillStroke(ctx, ['#d8352a', '#f2b632', '#2f6b3a'][i % 3], 2);
      ctx.restore();
    }
    return;
  }
  roundRect(ctx, x - 6, g - 170, 12, 170, 3);
  fillStroke(ctx, '#8a5a30', 3);
  roundRect(ctx, x - 80, g - 200, 170, 44, 8);
  fillStroke(ctx, '#f3e2bd', 3);
  ctx.font = font(18, 900);
  text(ctx, `${label} →`, x + 5, g - 172, 18, '#5a2a14', { align: 'center', weight: 900 });
}

/** Draws one course entity at screen x (its left edge) on the floor line g. */
export function drawEntity(ctx, e, sx, g, t) {
  const w = (e.w || 0.6) * M;
  switch (e.kind) {
    case 'fence': return fence(ctx, sx, g);
    case 'mud': return puddle(ctx, sx, g, w, '#6b4426', 'rgba(255,230,190,0.35)');
    case 'gravy': return puddle(ctx, sx, g, w, '#8a4f22', 'rgba(255,240,210,0.65)');
    case 'hay': return hay(ctx, sx, g, w);
    case 'cornShock': return cornShock(ctx, sx, g, w);
    case 'table': return table(ctx, sx, g, w);
    case 'woodpile': return woodpile(ctx, sx, g, w);
    case 'pumpkin': return pumpkin(ctx, sx + w / 2, g - 26, 26, -e.t * 4);
    case 'barrel': return barrel(ctx, sx + w / 2, g - 34, 34, -e.t * 4);
    case 'pin': {
      ctx.save();
      roundRect(ctx, sx - 10, g - 26, w + 20, 12, 6);
      fillStroke(ctx, '#c79a62', 2.5);
      roundRect(ctx, sx + 2, g - 32, w - 4, 26, 12);
      fillStroke(ctx, '#e8c48e', 3);
      ctx.restore();
      return;
    }
    case 'crow': return crow(ctx, sx + w / 2, g - 78, t + e.x);
    case 'beam': return beam(ctx, sx, g, w);
    case 'pitchfork': return pitchfork(ctx, sx, g, w);
    case 'pie': return pie(ctx, sx, g, w, t);
    case 'oven': return oven(ctx, e, sx, g, t);
    case 'knifeRack': return knifeRack(ctx, e, sx, g, t);
    case 'corn': return drawCorn(ctx, sx, g - e.y, t);
    case 'feather': return drawFeather(ctx, sx, g - e.y, t, 1.4, '#e0582a');
    default:
  }
}

/** A carving knife the farmer threw, spinning through the air. */
export function drawThrownKnife(ctx, k, sx, g) {
  const y = g - (k.y0 + k.y1) / 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx - 70, y);
  ctx.lineTo(sx - 24, y);
  ctx.stroke();
  ctx.restore();
  drawCarvingKnife(ctx, sx, y, k.spin, 46);
}
