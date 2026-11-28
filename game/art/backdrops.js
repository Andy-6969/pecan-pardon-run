// The five stage scenes as parallax layers in a warm autumn palette, each drawn only across the
// screen span its stage covers, so a stage change slides in at its gate:
//   farmyard  dawn sky, rolling hills, the red barn and silo, maple trees, the pen fence
//   cornfield golden afternoon, rows of tall stalks, a scarecrow, crows on the wire
//   barn      plank walls, stall doors, the hay loft and hanging lanterns
//   kitchen   striped wallpaper, a dusk window, shelves of jars, hanging pans, the calendar
//   road      dusk over the pines, the moon, the lane to the Governor's Pardon Gate
import { VIEW } from '../core/config.js';
import { INK, hash, ellipse, fillStroke, roundRect, text, outlined } from './paint.js';

const W = VIEW.w;

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 660);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 660);
}

/** Repeats a tile drawer across the screen at a parallax factor. */
function tiles(ctx, camX, factor, width, draw) {
  const off = camX * factor;
  const first = Math.floor(off / width) - 1;
  for (let i = first; i < first + Math.ceil(W / width) + 3; i += 1) draw(i * width - off, i);
}

function hills(ctx, camX, factor, base, amp, color, seed) {
  ctx.beginPath();
  ctx.moveTo(0, 660);
  for (let x = 0; x <= W + 20; x += 20) {
    const wx = (x + camX * factor) / 180;
    const y = base - amp * (Math.sin(wx + seed) * 0.6 + Math.sin(wx * 2.3 + seed * 2) * 0.25);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, 660);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function tree(ctx, x, base, h, colors, i) {
  roundRect(ctx, x - 6, base - h * 0.45, 12, h * 0.45, 3);
  fillStroke(ctx, '#6a3c22', 3);
  const c = colors[i % colors.length];
  for (const [dx, dy, r] of [[0, -h * 0.62, h * 0.26], [-h * 0.18, -h * 0.5, h * 0.2], [h * 0.18, -h * 0.48, h * 0.21], [0, -h * 0.82, h * 0.18]]) {
    ellipse(ctx, x + dx, base + dy, r, r * 0.92);
    fillStroke(ctx, c, 3);
  }
}

function farmyard(ctx, camX, t) {
  sky(ctx, ['#7fb0d4', '#c9d9d6', '#f7d6a0']);
  ellipse(ctx, 980, 170, 52, 52);
  ctx.fillStyle = 'rgba(255,226,140,0.9)';
  ctx.fill();
  hills(ctx, camX, 0.08, 470, 50, '#b8a46a', 1);
  // distant barn and silo
  tiles(ctx, camX, 0.15, 1400, (x) => {
    roundRect(ctx, x + 400, 330, 46, 140, 20);
    fillStroke(ctx, '#c9c2b0', 3);
    ctx.beginPath();
    ctx.moveTo(x + 470, 470);
    ctx.lineTo(x + 470, 380);
    ctx.lineTo(x + 540, 330);
    ctx.lineTo(x + 610, 380);
    ctx.lineTo(x + 610, 470);
    ctx.closePath();
    fillStroke(ctx, '#b8392c', 3);
    roundRect(ctx, x + 520, 410, 40, 60, 3);
    fillStroke(ctx, '#f3e2bd', 2.5);
  });
  hills(ctx, camX, 0.25, 530, 40, '#9aa253', 3);
  tiles(ctx, camX, 0.4, 260, (x, i) => tree(ctx, x + 80 + hash(i) * 80, 560, 150 + hash(i + 9) * 60, ['#d9642a', '#e8a33a', '#b8402a', '#c98a2a'], i));
  hills(ctx, camX, 0.55, 600, 18, '#7f9a3e', 5);
  // the pen fence just behind the path
  tiles(ctx, camX, 0.85, 120, (x) => {
    roundRect(ctx, x, 560, 10, 70, 3);
    fillStroke(ctx, '#a87444', 2.5);
    ctx.fillStyle = '#c08850';
    ctx.fillRect(x, 578, 120, 8);
    ctx.fillRect(x, 604, 120, 8);
  });
}

function cornfield(ctx, camX, t) {
  sky(ctx, ['#e9a95c', '#f3c98a', '#f9e3b6']);
  ellipse(ctx, 300, 200, 70, 70);
  ctx.fillStyle = 'rgba(255,240,190,0.8)';
  ctx.fill();
  hills(ctx, camX, 0.08, 480, 40, '#c48a4a', 2);
  // power wire with crows
  tiles(ctx, camX, 0.2, 700, (x, i) => {
    roundRect(ctx, x + 100, 250, 10, 260, 2);
    fillStroke(ctx, '#6a4630', 2.5);
    ctx.beginPath();
    ctx.moveTo(x + 105, 270);
    ctx.quadraticCurveTo(x + 455, 320, x + 805, 270);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let k = 0; k < 3; k += 1) {
      const cx = x + 260 + k * 70 + hash(i * 7 + k) * 30;
      ellipse(ctx, cx, 292 + Math.sin(k) * 4, 9, 7);
      ctx.fillStyle = '#2a2630';
      ctx.fill();
    }
  });
  // scarecrow in the distance
  tiles(ctx, camX, 0.3, 1100, (x) => {
    ctx.strokeStyle = '#6a4630';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 600, 520);
    ctx.lineTo(x + 600, 380);
    ctx.moveTo(x + 560, 420);
    ctx.lineTo(x + 640, 420);
    ctx.stroke();
    ellipse(ctx, x + 600, 372, 16, 16);
    fillStroke(ctx, '#e8c890', 2.5);
    ctx.beginPath();
    ctx.moveTo(x + 576, 362);
    ctx.lineTo(x + 624, 362);
    ctx.lineTo(x + 600, 340);
    ctx.closePath();
    fillStroke(ctx, '#8a5a30', 2.5);
  });
  for (const [factor, base, h, col, gap] of [[0.35, 560, 190, '#a9853a', 34], [0.6, 600, 230, '#c99b3c', 44], [0.85, 640, 250, '#ddb04a', 56]]) {
    tiles(ctx, camX, factor, gap, (x, i) => {
      const hh = h * (0.85 + hash(i + factor * 100) * 0.25);
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.lineTo(x + 3, base - hh);
      ctx.strokeStyle = col;
      ctx.lineWidth = 6;
      ctx.stroke();
      for (let k = 1; k < 5; k += 1) {
        const y = base - (hh * k) / 5;
        const dir = k % 2 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(x + 2, y);
        ctx.quadraticCurveTo(x + dir * 26, y - 22, x + dir * 40, y + 6);
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    });
  }
}

