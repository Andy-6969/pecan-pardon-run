// The title screen: the farmyard scrolling behind Pecan with the farmer already giving chase, the
// five-stage route as cards (medals earned, practice starts once reached), the difficulty and
// plume pickers, the RUN button and the controls. Returns its buttons for the mouse.
import { VIEW, GROUND_Y, DIFFICULTIES, PLUMES } from '../core/config.js';
import { STAGES } from '../sim/course.js';
import { drawScene, drawFloor } from '../art/backdrops.js';
import { drawEntity } from '../art/draw-hazards.js';
import { drawTurkey } from '../art/draw-turkey.js';
import { drawFarmer } from '../art/draw-farmer.js';
import { drawLeaves } from '../art/particles.js';
import { plumeUnlocked } from '../core/save.js';
import { INK, panel, outlined, text, roundRect, fillStroke, DISPLAY, ellipse } from '../art/paint.js';

const ICONS = [
  { kind: 'fence', w: 0.5 },
  { kind: 'cornShock', w: 2.1 },
  { kind: 'hay', w: 2.4 },
  { kind: 'oven', w: 3.2, t: 2.2 },
  { kind: 'pie', w: 1 },
];

const MEDAL_COLORS = ['rgba(0,0,0,0.25)', '#c47a3a', '#c9ccd4', '#ffd23f'];

export function drawMedal(ctx, x, y, level, r = 11) {
  ellipse(ctx, x, y, r, r);
  fillStroke(ctx, MEDAL_COLORS[level], 2.5, level ? INK : 'rgba(255,255,255,0.35)');
  if (level) text(ctx, '★', x, y + 1, r * 1.2, INK, { align: 'center', baseline: 'middle', weight: 900 });
}

