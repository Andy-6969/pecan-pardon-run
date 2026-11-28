// The end of a run: CAUGHT (the farmer holds Pecan up, dinner at six) or PARDONED (Pecan through
// the Governor's gate under confetti), with the run ledger, a medal per stage from its goals, the
// last five runs, what was newly unlocked, and RUN AGAIN / TITLE buttons.
import { VIEW, GROUND_Y } from '../core/config.js';
import { STAGES } from '../sim/course.js';
import { stageMedal, goalProgress } from '../sim/scoring.js';
import { drawTurkey } from '../art/draw-turkey.js';
import { drawFarmer } from '../art/draw-farmer.js';
import { drawGate } from '../art/draw-hazards.js';
import { drawScene, drawFloor } from '../art/backdrops.js';
import { drawMedal } from './title-screen.js';
import { panel, outlined, text, DISPLAY } from '../art/paint.js';

const CAUSES = {
  grabbed: 'Farmer Bramble caught up and grabbed you.',
  plucked: 'Out of feathers: too slow to get away.',
  gate: 'You reached the Governor\'s Pardon Gate!',
};

export function drawEnd(ctx, state, end, t, plume) {
  const r = state.result;
  const escaped = r.kind === 'escaped';
  const a = Math.min(1, state.endT * 1.5);
  ctx.save();
  ctx.globalAlpha = a;
  // its own composed scene: where the run ended, behind the ledger
  drawScene(ctx, escaped ? 'road' : state.stage.def.id, 400, t);
  drawFloor(ctx, escaped ? 'road' : state.stage.def.id, 400, GROUND_Y);
  ctx.fillStyle = escaped ? 'rgba(20,40,20,0.35)' : 'rgba(60,10,4,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // the scene: left half
  if (escaped) {
    drawGate(ctx, 320, GROUND_Y, '', true, t);
    drawFarmer(ctx, 120, GROUND_Y, { state: 'stumble', t: 0, armT: 0 }, t);
    outlined(ctx, 'Dagnabbit!', 150, GROUND_Y - 96, 22, '#ffd9a8', { line: 5 });
    drawTurkey(ctx, 330, GROUND_Y - 30 - Math.abs(Math.sin(t * 4)) * 40, { phase: 0, onGround: false, vy: 200, flap: true, mood: 'happy', airY: 30 }, plume, t, 1.6);
  } else {
    drawFarmer(ctx, 230, GROUND_Y, { state: 'grab', t: 0, armT: 0 }, t, { noKnife: true });
    ctx.save();
    ctx.translate(318, GROUND_Y - 152);
    ctx.rotate(Math.PI * 0.85 + Math.sin(t * 6) * 0.08);
    drawTurkey(ctx, 0, 0, { phase: 0, onGround: true, vy: 0, noShadow: true, mood: 'scared' }, plume, t, 1.05);
    ctx.restore();
    // a roasting pan waits, steaming
    text(ctx, 'Dinner is at six.', 260, GROUND_Y + 50, 24, '#ffd9a8', { align: 'center', weight: 900 });
  }

  // headline
  outlined(ctx, escaped ? 'PARDONED!' : 'CAUGHT!', 318, 118, 78, escaped ? '#9be36b' : '#ff5a3c', { family: DISPLAY, line: 12 });
  outlined(ctx, escaped ? 'Pecan escaped Thanksgiving dinner!' : `Caught in ${r.stage} at ${r.distance} m`, 318, 162, 24, '#fff4dc', { line: 5 });
  outlined(ctx, CAUSES[r.cause] ?? '', 318, 192, 18, '#ffd9a8', { line: 4 });

  // ledger
  const lx = 640;
  panel(ctx, lx, 40, 610, 560, { fill: 'rgba(52,28,16,0.94)', stroke: '#ffd166', line: 3 });
  outlined(ctx, 'RUN LEDGER', lx + 305, 84, 32, '#ffd166', { line: 6 });
  const knives = state.stageStats.reduce((s, x) => s + x.knife, 0);
  const hides = state.stageStats.reduce((s, x) => s + x.hidden, 0);
  const corn = state.stageStats.reduce((s, x) => s + x.corn, 0);
  const lunges = state.stageStats.reduce((s, x) => s + x.lungeDodge, 0);
  const rows = [
    ['SCORE', r.kind === 'escaped' ? state.score : state.score, true],
    ['DISTANCE', `${r.distance} / ${Math.round(state.course.total)} m`],
    ['STAGE REACHED', `${r.stageIndex + 1}/5 ${r.stage}`],
    ['CORN PECKED', corn],
    ['CLOSE SHAVES', state.closeShaves],
    ['KNIVES DODGED', knives],
    ['LUNGES DODGED', lunges],
    ['TIMES HIDDEN', hides],
    ['TIME', `${Math.floor(r.time / 60)}:${String(Math.floor(r.time % 60)).padStart(2, '0')}`],
  ];
  rows.forEach(([k, v, big], i) => {
    const y = 126 + i * 30;
    text(ctx, k, lx + 30, y, 17, '#e8c896', { weight: 900 });
    text(ctx, typeof v === 'number' ? v.toLocaleString('en-US') : v, lx + 340, y, big ? 22 : 18, big ? '#ffd166' : '#fff4dc', { align: 'right', weight: 900 });
  });
  // best and news
  text(ctx, `BEST ${end.best.toLocaleString('en-US')}`, lx + 30, 410, 18, '#9be36b', { weight: 900 });
  end.news.slice(0, 2).forEach((n, i) => text(ctx, n, lx + 30, 436 + i * 22, 15, '#ffd166', { weight: 900 }));

  // stage medals
  text(ctx, 'STAGE MEDALS', lx + 380, 126, 16, '#ffd166', { weight: 900 });
  STAGES.forEach((def, i) => {
    const st = state.stageStats[i];
    const m = stageMedal(def, st);
    const y = 158 + i * 46;
    drawMedal(ctx, lx + 394, y - 6, m, 13);
    text(ctx, def.name.replace('THE ', ''), lx + 416, y - 8, 14, st.reached ? '#fff4dc' : '#8a7a6a', { weight: 900 });
    const done = def.goals.filter((g) => goalProgress(g, st).done).length;
    const medalName = ['NO MEDAL', 'BRONZE', 'SILVER', 'GOLD'][m];
    const route = st.route === 'bold' ? ' · BOLD x2' : st.route === 'sneaky' ? ' · SNEAKY' : '';
    text(ctx, st.cleared ? `${medalName} · ${done}/3${route}` : st.reached ? 'not cleared' : 'not reached', lx + 416, y + 10, 13, st.cleared ? '#b8e89a' : '#c9a98a', { weight: 700 });
  });

  // last runs
  text(ctx, 'LAST RUNS', lx + 30, 492, 16, '#ffd166', { weight: 900 });
  end.runs.slice(0, 3).forEach((run, i) => {
    const y = 516 + i * 22;
    text(ctx, run.kind === 'escaped' ? 'PARDONED' : 'CAUGHT', lx + 30, y, 14, run.kind === 'escaped' ? '#9be36b' : '#ff8a6a', { weight: 900 });
    text(ctx, `${run.stage} · ${run.distance} m · ${run.score.toLocaleString('en-US')}`, lx + 130, y, 14, '#f3e2bd', { weight: 700 });
  });

  // buttons
  panel(ctx, lx + 360, 486, 220, 56, { fill: '#c8401e', stroke: '#ffd166', line: 3.5, r: 16 });
  outlined(ctx, 'RUN AGAIN', lx + 470, 524, 28, '#fff4dc', { line: 6 });
  panel(ctx, lx + 360, 550, 220, 36, { fill: 'rgba(52,28,16,0.9)', r: 12 });
  text(ctx, 'R run again · T title', lx + 470, 574, 15, '#fff4dc', { align: 'center', weight: 900 });
  ctx.restore();
  return [
    { x: lx + 360, y: 486, w: 220, h: 56, action: 'again' },
    { x: lx + 360, y: 550, w: 220, h: 36, action: 'title' },
  ];
}