function barn(ctx, camX, t) {
  ctx.fillStyle = '#4a2a18';
  ctx.fillRect(0, 0, W, 660);
  // planks
  tiles(ctx, camX, 0.5, 46, (x, i) => {
    ctx.fillStyle = i % 2 ? '#6a3c22' : '#5e3520';
    ctx.fillRect(x, 0, 44, 660);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + 44, 0, 2, 660);
  });
  // hay loft
  tiles(ctx, camX, 0.5, 900, (x) => {
    ctx.fillStyle = '#3a2214';
    ctx.fillRect(x, 230, 900, 22);
    for (let k = 0; k < 6; k += 1) {
      roundRect(ctx, x + 60 + k * 130, 168, 110, 62, 10);
      fillStroke(ctx, '#d9a84e', 3);
    }
  });
  // stall doors with X braces
  tiles(ctx, camX, 0.7, 380, (x) => {
    roundRect(ctx, x + 40, 400, 220, 230, 6);
    fillStroke(ctx, '#8a5030', 3.5);
    ctx.strokeStyle = '#5a2f18';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x + 48, 408);
    ctx.lineTo(x + 252, 622);
    ctx.moveTo(x + 252, 408);
    ctx.lineTo(x + 48, 622);
    ctx.stroke();
  });
  // lanterns with warm light
  tiles(ctx, camX, 0.85, 520, (x) => {
    const lx = x + 200;
    const gl = ctx.createRadialGradient(lx, 330, 10, lx, 330, 220);
    gl.addColorStop(0, 'rgba(255,200,110,0.45)');
    gl.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(lx - 220, 110, 440, 440);
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, 300);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    roundRect(ctx, lx - 14, 300, 28, 40, 6);
    fillStroke(ctx, '#ffcf6a', 3);
  });
  // posts
  tiles(ctx, camX, 1, 640, (x) => {
    roundRect(ctx, x + 300, 0, 34, 652, 3);
    fillStroke(ctx, '#7a4628', 3);
  });
}