export function drawTitle(ctx, save, ui, t) {
  const camX = t * 260;
  drawScene(ctx, 'farmyard', camX, t);
  drawFloor(ctx, 'farmyard', camX, GROUND_Y);
  drawLeaves(ctx, t, 18, ['#d9642a', '#e8a33a', '#b8402a']);
  const plume = (PLUMES.find((p) => p.id === ui.plume) ?? PLUMES[0]).colors;
  const buttons = [];

  // the chase below the menu
  drawFarmer(ctx, 250 + Math.sin(t * 0.7) * 30, GROUND_Y, { state: 'chase', t, armT: t, f: 0 }, t);
  drawTurkey(ctx, 560 + Math.sin(t * 0.7 + 1) * 20, GROUND_Y, { phase: t * 14, onGround: true, vy: 0, danger: true }, plume, t, 1.25);
  roundRect(ctx, 330, GROUND_Y - 236, 210, 40, 14);
  fillStroke(ctx, '#fffaf0', 3);
  text(ctx, "Get back here, dinner!", 435, GROUND_Y - 210, 17, INK, { align: 'center', weight: 800 });

  // title
  ctx.save();
  ctx.fillStyle = 'rgba(52,28,16,0.55)';
  roundRect(ctx, 300, 18, 680, 206, 24);
  ctx.fill();
  ctx.restore();
  outlined(ctx, "PECAN'S", VIEW.w / 2, 72, 40, '#ffd166', { family: DISPLAY, line: 7 });
  outlined(ctx, 'PARDON RUN', VIEW.w / 2, 158, 92, '#ffcf5a', { family: DISPLAY, line: 12 });
  text(ctx, 'A Thanksgiving turkey escape · 5 stages · 13 hazards · 4 hiding spots · 15 stage goals', VIEW.w / 2, 198, 19, '#fff4dc', { align: 'center', weight: 800 });

  // stage cards
  const cw = 220;
  const x0 = (VIEW.w - (cw * 5 + 14 * 4)) / 2;
  STAGES.forEach((def, i) => {
    const x = x0 + i * (cw + 14);
    const y = 236;
    const open = i < save.reached;
    const chosen = ui.startStage === i;
    panel(ctx, x, y, cw, 136, { fill: open ? 'rgba(52,28,16,0.9)' : 'rgba(40,30,26,0.75)', stroke: chosen ? '#9be36b' : '#e8b366', line: chosen ? 4 : 2.5 });
    text(ctx, `${i + 1}`, x + 18, y + 30, 22, '#ffd166', { weight: 900 });
    text(ctx, def.name, x + 38, y + 29, 16, '#fff4dc', { weight: 900 });
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 6, y + 38, cw - 12, 66);
    ctx.clip();
    ctx.translate(x + cw / 2, y + 102);
    ctx.scale(0.42, 0.42);
    const icon = { ...ICONS[i], x: 0, y: 0, alive: true, drop: null };
    drawEntity(ctx, icon, -(icon.w * 40) / 2, 0, i === 3 ? 2.2 : t);
    ctx.restore();
    for (let g = 0; g < 3; g += 1) drawMedal(ctx, x + 22 + g * 26, y + 120, save.medals[i] > g ? Math.min(3, g + 1) : 0, 9);
    text(ctx, open ? (i === 0 ? 'START' : 'PRACTICE') : 'LOCKED', x + cw - 14, y + 125, 13, open ? '#b8e89a' : '#9a8a7a', { align: 'right', weight: 900 });
    if (open) buttons.push({ x, y, w: cw, h: 136, action: 'stage', value: i });
  });

  // difficulty
  let bx = x0;
  ctx.fillStyle = 'rgba(40,22,12,0.82)';
  roundRect(ctx, x0 - 8, 382, cw * 5 + 14 * 4 + 16, 86, 14);
  ctx.fill();
  text(ctx, 'DIFFICULTY', bx, 400, 15, '#ffd166', { weight: 900 });
  Object.entries(DIFFICULTIES).forEach(([id, d], i) => {
    const x = bx + i * 178;
    const on = ui.difficulty === id;
    panel(ctx, x, 408, 168, 50, { fill: on ? '#7a3a1a' : 'rgba(52,28,16,0.85)', stroke: on ? '#ffd166' : '#a8845a', line: on ? 3.5 : 2 });
    text(ctx, d.label, x + 84, 429, 16, '#fff4dc', { align: 'center', weight: 900 });
    text(ctx, d.note, x + 84, 448, 11, '#e8c896', { align: 'center', weight: 700 });
    buttons.push({ x, y: 408, w: 168, h: 50, action: 'difficulty', value: id });
  });

  // plumes
  bx = x0 + 3 * 178 + 30;
  text(ctx, 'PLUME', bx, 400, 15, '#ffd166', { weight: 900 });
  PLUMES.forEach((p, i) => {
    const x = bx + i * 146;
    const open = plumeUnlocked(save, p);
    const on = ui.plume === p.id;
    panel(ctx, x, 408, 138, 50, { fill: 'rgba(52,28,16,0.85)', stroke: on ? '#ffd166' : '#a8845a', line: on ? 3.5 : 2 });
    p.colors.forEach((c, k) => {
      ellipse(ctx, x + 20 + k * 13, 433, 8, 14);
      fillStroke(ctx, open ? c : '#5a4a40', 2);
    });
    text(ctx, open ? p.name.split(' ')[0].toUpperCase() : 'LOCKED', x + 64, 430, 13, open ? '#fff4dc' : '#9a8a7a', { weight: 900 });
    text(ctx, open ? 'unlocked' : `${(p.unlock / 1000).toFixed(0)}k best`, x + 64, 448, 11, '#e8c896', { weight: 700 });
    if (open) buttons.push({ x, y: 408, w: 138, h: 50, action: 'plume', value: p.id });
  });

  // RUN button
  const pulse = 1 + Math.sin(t * 5) * 0.03;
  ctx.save();
  ctx.translate(VIEW.w / 2 + 230, 520);
  ctx.scale(pulse, pulse);
  panel(ctx, -150, -36, 300, 72, { fill: '#c8401e', stroke: '#ffd166', line: 4, r: 20 });
  outlined(ctx, 'RUN!', 0, 14, 44, '#fff4dc', { line: 8 });
  ctx.restore();
  text(ctx, 'SPACE or click to start', VIEW.w / 2 + 230, 578, 16, '#fff4dc', { align: 'center', weight: 800 });
  buttons.push({ x: VIEW.w / 2 + 80, y: 484, w: 300, h: 72, action: 'run' });

  // best and controls
  panel(ctx, 820, 600, 440, 46, { fill: 'rgba(52,28,16,0.85)' });
  const medals = save.medals.reduce((a, b) => a + b, 0);
  text(ctx, `BEST ${save.best.toLocaleString('en-US')}   ·   ESCAPES ${save.escapes}   ·   MEDALS ${medals}/15`, 1040, 629, 15, '#fff4dc', { align: 'center', weight: 900 });
  panel(ctx, 20, 668, 1240, 120, { fill: 'rgba(40,22,12,0.9)' });
  text(ctx, 'HOW TO ESCAPE', 40, 694, 16, '#ffd166', { weight: 900 });
  const lines = [
    ['SPACE / W', 'jump, then flap once in the air (hold to glide)'],
    ['S / ↓', 'duck under beams, crows and high knives · at a hay bale, corn shock, table or woodpile: HIDE'],
    ['D / →  ·  A / ←', 'sprint (uses stamina) · brake to wait out an oven\'s blast'],
    ['SHIFT', 'feather dash: a burst that slips the farmer\'s lunge · CLICK or E: toss a corn decoy'],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, 40, 718 + i * 19, 14, '#ffd9a8', { weight: 900 });
    text(ctx, v, 200, 718 + i * 19, 14, '#f3e2bd', { weight: 700 });
  });
  text(ctx, 'M sound · P pause', 1240, 694, 13, '#d8c0a0', { align: 'right', weight: 800 });
  return buttons;
}
