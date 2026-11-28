// Farmer Bramble, drawn in code: straw hat, grey beard, plaid shirt, denim overalls, muddy boots
// and the carving knife. One pose per chase state: running, the crouched wind-up and the full dive,
// flat on his face with stars, the throw, the search (hand over his eyes), crouched for a corn
// decoy, walking off when he gives up, and holding Pecan up when he wins.
import { INK, ellipse, fillStroke, roundRect } from './paint.js';

const SKIN = '#f1c29a';
const DENIM = '#3f5f94';
const PLAID = '#b8382c';
const HAT = '#e8c46a';
const BOOT = '#3b2416';
const BEARD = '#9a8670';

function plaidFill(ctx, x, y, w, h) {
  ctx.save();
  ctx.clip();
  ctx.fillStyle = PLAID;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(40,10,10,0.35)';
  for (let i = x; i < x + w; i += 10) ctx.fillRect(i, y, 3, h);
  for (let j = y; j < y + h; j += 10) ctx.fillRect(x, j, w, 3);
  ctx.restore();
}

function limb(ctx, x0, y0, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 5;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function knife(ctx, x, y, angle, len = 46) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  roundRect(ctx, -12, -4, 16, 8, 3);
  fillStroke(ctx, '#6b3b1c', 2.5);
  ctx.beginPath();
  ctx.moveTo(4, -5);
  ctx.lineTo(len, -1);
  ctx.lineTo(len - 6, 3);
  ctx.lineTo(4, 5);
  ctx.closePath();
  fillStroke(ctx, '#e3eaee', 2.5);
  ctx.beginPath();
  ctx.moveTo(8, -2);
  ctx.lineTo(len - 8, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function drawCarvingKnife(ctx, x, y, angle, len) {
  knife(ctx, x, y, angle, len);
}

function head(ctx, x, y, mood, t, facing = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // ear
  ellipse(ctx, -12, 0, 5, 7);
  fillStroke(ctx, SKIN, 2.5);
  // face
  ellipse(ctx, 0, 0, 17, 19);
  fillStroke(ctx, SKIN, 3);
  // beard
  ctx.beginPath();
  ctx.moveTo(-15, 2);
  ctx.quadraticCurveTo(-14, 26, 2, 30);
  ctx.quadraticCurveTo(18, 26, 17, 4);
  ctx.quadraticCurveTo(6, 12, -15, 2);
  fillStroke(ctx, BEARD, 3);
  // mouth: shouting while he chases
  if (mood !== 'calm') {
    ellipse(ctx, 6, 12, 5, mood === 'shout' ? 5 : 3);
    fillStroke(ctx, '#5a1a14', 2);
  }
  // nose
  ellipse(ctx, 14, 1, 7, 6);
  fillStroke(ctx, '#e89b78', 2.5);
  // eye and angry brow
  ellipse(ctx, 6, -6, 3, 3.4);
  fillStroke(ctx, INK, 0);
  ctx.beginPath();
  if (mood === 'search') {
    ctx.moveTo(0, -14);
    ctx.lineTo(12, -15);
  } else {
    ctx.moveTo(0, -15);
    ctx.lineTo(12, -10);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  // straw hat
  ellipse(ctx, 0, -15, 30, 7, -0.05);
  fillStroke(ctx, HAT, 3);
  ctx.beginPath();
  ctx.moveTo(-15, -16);
  ctx.quadraticCurveTo(-14, -36, 0, -36);
  ctx.quadraticCurveTo(14, -36, 15, -16);
  ctx.closePath();
  fillStroke(ctx, HAT, 3);
  ctx.fillStyle = '#7a3e1d';
  ctx.fillRect(-14, -22, 28, 6);
  ctx.strokeStyle = 'rgba(120,80,20,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = -24; i <= 24; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, -18);
    ctx.lineTo(i + 3, -12);
    ctx.stroke();
  }
  ctx.restore();
}

function torso(ctx, x, y, lean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  // shirt
  roundRect(ctx, -20, -58, 40, 60, 14);
  plaidFill(ctx, -20, -58, 40, 60);
  roundRect(ctx, -20, -58, 40, 60, 14);
  fillStroke(ctx, null, 3);
  // overall bib and straps
  roundRect(ctx, -14, -34, 28, 36, 6);
  fillStroke(ctx, DENIM, 3);
  ctx.strokeStyle = DENIM;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-11, -34);
  ctx.lineTo(-14, -56);
  ctx.moveTo(11, -34);
  ctx.lineTo(14, -56);
  ctx.stroke();
  ellipse(ctx, -9, -30, 2.5, 2.5);
  fillStroke(ctx, '#f2d06b', 1.5);
  ellipse(ctx, 9, -30, 2.5, 2.5);
  fillStroke(ctx, '#f2d06b', 1.5);
  ctx.restore();
}

/** Draws Farmer Bramble with feet at (x, y). */
export function drawFarmer(ctx, x, y, f, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  const state = f.state;
  const run = f.armT * 11;
  const s = Math.sin(run);
  // shadow
  ctx.save();
  ctx.globalAlpha = 0.25;
  ellipse(ctx, 0, 0, state === 'stumble' ? 70 : 36, 8);
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.restore();

  if (state === 'stumble') {
    // flat on his face, hat rolled off, stars circling
    ctx.save();
    ctx.translate(0, -16);
    limb(ctx, -60, -2, -40, -4, -22, -6, DENIM, 13);
    limb(ctx, -58, 6, -40, 4, -22, 2, DENIM, 13);
    roundRect(ctx, -26, -18, 54, 30, 12);
    plaidFill(ctx, -26, -18, 54, 30);
    roundRect(ctx, -26, -18, 54, 30, 12);
    fillStroke(ctx, null, 3);
    limb(ctx, 20, -10, 44, -6, 66, 4, PLAID, 10);
    ctx.save();
    ctx.translate(44, -2);
    ctx.rotate(Math.PI / 2);
    head(ctx, 0, 0, 'calm', t);
    ctx.restore();
    ctx.restore();
    ctx.save();
    ctx.translate(96, -10);
    ctx.rotate(0.5);
    ellipse(ctx, 0, 0, 26, 6);
    fillStroke(ctx, HAT, 3);
    ctx.restore();
    for (let i = 0; i < 3; i += 1) {
      const a = t * 6 + (i * Math.PI * 2) / 3;
      drawStar(ctx, 40 + Math.cos(a) * 26, -54 + Math.sin(a) * 8, 7);
    }
    ctx.restore();
    return;
  }

  const lunge = state === 'lunge' || state === 'grab';
  const windup = state === 'windup';
  const lean = lunge ? 0.95 : windup ? 0.35 : state === 'search' ? 0.45 : state === 'decoy' ? 0.6 : 0.16;
  const facing = state === 'giveup' ? -1 : 1;
  ctx.scale(facing, 1);
  const legSwing = state === 'search' || state === 'decoy' || state === 'grab' ? 0 : lunge ? 0.9 : s;
  const hipY = lunge ? -50 : -62;
  // legs
  const legA = legSwing * 22;
  limb(ctx, -4, hipY, -6 + legA * 0.6, hipY + 32, -8 + legA, -8, DENIM, 14);
  limb(ctx, 6, hipY, 6 - legA * 0.6, hipY + 32, 4 - legA, lunge ? -26 : -8, DENIM, 14);
  roundRect(ctx, -18 + legA, -14, 26, 13, 5);
  fillStroke(ctx, BOOT, 2.5);
  roundRect(ctx, -6 - legA, lunge ? -32 : -14, 26, 13, 5);
  fillStroke(ctx, BOOT, 2.5);

  // torso and arms
  const shoulder = { x: Math.sin(lean) * 54, y: hipY - Math.cos(lean) * 54 };
  // back arm
  if (lunge || windup) limb(ctx, shoulder.x - 4, shoulder.y + 6, shoulder.x + 26, shoulder.y + 14, shoulder.x + 50, shoulder.y + 18, PLAID, 11);
  else limb(ctx, shoulder.x - 4, shoulder.y + 6, shoulder.x - 16 - s * 10, shoulder.y + 30, shoulder.x - 10 - s * 20, shoulder.y + 50, PLAID, 11);
  torso(ctx, 0, hipY + 4, lean);
  // head
  const hx = Math.sin(lean) * 70;
  const hy = hipY - Math.cos(lean) * 72;
  const mood = state === 'search' ? 'search' : state === 'decoy' ? 'calm' : 'shout';
  head(ctx, hx + 4, hy, mood, t);
  // front arm with the knife
  if (state === 'throw') {
    const wind = Math.min(1, f.t / 0.62);
    const ax = shoulder.x - 20 - wind * 10;
    const ay = shoulder.y - 30 - wind * 16;
    limb(ctx, shoulder.x + 4, shoulder.y + 6, shoulder.x - 8, shoulder.y - 12, ax, ay, PLAID, 11);
    knife(ctx, ax, ay, -2.2 + wind * 0.4, 50);
  } else if (lunge || windup) {
    limb(ctx, shoulder.x + 4, shoulder.y + 6, shoulder.x + 32, shoulder.y + 4, shoulder.x + 58, shoulder.y + 6, PLAID, 11);
    ellipse(ctx, shoulder.x + 62, shoulder.y + 6, 7, 6);
    fillStroke(ctx, SKIN, 2.5);
    if (!opts.noKnife && state !== 'grab') knife(ctx, shoulder.x + 10, shoulder.y + 30, 0.4, 40);
  } else if (state === 'search') {
    limb(ctx, shoulder.x + 4, shoulder.y + 6, shoulder.x + 22, shoulder.y - 4, hx + 12, hy - 10, PLAID, 11);
    ellipse(ctx, hx + 14, hy - 12, 8, 5);
    fillStroke(ctx, SKIN, 2.5);
  } else if (state === 'decoy') {
    limb(ctx, shoulder.x + 4, shoulder.y + 6, shoulder.x + 18, shoulder.y + 28, shoulder.x + 26, shoulder.y + 52, PLAID, 11);
  } else {
    const ax = shoulder.x + 16 + s * 18;
    const ay = shoulder.y + 44;
    limb(ctx, shoulder.x + 4, shoulder.y + 6, shoulder.x + 12 + s * 10, shoulder.y + 28, ax, ay, PLAID, 11);
    ellipse(ctx, ax, ay, 6.5, 6);
    fillStroke(ctx, SKIN, 2.5);
    if (!opts.noKnife) knife(ctx, ax, ay, -0.9 + s * 0.3, 46);
  }
  ctx.restore();
}

export function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  fillStroke(ctx, '#ffd84a', 2);
}
