// Draws one frame of the chase: the stage scenes under the camera, gates, hazards and pickups,
// the thrown knives with their warnings, the farmer with his state label and speech bubble, Pecan
// (or his eyes in a hiding spot), the hide prompt, the floating score popups and the danger
// vignette when the farmer is close.
import { GROUND_Y, PX_PER_M, VIEW, TURKEY, FARMER } from '../core/config.js';
import { drawStageSpans } from '../art/backdrops.js';
import { drawEntity, drawGate, drawThrownKnife, drawCorn } from '../art/draw-hazards.js';
import { drawTurkey, drawPeek, drawTailPeek } from '../art/draw-turkey.js';
import { drawFarmer } from '../art/draw-farmer.js';
import { drawParticles, drawLeaves } from '../art/particles.js';
import { FARMER_LABELS } from '../sim/farmer-ai.js';
import { hideLabel } from '../sim/hiding.js';
import { INK, outlined, panel, roundRect, fillStroke, text, font } from '../art/paint.js';

const G = GROUND_Y;
const M = PX_PER_M;
/** The world is drawn a little larger than the HUD, pivoting on the floor line. */
export const ZOOM = 1.28;
const VW = VIEW.w / ZOOM;

export function cameraX(state) {
  return state.turkey.x * M - TURKEY.screenX / ZOOM;
}

function stageSpans(state, camX) {
  const spans = [];
  for (const s of state.course.stages) {
    const x0 = s.index === 0 ? 0 : Math.max(0, s.start * M - camX);
    const x1 = Math.min(VW, s.end * M - camX + (s.index === 4 ? 2000 : 0));
    if (x1 > x0) spans.push({ id: s.def.id, x0, x1 });
  }
  if (spans.length === 0) spans.push({ id: state.stage.def.id, x0: 0, x1: VW });
  return spans;
}

function bubble(ctx, x, y, str, color = '#fffaf0') {
  ctx.font = font(18, 800);
  const w = ctx.measureText(str).width + 28;
  panel(ctx, x - w / 2, y - 40, w, 36, { fill: color, stroke: INK, r: 14, line: 3, shadow: 4 });
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 5);
  ctx.lineTo(x + 2, y + 10);
  ctx.lineTo(x + 10, y - 5);
  fillStroke(ctx, color, 0);
  text(ctx, str, x, y - 16, 18, INK, { align: 'center', weight: 800, baseline: 'middle' });
}

function stateTag(ctx, x, y, label, color) {
  ctx.font = font(17, 900);
  const w = ctx.measureText(label).width + 22;
  roundRect(ctx, x - w / 2, y - 14, w, 28, 8);
  fillStroke(ctx, color, 2.5);
  text(ctx, label, x, y + 1, 17, '#fff', { align: 'center', weight: 900, baseline: 'middle' });
}

