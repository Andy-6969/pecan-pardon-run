// The in-run HUD: score, best and combo; the five-stage route bar with Pecan's and the farmer's
// markers and the metres left to the Pardon Gate; feathers (lives), corn, dash and sprint meters;
// the farmer's distance; the stage's three goals; the stage title card; and the controls strip.
import { VIEW, TURKEY, FARMER } from '../core/config.js';
import { goalProgress } from '../sim/scoring.js';
import { FARMER_LABELS } from '../sim/farmer-ai.js';
import { drawFeather, drawCorn } from '../art/draw-hazards.js';
import { INK, panel, outlined, text, roundRect, fillStroke, ellipse } from '../art/paint.js';

const SHORT = ['FARMYARD', 'CORNFIELD', 'BARN', 'KITCHEN', 'PARDON RD'];

function meter(ctx, x, y, w, h, u, color, label) {
  roundRect(ctx, x, y, w, h, h / 2);
  fillStroke(ctx, 'rgba(0,0,0,0.45)', 2, '#e8b366');
  if (u > 0.01) {
    roundRect(ctx, x + 2, y + 2, (w - 4) * Math.min(1, u), h - 4, (h - 4) / 2);
    fillStroke(ctx, color, 0);
  }
  if (label) text(ctx, label, x + w / 2, y + h / 2 + 1, 13, '#fff', { align: 'center', weight: 900, baseline: 'middle' });
}

