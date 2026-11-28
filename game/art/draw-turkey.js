// Pecan the turkey, drawn in code: a banded tail fan in the chosen plume, a round bronze body with
// a scalloped wing, a blue-grey head with red snood and wattle, and orange legs. Poses for running,
// jumping and flapping, ducking and sliding, dashing, being hit, hiding (eyes in the hay) and
// cheering at the Pardon Gate.
import { INK, ellipse, fillStroke } from './paint.js';

const HEAD = '#a9c3d6';
const RED = '#d8352a';
const LEG = '#f0a032';
const BEAK = '#f6c04a';

function fan(ctx, fx, fy, from, to, n, len, plume, flare = 1) {
  const [dark, main, tip] = plume;
  for (let i = 0; i < n; i += 1) {
    const a = from + ((to - from) * i) / (n - 1);
    const L = len * (0.86 + 0.14 * Math.sin((i / (n - 1)) * Math.PI)) * flare;
    const at = (k) => [fx + Math.cos(a) * L * k, fy + Math.sin(a) * L * k];
    let [x, y] = at(0.5);
    ellipse(ctx, x, y, L * 0.5, 9.5, a);
    fillStroke(ctx, tip, 2.5);
    [x, y] = at(0.43);
    ellipse(ctx, x, y, L * 0.42, 8.2, a);
    fillStroke(ctx, dark, 0);
    [x, y] = at(0.37);
    ellipse(ctx, x, y, L * 0.36, 7.8, a);
    fillStroke(ctx, main, 0);
    // a thin quill line
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    const [qx, qy] = at(0.7);
    ctx.lineTo(qx, qy);
    ctx.strokeStyle = 'rgba(43,26,16,0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

function leg(ctx, hx, hy, phase, lift, tucked) {
  ctx.strokeStyle = LEG;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  let fx;
  let fy;
  if (tucked) {
    fx = hx - 6;
    fy = hy + 14;
  } else {
    fx = hx + Math.sin(phase) * 13;
    fy = hy + 24 - Math.max(0, Math.cos(phase)) * lift;
  }
  const kx = (hx + fx) / 2 + 5;
  const ky = (hy + fy) / 2;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(kx, ky);
  ctx.lineTo(fx, fy);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7.5;
  ctx.stroke();
  ctx.strokeStyle = LEG;
  ctx.lineWidth = 4.5;
  ctx.stroke();
  // three toes
  ctx.lineWidth = 3;
  for (const d of [-0.5, 0, 0.6]) {
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(d) * 9, fy + Math.sin(d) * 3 + 1);
    ctx.strokeStyle = LEG;
    ctx.stroke();
  }
}

function head(ctx, x, y, mood, t) {
  // neck
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 30);
  ctx.quadraticCurveTo(x - 10, y + 8, x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#c9a9a0';
  ctx.lineWidth = 10;
  ctx.stroke();
  // head
  ellipse(ctx, x + 2, y - 2, 12, 11);
  fillStroke(ctx, HEAD, 3);
  // wattle under the chin
  ellipse(ctx, x + 4, y + 11 + Math.sin(t * 14) * 1.5, 5, 8);
  fillStroke(ctx, RED, 2.5);
  // beak
  ctx.beginPath();
  ctx.moveTo(x + 11, y - 5);
  ctx.lineTo(x + 22, y - 0.5);
  ctx.lineTo(x + 11, y + 3);
  ctx.closePath();
  fillStroke(ctx, BEAK, 2.5);
  // snood over the beak
  ctx.beginPath();
  ctx.moveTo(x + 9, y - 9);
  ctx.quadraticCurveTo(x + 20, y - 8 + Math.sin(t * 10) * 2, x + 17, y + 10);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = RED;
  ctx.lineWidth = 5;
  ctx.stroke();
  // eye and brow: worried while running, wide when scared, happy when pardoned
  ellipse(ctx, x + 5, y - 4, mood === 'scared' ? 5.5 : 4.5, mood === 'scared' ? 6 : 5);
  fillStroke(ctx, '#fff', 2);
  ellipse(ctx, x + 6.5, y - 3.5, 2.2, 2.6);
  fillStroke(ctx, INK, 0);
  ctx.beginPath();
  if (mood === 'happy') {
    ctx.arc(x + 5, y - 4, 5, Math.PI * 1.1, Math.PI * 1.9);
  } else {
    ctx.moveTo(x - 1, y - 13 + (mood === 'scared' ? -2 : 1));
    ctx.lineTo(x + 10, y - 10 - (mood === 'scared' ? 3 : 0));
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
}

/**
 * Draws Pecan with feet at (x, y). `pose` holds what the sim knows: speed, onGround, vy, ducking,
 * slide, dash, flap, hurt flash and mood.
 */
export function drawTurkey(ctx, x, y, pose, plume, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const air = !pose.onGround;
  const low = pose.ducking || pose.slide;
  const bob = air ? 0 : Math.abs(Math.sin(pose.phase)) * 3;
  if (pose.dash) ctx.rotate(0.12);
  if (pose.flash && Math.floor(t * 16) % 2 === 0) ctx.globalAlpha = 0.45;

  // shadow
  if (!pose.noShadow) {
    ctx.save();
    ctx.globalAlpha *= 0.25;
    ellipse(ctx, 0, (pose.airY || 0) * 1, 34 - Math.min(18, (pose.airY || 0) * 0.05), 7);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.restore();
  }

  if (low) {
    // flattened run: fan folded back, head stretched forward
    fan(ctx, -22, -26, Math.PI * 1.02, Math.PI * 1.22, 7, 48, plume);
    leg(ctx, -6, -16, pose.phase, 6, false);
    ellipse(ctx, 0, -24, 36, 19);
    fillStroke(ctx, '#7a4322', 3);
    ellipse(ctx, -6, -24, 22, 11, -0.08);
    fillStroke(ctx, plume[1], 2.5);
    head(ctx, 40, -30, 'scared', t);
    leg(ctx, 6, -16, pose.phase + Math.PI, 6, false);
  } else {
    const spread = air ? 1.08 : 1;
    const fy = -54 - bob;
    fan(ctx, -16, fy, Math.PI * 0.98, Math.PI * 1.62, 9, 60, plume, spread);
    // back leg
    leg(ctx, -5, -26 - bob, pose.phase, 10, air);
    // body
    ellipse(ctx, 0, -46 - bob, 31, 26, 0.05);
    fillStroke(ctx, '#7a4322', 3);
    // breast feathers: scallops
    ctx.save();
    ellipse(ctx, 0, -46 - bob, 29, 24, 0.05);
    ctx.clip();
    ctx.strokeStyle = 'rgba(40,18,8,0.45)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        ctx.beginPath();
        ctx.arc(4 + c * 9 - (r % 2) * 4, -60 + r * 9 - bob, 5, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
    ctx.restore();
    // wing: folded, or raised mid-flap
    if (air && (pose.flap || pose.vy > 0)) {
      ctx.save();
      ctx.translate(-6, -54 - bob);
      ctx.rotate(-0.9 - Math.sin(t * 30) * 0.35);
      ellipse(ctx, 0, -18, 13, 26);
      fillStroke(ctx, plume[1], 3);
      ellipse(ctx, 0, -34, 9, 12);
      fillStroke(ctx, plume[2], 2);
      ctx.restore();
    } else {
      ellipse(ctx, -6, -46 - bob, 21, 14, -0.18);
      fillStroke(ctx, plume[1], 3);
      ctx.beginPath();
      for (let i = 0; i < 3; i += 1) ctx.arc(-18 + i * 9, -38 - bob, 5, 0, Math.PI);
      ctx.strokeStyle = plume[0];
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    head(ctx, 26, -82 - bob, pose.mood ?? (pose.danger ? 'scared' : 'run'), t);
    if (pose.danger && !pose.mood) {
      // nervous sweat drops flying off his head
      for (let i = 0; i < 2; i += 1) {
        const k = (t * 2.5 + i * 0.5) % 1;
        ctx.save();
        ctx.globalAlpha *= 1 - k;
        ctx.beginPath();
        const sx = 14 - i * 12 - k * 16;
        const sy = -104 - bob - k * 10 + k * k * 30;
        ctx.moveTo(sx, sy - 7);
        ctx.quadraticCurveTo(sx + 5, sy, sx, sy + 3);
        ctx.quadraticCurveTo(sx - 5, sy, sx, sy - 7);
        fillStroke(ctx, '#bfe6ff', 2);
        ctx.restore();
      }
    }
    // front leg
    leg(ctx, 6, -26 - bob, pose.phase + Math.PI, 10, air);
  }
  if (pose.dash) {
    ctx.strokeStyle = 'rgba(255,240,200,0.85)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-60 - i * 6, -30 - i * 14);
      ctx.lineTo(-110 - i * 14, -30 - i * 14);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** The tips of Pecan's tail fan giving him away above a hiding spot (drawn behind it). */
export function drawTailPeek(ctx, x, y, plume, t, nerve) {
  const quiver = nerve < 1.5 ? Math.sin(t * 40) * 0.05 : Math.sin(t * 3) * 0.02;
  fan(ctx, x, y, Math.PI * 1.22 + quiver, Math.PI * 1.62 + quiver, 6, 58, plume);
}

/** Only Pecan's eyes and beak tip peeking out of a hiding spot. */
export function drawPeek(ctx, x, y, t, nerve) {
  const shake = nerve < 1.5 ? Math.sin(t * 50) * 2 : 0;
  ctx.save();
  ctx.translate(x + shake, y);
  for (const dx of [-7, 7]) {
    ellipse(ctx, dx, 0, 6, 7);
    fillStroke(ctx, '#fff', 2.5);
    ellipse(ctx, dx + 1.5, 1, 2.6, 3.2);
    fillStroke(ctx, INK, 0);
  }
  ctx.beginPath();
  ctx.moveTo(-3, 9);
  ctx.lineTo(3, 9);
  ctx.lineTo(0, 15);
  ctx.closePath();
  fillStroke(ctx, BEAK, 2);
  ctx.restore();
}
