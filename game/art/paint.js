// Shared drawing helpers for the hand-made canvas art: the warm ink outline every shape wears,
// rounded panels, outlined headline text, and a cheap hash for per-tile variety in the scenery.

export const INK = '#2b1a10';
export const CREAM = '#fff4dc';

export function hash(n) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

export function fillStroke(ctx, fill, width = 3, stroke = INK) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width > 0) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function panel(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(30,12,4,0.35)';
  ctx.shadowBlur = opts.shadow ?? 10;
  ctx.shadowOffsetY = 3;
  roundRect(ctx, x, y, w, h, opts.r ?? 12);
  ctx.fillStyle = opts.fill ?? 'rgba(52,28,16,0.86)';
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, opts.r ?? 12);
  ctx.lineWidth = opts.line ?? 2.5;
  ctx.strokeStyle = opts.stroke ?? '#e8b366';
  ctx.stroke();
}

export function font(size, weight = 800, family = 'Trebuchet MS, Verdana, sans-serif') {
  return `${weight} ${size}px ${family}`;
}

export const DISPLAY = 'Georgia, Cambria, "Times New Roman", serif';

/** Headline text with a thick ink outline, so it reads over any scene. */
export function outlined(ctx, text, x, y, size, fill, opts = {}) {
  ctx.save();
  ctx.font = font(size, opts.weight ?? 900, opts.family);
  ctx.textAlign = opts.align ?? 'center';
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = opts.line ?? Math.max(4, size * 0.16);
  ctx.strokeStyle = opts.stroke ?? INK;
  if (opts.shadow !== false) {
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowOffsetY = Math.max(2, size * 0.06);
  }
  ctx.strokeText(text, x, y);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function text(ctx, str, x, y, size, color, opts = {}) {
  ctx.font = font(size, opts.weight ?? 700, opts.family);
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
