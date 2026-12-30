import { ctx, L } from '../layout.js';
import { N } from './palette.js';
import { neonGlow, clearGlow } from './retro.js';

export function text(str, x, y, color, size, { font = 'Press Start 2P', blur = 8, align = 'center', inner = '#fff', max = L.W - 16 } = {}) {
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.font = `${size}px "${font}", monospace`;
  const w = ctx.measureText(str).width;
  if (w > max) ctx.font = `${size * max / w}px "${font}", monospace`;
  if (blur) { neonGlow(color, blur); ctx.fillStyle = color; ctx.fillText(str, x, y); clearGlow(); }
  ctx.fillStyle = inner; ctx.fillText(str, x, y);
}
export const small = (str, x, y, color, opts = {}) => text(str, x, y, color, opts.size || 18, { font: 'VT323', blur: 0, inner: color, ...opts });

export function button(r, label, { color = N.cyan, sel = false, off = false, size = 11, sub = '' } = {}) {
  const edge = off ? 'rgba(150,150,180,0.4)' : color;
  if (!off) neonGlow(color, sel ? 18 : 8);
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2); clearGlow();
  ctx.fillStyle = sel ? 'rgba(75,0,130,0.9)' : 'rgba(26,0,51,0.9)'; ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
  // smusso Workbench: luce sopra e a sinistra, ombra sotto e a destra
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(r.x + 4, r.y + 4, r.w - 8, 2); ctx.fillRect(r.x + 4, r.y + 4, 2, r.h - 8);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(r.x + 4, r.y + r.h - 6, r.w - 8, 2); ctx.fillRect(r.x + r.w - 6, r.y + 4, 2, r.h - 8);
  const cx = r.x + r.w / 2, base = r.y + r.h / 2 + size / 2;
  text(label, cx, sub ? base - 11 : base, edge, size, { blur: off ? 0 : 6, inner: off ? edge : sel ? '#fff' : color, max: r.w - 16 });
  if (sub) small(sub, cx, base + 15, sel ? '#fff' : 'rgba(215,215,235,0.9)', { max: r.w - 20 });
}
export function panel(r, color = N.cyan) {
  ctx.fillStyle = 'rgba(10,4,32,0.88)'; ctx.fillRect(r.x, r.y, r.w, r.h);
  neonGlow(color, 8); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h); clearGlow();
}
