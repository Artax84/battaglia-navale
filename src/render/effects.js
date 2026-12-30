import { G } from '../state.js';
import { canvas, ctx, L, onLayout } from '../layout.js';
import { settings } from '../storage.js';
import { CELL, LBL } from '../constants.js';
import { C, N } from './palette.js';
import { neonGlow, clearGlow, reducedMotion } from './retro.js';

const MAX_EFFECTS = 40;
const push = (list, item) => { list.push(item); if (list.length > MAX_EFFECTS) list.shift(); };
const centre = (row, col) => ({ x: LBL + col * CELL + CELL / 2, y: LBL + row * CELL + CELL / 2 });
export function addExplosion(grid, row, col) { push(G.explosions, { grid, ...centre(row, col), frame: 0, max: 24 }); G.shake = 10; }
export function addSplash(grid, row, col) { push(G.splashes, { grid, ...centre(row, col), frame: 0, max: 18 }); }
export const addFirework = (x, y) => push(G.explosions, { grid: 'free', x, y, frame: 0, max: 25 });

function drawExplosion(e) {
  const t = e.frame / e.max;
  if (e.frame < 4 && !reducedMotion()) { ctx.fillStyle = C.white; ctx.fillRect(e.x - 14, e.y - 14, 28, 28); }
  ctx.globalAlpha = 1 - t;
  [C.brightYellow, C.yellow, C.orange, C.red, C.darkRed].forEach((col, i) => {
    const r = 4 + t * 18 * (1 - i * 0.15);
    ctx.fillStyle = col;
    for (let a = 0; a < 8; a++) { const ang = (a / 8) * Math.PI * 2 + e.frame * 0.2; ctx.fillRect(e.x + Math.cos(ang) * r - 2, e.y + Math.sin(ang) * r - 2, 4, 4); }
  });
  for (let d = 0; d < 12; d++) {
    const ang = (d / 12) * Math.PI * 2 + e.frame * 0.1, dist = t * 24 + (d % 3) * 3;
    ctx.fillStyle = d % 2 ? C.orange : C.yellow;
    ctx.fillRect(e.x + Math.cos(ang) * dist - 1, e.y + Math.sin(ang) * dist - t * 10 - 1, 2, 2);
  }
}
function drawSplash(s) {
  const t = s.frame / s.max;
  ctx.globalAlpha = 1 - t; ctx.lineWidth = 2;
  for (let ring = 0; ring < 3; ring++) { ctx.strokeStyle = ring ? C.paleBlue : C.white; ctx.beginPath(); ctx.arc(s.x, s.y, 3 + t * 16 + ring * 5, 0, Math.PI * 2); ctx.stroke(); }
  if (s.frame < 10) for (let d = 0; d < 6; d++) {
    const ang = (d / 6) * Math.PI * 2;
    ctx.fillStyle = d % 2 ? C.lightBlue : C.white;
    ctx.fillRect(s.x + Math.cos(ang) * t * 14 - 1, s.y + Math.sin(ang) * t * 14 - Math.sin(t * Math.PI) * 12 - 1, 2, 2);
  }
}
export function drawEffects(grid) {
  for (const [list, draw] of [[G.explosions, drawExplosion], [G.splashes, drawSplash]]) {
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].grid !== grid) continue;
      draw(list[i]);
      if (++list[i].frame >= list[i].max) list.splice(i, 1);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawJet(x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  for (let i = 10; i > 0; i--) { ctx.globalAlpha = 0.06 * i; ctx.fillStyle = i < 4 ? N.sun2 : N.cyan; ctx.fillRect(-14 - i * 10, -1, i * 8, 2); }
  ctx.globalAlpha = 1;
  neonGlow(N.cyan, 10); ctx.fillStyle = '#0a0420'; ctx.strokeStyle = N.cyan; ctx.lineWidth = 1;
  ctx.beginPath();
  [[22, 0], [8, -3], [-4, -2], [-10, -6], [-14, -6], [-6, 0], [-14, 6], [-10, 6], [-4, 2], [8, 3]].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath(); ctx.fill(); ctx.stroke(); clearGlow();
  ctx.fillStyle = N.sun1; ctx.fillRect(-18 - (G.frame % 4), -1, 5 + (G.frame % 4), 2);
  ctx.restore();
}

// Scanline e vignettatura si preparano una volta per dimensione, poi costano un solo drawImage
const crt = document.createElement('canvas'), bloom = document.createElement('canvas');
onLayout(() => {
  if (!canvas.width || !L.W) return;
  crt.width = canvas.width; crt.height = canvas.height;
  bloom.width = Math.ceil(canvas.width / 6); bloom.height = Math.ceil(canvas.height / 6);
  const c = crt.getContext('2d'), k = canvas.width / L.W, line = Math.max(1, Math.round(k));
  c.fillStyle = 'rgba(0,0,0,0.28)';
  for (let y = 0; y < crt.height; y += line * 2) c.fillRect(0, y, crt.width, line);
  const { width: w, height: h } = crt, g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.hypot(w, h) * 0.55);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, N.crtVignette);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
});
export function drawCRT() {
  if (!settings.crt) return;
  bloom.getContext('2d').drawImage(canvas, 0, 0, bloom.width, bloom.height);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(bloom, 0, 0, L.W, L.H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(crt, 0, 0, L.W, L.H);
  ctx.restore();
}

// Tendina di barre copper con ciclo di palette al cambio di scena
const COPPER = [N.copperD, N.copperA, N.copperB, N.copperC, N.copperB, N.copperA];
const WIPE_FRAMES = 18, STRIPS = 14;
export function drawWipe() {
  if (G.sceneFrame >= WIPE_FRAMES || reducedMotion()) return;
  const h = L.H / STRIPS, left = 1 - G.sceneFrame / WIPE_FRAMES;
  for (let i = 0; i < STRIPS; i++) {
    ctx.fillStyle = COPPER[(i + (G.sceneFrame >> 1)) % COPPER.length];
    ctx.fillRect(0, i * h, L.W, h * left);
  }
}