export function drawHud(ctx, state, view) {
  const tk = state.turkey;
  const t = view.time;

  // score
  panel(ctx, 12, 10, 252, 92);
  text(ctx, 'SCORE', 28, 34, 15, '#e8b366', { weight: 900 });
  outlined(ctx, state.score.toLocaleString('en-US'), 28, 76, 40, '#fff4dc', { align: 'left', line: 6 });
  text(ctx, `BEST ${Math.max(view.best, state.score).toLocaleString('en-US')}`, 28, 94, 14, '#e8c896', { weight: 800 });
  if (state.combo > 1) {
    roundRect(ctx, 186, 24, 66, 40, 10);
    fillStroke(ctx, state.combo >= 5 ? '#d8352a' : '#e08a1e', 2.5);
    outlined(ctx, `x${state.combo}`, 219, 54, 26, '#fff4dc', { line: 4 });
    text(ctx, 'COMBO', 219, 80, 13, '#ffd9a8', { align: 'center', weight: 900 });
  }

  // route bar
  const bx = 280;
  const bw = 720;
  panel(ctx, bx, 10, bw, 92);
  const stage = state.stage;
  text(ctx, `STAGE ${stage.index + 1}/5 · ${stage.def.name}`, bx + 18, 36, 19, '#fff4dc', { weight: 900 });
  const left = Math.max(0, state.course.total - tk.x);
  text(ctx, `${Math.round(left)} m TO THE PARDON GATE`, bx + bw - 18, 36, 17, '#ffd166', { align: 'right', weight: 900 });
  const rx = bx + 18;
  const rw = bw - 36;
  const total = state.course.total;
  state.course.stages.forEach((s, i) => {
    const x0 = rx + (s.start / total) * rw;
    const x1 = rx + (s.end / total) * rw;
    const done = tk.x >= s.end;
    const here = i === stage.index;
    roundRect(ctx, x0 + 1, 48, x1 - x0 - 2, 16, 6);
    fillStroke(ctx, done ? '#6fae4a' : here ? '#e08a1e' : '#5a3a24', 2, INK);
    if (here) {
      roundRect(ctx, x0 + 3, 50, Math.max(0, ((tk.x - s.start) / (s.end - s.start)) * (x1 - x0 - 6)), 12, 5);
      fillStroke(ctx, '#ffd166', 0);
    }
    text(ctx, SHORT[i], (x0 + x1) / 2, 84, 14, here ? '#ffd166' : done ? '#b8e89a' : '#c9a98a', { align: 'center', weight: 900 });
  });
  const mark = (x, color, label) => {
    const px = rx + Math.max(0, Math.min(1, x / total)) * rw;
    ellipse(ctx, px, 56, 9, 9);
    fillStroke(ctx, color, 2.5);
    text(ctx, label, px, 57, 11, '#fff', { align: 'center', weight: 900, baseline: 'middle' });
  };
  mark(state.farmer.x, '#c8261e', 'F');
  mark(tk.x, '#7a4322', 'P');

  // feathers, corn, dash, sprint
  const px = 1016;
  panel(ctx, px, 10, 252, 92);
  text(ctx, 'FEATHERS', px + 16, 32, 14, '#e8b366', { weight: 900 });
  for (let i = 0; i < tk.maxFeathers; i += 1) {
    ctx.save();
    if (i >= tk.feathers) ctx.globalAlpha = 0.25;
    drawFeather(ctx, px + 30 + i * 30, 62, 0, 1.15, view.plume[1]);
    ctx.restore();
  }
  drawCorn(ctx, px + 160, 40, 0, 0.9);
  text(ctx, `× ${state.cornBank}`, px + 176, 46, 20, '#fff4dc', { weight: 900 });
  const dashU = tk.dashCd <= 0 ? 1 : 1 - tk.dashCd / TURKEY.dashCooldown;
  meter(ctx, px + 140, 62, 100, 16, dashU, dashU >= 1 ? '#6fd0ff' : '#3a7aa0', dashU >= 1 ? 'DASH READY' : 'DASH');
  meter(ctx, px + 16, 82, 224, 12, tk.stamina / TURKEY.staminaMax, '#9be36b', '');
  text(ctx, 'SPRINT', px + 128, 92, 10, '#fff', { align: 'center', weight: 900, baseline: 'middle' });

  // farmer distance
  const gap = Math.max(0, tk.x - state.farmer.x);
  const danger = gap < FARMER.lungeGap + 2;
  panel(ctx, 1016, 108, 252, 44, { fill: danger ? 'rgba(150,25,15,0.92)' : 'rgba(52,28,16,0.86)' });
  text(ctx, `FARMER BRAMBLE · ${FARMER_LABELS[state.farmer.state]}`, 1030, 126, 13, '#ffd9a8', { weight: 900 });
  text(ctx, `${gap.toFixed(1)} m behind you`, 1030, 145, 16, '#fff4dc', { weight: 900 });
  meter(ctx, 1180, 132, 76, 12, 1 - Math.min(1, gap / FARMER.maxGap), danger ? '#ff5a3c' : '#e8b366', '');

  // goals for this stage
  const def = stage.def;
  const st = state.stageStats[stage.index];
  const done = def.goals.filter((g) => goalProgress(g, st).live).length;
  panel(ctx, 12, 668, 330, 98, { fill: 'rgba(40,22,12,0.88)' });
  text(ctx, `STAGE GOALS ${done}/3`, 26, 690, 15, '#ffd166', { weight: 900 });
  def.goals.forEach((g, i) => {
    const p = goalProgress(g, st);
    const y = 712 + i * 22;
    roundRect(ctx, 26, y - 13, 16, 16, 4);
    fillStroke(ctx, p.live ? '#6fae4a' : 'rgba(0,0,0,0.3)', 2, '#e8b366');
    if (p.live) text(ctx, '✓', 34, y, 14, '#fff', { align: 'center', weight: 900 });
    const count = g.mode === 'zero' ? (p.value === 0 ? 'OK' : 'FAILED') : `${p.value}/${p.target}`;
    text(ctx, `${g.text}`, 50, y, 15, p.live ? '#b8e89a' : '#f3e2bd', { weight: 800 });
    text(ctx, count, 330, y, 15, p.live ? '#b8e89a' : '#e8b366', { align: 'right', weight: 900 });
  });

  // the route chosen at this stage's gambit
  if (state.route?.kind) {
    const bold = state.route.kind === 'bold';
    panel(ctx, 280, 108, 420, 36, { fill: bold ? 'rgba(120,34,14,0.92)' : 'rgba(30,70,36,0.92)', stroke: bold ? '#ffb45a' : '#9be36b', r: 10 });
    text(ctx, `ROUTE: ${state.route.name}`, 296, 132, 16, '#fff4dc', { weight: 900 });
    text(ctx, state.route.tag, 686, 132, 17, bold ? '#ffcf5a' : '#b8f28a', { align: 'right', weight: 900 });
  }

  // decoy
  const ready = Math.floor(state.cornBank / 5);
  panel(ctx, 1000, 716, 268, 50, { fill: 'rgba(40,22,12,0.88)' });
  text(ctx, 'CLICK · CORN DECOY', 1016, 737, 15, '#ffd166', { weight: 900 });
  text(ctx, `${ready} ready · the farmer stops for it`, 1016, 756, 13, '#f3e2bd', { weight: 800 });

  roundRect(ctx, 356, 772, 568, 24, 8);
  fillStroke(ctx, 'rgba(30,16,8,0.82)', 0);
  text(ctx, 'SPACE/W jump·flap   S duck·hide   D sprint   A brake   SHIFT dash   P pause', 640, 785, 14, '#f3e2bd', { align: 'center', weight: 800, baseline: 'middle' });

  // stage title card
  if (state.banner) {
    const b = state.banner;
    const a = Math.min(1, b.t * 3, (3.2 - b.t) * 2);
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    panel(ctx, VIEW.w / 2 - 330, 176, 660, 104, { fill: 'rgba(52,28,16,0.9)', stroke: '#ffd166', line: 3.5 });
    outlined(ctx, b.title, VIEW.w / 2, 226, 36, '#ffd166', { line: 7 });
    text(ctx, b.sub, VIEW.w / 2, 262, 20, '#fff4dc', { align: 'center', weight: 800 });
    ctx.restore();
  }
  if (view.paused) {
    ctx.fillStyle = 'rgba(20,10,5,0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    outlined(ctx, 'PAUSED', VIEW.w / 2, 380, 72, '#ffd166');
    text(ctx, 'P to run on · T for the title', VIEW.w / 2, 430, 22, '#fff4dc', { align: 'center' });
  }
  void t;
}