function kitchen(ctx, camX, t) {
  ctx.fillStyle = '#f3dfb8';
  ctx.fillRect(0, 0, W, 660);
  tiles(ctx, camX, 0.6, 60, (x, i) => {
    ctx.fillStyle = 'rgba(200,110,60,0.22)';
    ctx.fillRect(x, 0, 22, 470);
    ctx.fillStyle = 'rgba(180,60,40,0.35)';
    for (let y = 30 + (i % 2) * 30; y < 460; y += 60) {
      ellipse(ctx, x + 41, y, 5, 5);
      ctx.fill();
    }
  });
  // wainscot
  ctx.fillStyle = '#8a3b2a';
  ctx.fillRect(0, 470, W, 182);
  ctx.fillStyle = '#6e2c20';
  ctx.fillRect(0, 470, W, 10);
  tiles(ctx, camX, 0.6, 140, (x) => {
    roundRect(ctx, x + 14, 496, 112, 136, 6);
    ctx.strokeStyle = '#6e2c20';
    ctx.lineWidth = 4;
    ctx.stroke();
  });
  tiles(ctx, camX, 0.6, 1320, (x) => {
    // window at dusk
    roundRect(ctx, x + 120, 110, 260, 220, 6);
    const g = ctx.createLinearGradient(0, 110, 0, 330);
    g.addColorStop(0, '#6c5a9a');
    g.addColorStop(1, '#f39a52');
    fillStroke(ctx, g, 6);
    ctx.fillStyle = '#5e3520';
    ctx.fillRect(x + 246, 110, 8, 220);
    ctx.fillRect(x + 120, 216, 260, 8);
    // shelf with jars and a pie
    ctx.fillStyle = '#6a3c22';
    ctx.fillRect(x + 470, 250, 320, 14);
    for (let k = 0; k < 5; k += 1) {
      roundRect(ctx, x + 490 + k * 58, 196 + (k % 2) * 10, 38, 54 - (k % 2) * 10, 6);
      fillStroke(ctx, ['#e3a33a', '#c8402e', '#7aa04a', '#e8c07a', '#b45a2a'][k], 3);
    }
    // the recipe card pinned up for tonight (comic timing)
    ctx.save();
    ctx.translate(x + 560, 300);
    ctx.rotate(-0.05);
    roundRect(ctx, 0, 0, 250, 130, 6);
    fillStroke(ctx, '#fffaf0', 3);
    ctx.fillStyle = '#c8261e';
    ctx.fillRect(0, 0, 250, 30);
    text(ctx, 'RECIPE: ROAST TURKEY', 125, 21, 15, '#fff', { align: 'center', weight: 900 });
    ['1. Catch turkey', '2. Oven to 425°F', '3. Carve at 6 pm'].forEach((line, k) => text(ctx, line, 14, 56 + k * 24, 16, '#5a2a14', { weight: 800 }));
    ctx.save();
    ctx.translate(196, 62);
    ctx.rotate(-0.22);
    text(ctx, 'STILL LOOSE!', 0, 0, 14, '#c8261e', { align: 'center', weight: 900 });
    ctx.restore();
    ellipse(ctx, 125, 2, 6, 6);
    fillStroke(ctx, '#c8261e', 2);
    ctx.restore();
    // the calendar, Thursday circled
    roundRect(ctx, x + 870, 120, 150, 170, 6);
    fillStroke(ctx, '#fffaf0', 3);
    ctx.fillStyle = '#c8261e';
    ctx.fillRect(x + 870, 120, 150, 36);
    text(ctx, 'NOVEMBER', x + 945, 146, 18, '#fff', { align: 'center', weight: 900 });
    ctx.fillStyle = 'rgba(60,30,20,0.5)';
    for (let r = 0; r < 4; r += 1) for (let c = 0; c < 5; c += 1) ctx.fillRect(x + 884 + c * 26, 168 + r * 26, 16, 14);
    ellipse(ctx, x + 942, 228, 18, 15);
    ctx.strokeStyle = '#c8261e';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    text(ctx, 'TURKEY!', x + 945, 282, 15, '#c8261e', { align: 'center', weight: 900 });
    // hanging pans
    for (let k = 0; k < 3; k += 1) {
      const px = x + 1090 + k * 70;
      ctx.beginPath();
      ctx.moveTo(px, 60);
      ctx.lineTo(px, 140);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
      ellipse(ctx, px, 170 + k * 6, 26, 26);
      fillStroke(ctx, '#3b3a40', 3.5);
    }
  });
}

