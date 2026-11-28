// The Escape Gambit card shown at each stage gate: two routes side by side, the bold one (x2 score,
// faster farmer, more knives) and the sneaky one (a third of the hazards cleared, slower farmer).
// Press 1 or 2, or click a route. Returns its buttons for the mouse.
import { VIEW } from '../core/config.js';
import { ROUTE_EFFECTS } from '../sim/gambits.js';
import { INK, panel, outlined, text, ellipse, fillStroke } from '../art/paint.js';
import { drawCarvingKnife } from '../art/draw-farmer.js';
import { drawFeather } from '../art/draw-hazards.js';

const LINES = {
  bold: ['x2 SCORE all stage', 'Farmer runs 6% faster', 'He throws the knife more'],
  sneaky: ['1/3 of the hazards cleared', 'Farmer runs 5% slower', 'Fewer knives · x1 score'],
};

export function drawGambit(ctx, state, t, plume) {
  const g = state.gambit;
  const a = Math.min(1, g.t * 5);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(30,14,6,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  outlined(ctx, 'ESCAPE GAMBIT', VIEW.w / 2, 196, 52, '#ffd166', { line: 9 });
  outlined(ctx, `STAGE ${state.stage.index + 1}/5 · ${state.stage.def.name} · pick your route`, VIEW.w / 2, 236, 22, '#fff4dc', { line: 5 });
  const buttons = [];
  g.options.forEach((o, i) => {
    const w = 400;
    const h = 250;
    const x = VIEW.w / 2 - w - 20 + i * (w + 40);
    const y = 262;
    const bold = o.kind === 'bold';
    const lift = Math.sin(t * 4 + i * 2) * 3;
    panel(ctx, x, y + lift, w, h, { fill: bold ? 'rgba(110,30,14,0.95)' : 'rgba(30,70,36,0.95)', stroke: bold ? '#ffb45a' : '#9be36b', line: 4, r: 18 });
    ellipse(ctx, x + 44, y + 44 + lift, 24, 24);
    fillStroke(ctx, bold ? '#ffb45a' : '#9be36b', 3);
    text(ctx, `${i + 1}`, x + 44, y + 46 + lift, 28, INK, { align: 'center', baseline: 'middle', weight: 900 });
    text(ctx, o.name, x + 80, y + 54 + lift, o.name.length > 18 ? 22 : 26, '#fff4dc', { weight: 900 });
    outlined(ctx, ROUTE_EFFECTS[o.kind].tag, x + w - 24, y + 104 + lift, 30, bold ? '#ffcf5a' : '#b8f28a', { align: 'right', line: 6 });
    LINES[o.kind].forEach((line, k) => text(ctx, `• ${line}`, x + 28, y + 146 + k * 30 + lift, 19, '#f3e2bd', { weight: 800 }));
    if (bold) {
      drawCarvingKnife(ctx, x + 60, y + 104 + lift, -0.3, 52);
    } else {
      drawFeather(ctx, x + 50, y + 100 + lift, t, 1.2, plume[1]);
    }
    buttons.push({ x, y, w, h, action: 'gambit', value: i });
  });
  text(ctx, 'Press 1 or 2, or click a route', VIEW.w / 2, 546, 18, '#fff4dc', { align: 'center', weight: 900 });
  ctx.restore();
  return buttons;
}