export function drawWorld(ctx, state, view) {
  const t = view.time;
  const camX = cameraX(state) + (view.shake ? (Math.random() - 0.5) * view.shake : 0);
  const spans = stageSpans(state, camX);
  ctx.save();
  ctx.translate(0, G);
  ctx.scale(ZOOM, ZOOM);
  ctx.translate(0, -G);
  drawStageSpans(ctx, spans, camX, t, G);
  const sid = state.stage.def.id;
  if (sid === 'farmyard' || sid === 'cornfield') drawLeaves(ctx, t, 14, ['#d9642a', '#e8a33a', '#b8402a']);

  // stage signs and the Pardon Gate
  for (const s of state.course.stages) {
    const sx = s.start * M - camX;
    if (s.index > 0 && sx > -200 && sx < VW + 200) drawGate(ctx, sx, G, s.def.name, false, t);
  }
  const gx = state.course.total * M - camX;
  if (gx > -300 && gx < VW + 300) drawGate(ctx, gx, G, '', true, t);

  // course things, back to front: zones, hides, hazards, pickups
  const order = { zone: 0, hide: 1, oven: 2, rack: 2, block: 3, pickup: 4 };
  const near = [...state.course.near].sort((a, b) => (order[a.role] ?? 3) - (order[b.role] ?? 3));
  for (const e of near) {
    if (!e.alive) continue;
    const sx = e.x * M - camX;
    if (sx < -260 || sx > VW + 200) continue;
    if (e.role === 'hide' && state.turkey.hidden && state.turkey.hideSpot === e) continue;
    drawEntity(ctx, e, sx, G, t);
  }

  // the hiding spot Pecan is in, with his eyes peeking out
  const tk = state.turkey;
  const tx = tk.x * M - camX;
  if (tk.hidden && tk.hideSpot) {
    const hs = tk.hideSpot;
    const hx = hs.x * M - camX;
    const wob = Math.sin(t * 30) * (tk.nerve < 1.5 ? 2 : 0.5);
    ctx.save();
    ctx.translate(wob, 0);
    if (hs.kind !== 'table') drawTailPeek(ctx, tx - 10, G - 58, view.plume, t, tk.nerve);
    drawEntity(ctx, hs, hx, G, t);
    ctx.restore();
    drawPeek(ctx, tx, G - (hs.kind === 'table' ? 26 : 52), t, tk.nerve);
  }

  // corn decoy in flight
  if (state.decoy) drawCorn(ctx, state.decoy.x * M - camX, G - state.decoy.y - 10, t, 1.3);

  // the farmer
  const f = state.farmer;
  const fx = f.x * M - camX;
  if (fx > -160) {
    drawFarmer(ctx, fx, G, f, t);
    const label = FARMER_LABELS[f.state] ?? 'CHASING';
    const hot = ['windup', 'lunge', 'throw', 'sawHide', 'grab'].includes(f.state);
    const cool = ['stumble', 'giveup', 'decoy'].includes(f.state);
    stateTag(ctx, fx, G - 236, label, hot ? '#c8261e' : cool ? '#2f7a4a' : f.state === 'search' ? '#b8761e' : '#6a3a1e');
    if (f.state === 'windup' || f.state === 'sawHide') outlined(ctx, '!', fx + 10, G - 262, 46, '#ff4a3a');
    if (f.state === 'search') {
      outlined(ctx, '?', fx + 30, G - 262, 40, '#ffd84a');
      // how long he will keep looking
      const u = Math.min(1, f.t / FARMER.searchTime);
      roundRect(ctx, fx - 50, G - 290, 100, 10, 5);
      fillStroke(ctx, '#3a2214', 2);
      roundRect(ctx, fx - 50, G - 290, 100 * u, 10, 5);
      fillStroke(ctx, '#ffd84a', 0);
    }
    if (f.say && f.sayT > 0) bubble(ctx, fx + 40 + (f.state === 'search' ? 70 : 0), G - 270 - (f.state === 'search' ? 40 : 0), f.say);
  } else {
    // he is off screen behind: an arrow with his distance
    const gap = tk.x - f.x;
    panel(ctx, 14, G - 190, 150, 54, { fill: 'rgba(120,30,20,0.9)' });
    text(ctx, '◄ FARMER', 30, G - 168, 18, '#fff4dc', { weight: 900 });
    text(ctx, `${gap.toFixed(1)} m behind`, 30, G - 146, 16, '#ffd9a8', { weight: 700 });
  }

  // thrown knives and the warning while he aims
  for (const k of state.knives) if (k.alive) drawThrownKnife(ctx, k, k.x * M - camX, G);
  if (f.state === 'throw') {
    const high = f.aim === 'high';
    const y = G - (high ? 67 : 19);
    ctx.save();
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -t * 120;
    ctx.strokeStyle = 'rgba(230,40,30,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fx + 30, y);
    ctx.lineTo(tx + 60, y);
    ctx.stroke();
    ctx.restore();
    stateTag(ctx, tx + 10, G - 132 - tk.y, high ? 'KNIFE HIGH ▼ DUCK' : 'KNIFE LOW ▲ JUMP', '#c8261e');
  }

  // Pecan
  if (!tk.hidden && !(state.result && state.result.kind === 'caught' && f.state === 'grab')) {
    const gap = tk.x - f.x;
    drawTurkey(ctx, tx, G - tk.y, {
      phase: tk.runPhase, onGround: tk.onGround, vy: tk.vy, ducking: tk.ducking, slide: tk.slideT > 0,
      dash: tk.dashT > 0, flap: tk.flapT > 0, flash: tk.invulnT > 0, danger: gap < FARMER.lungeGap + 2, airY: tk.y,
      mood: state.result?.kind === 'escaped' ? 'happy' : undefined,
    }, view.plume, t);
  }
  if (state.result && state.result.kind === 'caught' && f.state === 'grab') {
    // the farmer holds Pecan up by the legs
    ctx.save();
    ctx.translate(fx + 70, G - 150);
    ctx.rotate(Math.PI * 0.85);
    drawTurkey(ctx, 0, 0, { phase: 0, onGround: true, vy: 0, noShadow: true, mood: 'scared' }, view.plume, t, 0.9);
    ctx.restore();
  }

  if (f.cornered && f.state !== 'throw' && !state.result) stateTag(ctx, tx + 10, G - 132 - tk.y, 'CORNERED! DASH (SHIFT)', '#c8261e');

  // hide prompt over the spot he stands at
  if (state.hidePrompt && !tk.hidden) {
    const hs = state.hidePrompt;
    stateTag(ctx, (hs.x + hs.w / 2) * M - camX, G - 150, hideLabel(hs), '#2f7a4a');
  }
  if (tk.hidden) {
    const u = Math.max(0, tk.nerve / TURKEY.nerveMax);
    const px = tx - 60;
    panel(ctx, px - 8, G - 196, 136, 44, { fill: 'rgba(30,50,30,0.88)', stroke: '#9be36b' });
    text(ctx, 'HIDDEN · NERVE', px + 60, G - 178, 14, '#d8f5c0', { align: 'center', weight: 900 });
    roundRect(ctx, px, G - 170, 120, 10, 5);
    fillStroke(ctx, '#203020', 0);
    roundRect(ctx, px, G - 170, 120 * u, 10, 5);
    fillStroke(ctx, u < 0.35 ? '#ff6b5a' : '#9be36b', 0);
  }

  drawParticles(ctx, view.particles, camX, t);

  // popups rise from Pecan
  for (const p of state.popups) {
    const a = Math.min(1, (1.3 - p.t) * 3);
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    outlined(ctx, p.text, (p.x * M - camX) + 30, G - p.y - p.t * 60, 26, p.color, { line: 6 });
    ctx.restore();
  }

  ctx.restore();

  // red vignette while the farmer is within lunging range
  const gap = tk.x - f.x;
  if (!state.result && gap < FARMER.lungeGap + 2.5 && !tk.hidden) {
    const k = Math.min(1, (FARMER.lungeGap + 2.5 - gap) / 3);
    const vg = ctx.createRadialGradient(VIEW.w / 2, VIEW.h / 2, 300, VIEW.w / 2, VIEW.h / 2, 760);
    vg.addColorStop(0, 'rgba(200,20,10,0)');
    vg.addColorStop(1, `rgba(200,20,10,${0.45 * k})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  if (f.state === 'windup' || f.state === 'lunge') {
    outlined(ctx, 'SPOTTED! JUMP OR DASH!', VIEW.w / 2, 300, 44, '#ff5a3c', { line: 9 });
  }
}