function road(ctx, camX, t) {
  sky(ctx, ['#3b2f5e', '#a2577a', '#f2955a', '#f8c681']);
  ellipse(ctx, 1040, 140, 40, 40);
  ctx.fillStyle = '#fff3d2';
  ctx.fill();
  for (let i = 0; i < 40; i += 1) {
    const sx = (hash(i) * W * 1.3 - camX * 0.02) % W;
    ctx.fillStyle = `rgba(255,255,230,${0.4 + 0.4 * Math.sin(t * 2 + i)})`;
    ctx.fillRect((sx + W) % W, hash(i + 50) * 230, 2.5, 2.5);
  }
  hills(ctx, camX, 0.08, 470, 40, '#5e3d5e', 4);
  // farmhouse lights far behind
  tiles(ctx, camX, 0.15, 1500, (x) => {
    ctx.beginPath();
    ctx.moveTo(x + 200, 470);
    ctx.lineTo(x + 200, 410);
    ctx.lineTo(x + 260, 370);
    ctx.lineTo(x + 320, 410);
    ctx.lineTo(x + 320, 470);
    ctx.closePath();
    ctx.fillStyle = '#3a2840';
    ctx.fill();
    ctx.fillStyle = '#ffd36a';
    ctx.fillRect(x + 225, 425, 16, 16);
    ctx.fillRect(x + 280, 425, 16, 16);
  });
  hills(ctx, camX, 0.3, 540, 30, '#4a3a4a', 6);
  tiles(ctx, camX, 0.5, 90, (x, i) => {
    const h = 150 + hash(i * 3) * 120;
    ctx.beginPath();
    ctx.moveTo(x, 600);
    ctx.lineTo(x + 30, 600 - h);
    ctx.lineTo(x + 60, 600);
    ctx.closePath();
    ctx.fillStyle = '#2c3a3a';
    ctx.fill();
  });
  hills(ctx, camX, 0.7, 625, 12, '#4d5e34', 8);
}

const SCENES = { farmyard, cornfield, barn, kitchen, road };

const FLOORS = {
  farmyard: ['#7aa03e', '#9a6a3c', '#86562e'],
  cornfield: ['#a0943e', '#a8763e', '#8e6232'],
  barn: ['#c9a04a', '#8a5a34', '#734a2a'],
  kitchen: null,
  road: ['#4d6a34', '#8a6a4a', '#6e5238'],
};

export function drawScene(ctx, id, camX, t) {
  SCENES[id](ctx, camX, t);
}

export function drawFloor(ctx, id, camX, g) {
  if (id === 'kitchen') {
    // red and cream checker tiles
    const size = 54;
    const off = camX % (size * 2);
    for (let row = 0; row < 3; row += 1) {
      for (let x = -off - size * 2; x < W + size; x += size) {
        const idx = Math.floor((x + camX) / size) + row;
        ctx.fillStyle = ((idx % 2) + 2) % 2 ? '#b8392c' : '#f7ead2';
        ctx.fillRect(x, g + row * size, size, size);
      }
    }
    ctx.fillStyle = '#5a2a1a';
    ctx.fillRect(0, g - 4, W, 8);
    return;
  }
  const [top, mid, low] = FLOORS[id];
  ctx.fillStyle = mid;
  ctx.fillRect(0, g, W, 160);
  ctx.fillStyle = low;
  for (let x = -(camX % 80) - 80; x < W + 80; x += 80) {
    ellipse(ctx, x + 30, g + 60, 18, 5);
    ctx.fill();
    ellipse(ctx, x + 70, g + 110, 12, 4);
    ctx.fill();
  }
  ctx.fillStyle = top;
  ctx.fillRect(0, g - 6, W, 16);
  ctx.fillStyle = INK;
  ctx.fillRect(0, g + 9, W, 3);
}

/** Paints each stage's scene over the screen span it occupies. */
export function drawStageSpans(ctx, spans, camX, t, g) {
  for (const s of spans) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x0, 0, s.x1 - s.x0, VIEW.h);
    ctx.clip();
    drawScene(ctx, s.id, camX, t);
    drawFloor(ctx, s.id, camX, g);
    ctx.restore();
  }
}

export function drawStageName(ctx, x, label) {
  outlined(ctx, label, x, 120, 22, '#fff4dc');
}
