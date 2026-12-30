import { GRID_PX, CELL, LBL } from './constants.js';

export const canvas = document.getElementById('gameCanvas');
export const ctx = canvas.getContext('2d');

// L descrive la schermata corrente in unità logiche: disegno e tocco leggono gli stessi rettangoli
export const L = {};
const listeners = [];
export const onLayout = fn => { listeners.push(fn); fn(); };

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rect = (x, y, w, h) => ({ x, y, w, h });
export const inRect = (x, y, r) => !!r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

// Tre impaginazioni: computer/tablet (800x600), telefono in verticale, telefono in orizzontale
function choose(vw, vh) {
  const ratio = vw / vh;
  if (ratio < 0.95) return { mode: 'port', W: 480, H: Math.round(clamp(480 / ratio, 800, 1040)) };
  if (vh < 520 && ratio > 1.5) return { mode: 'wide', W: Math.round(clamp(480 * ratio, 860, 1060)), H: 480 };
  return { mode: 'desk', W: 800, H: 600 };
}

function compute(vw, vh) {
  const { mode, W, H } = choose(vw, vh), port = mode === 'port', wide = mode === 'wide';
  const cx = W / 2;
  const column = (n, y, step, h) => Array.from({ length: n }, (_, i) => rect(cx - 220, y + i * step, 440, h));

  const menuY = wide ? 96 : port ? H * 0.28 : 190;
  const keypadY = wide ? 174 : port ? 336 : 262;
  const keyH = wide ? 58 : 62, keyW = 440 / 7;
  Object.assign(L, {
    mode, W, H,
    titleY: wide ? 48 : port ? H * 0.14 : 90,
    menu: column(3, menuY, wide ? 84 : port ? 100 : 92, wide ? 66 : 74),
    statsY: wide ? 372 : port ? H * 0.28 + 330 : 492,
    back: rect(12, H - 68, 150, 56),
    connect: port ? column(2, 100, 78, 66) : [rect(cx - 380, wide ? 52 : 90, 370, 58), rect(cx + 10, wide ? 52 : 90, 370, 58)],
    codeBox: rect(cx - 90, keypadY - (wide ? 54 : 66), 180, wide ? 46 : 52),
    keys: Array.from({ length: 21 }, (_, i) => rect(cx - 220 + (i % 7) * keyW, keypadY + Math.floor(i / 7) * keyH, keyW - 4, keyH - 4)),
    join: wide ? rect(W - 232, H - 68, 220, 56) : rect(cx - 110, keypadY + 3 * keyH + 12, 220, 56),
    connectStatusY: wide ? 380 : port ? keypadY + 3 * keyH + 104 : 578,
    cancel: rect(cx - 110, H * 0.78, 220, 56),
    settings: Array.from({ length: 6 }, (_, i) => {
      if (wide) return rect(i < 3 ? cx - 420 : cx + 10, 96 + (i % 3) * 84, 410, 64);
      return rect(cx - 220, (port ? H * 0.2 : 110) + i * (port ? 78 : 66), 440, port ? 64 : 58);
    }),
  });

  const buttons = (x, y, w, h, gap) => ({
    rotate: rect(x, y, w, h), undo: rect(x + w + gap, y, w, h),
    random: rect(x, y + h + gap, w, h), confirm: rect(x + w + gap, y + h + gap, w, h),
  });
  if (port) {
    L.place = { grid: { x: 22, y: 48, k: 1.55 }, titleY: 34, dock: rect(24, 490, 432, 102), row: 20, ...buttons(20, H - 206, 215, 60, 10), back: L.back };
    const gap = Math.round((H - 800) / 3);
    L.battle = {
      exit: rect(W - 104, 8, 96, 56), turn: { x: 188, y: 34, max: 360 }, msg: { x: 188, y: 60, max: 360 },
      atk: { x: 22, y: 92 + gap, k: 1.55 }, own: { x: 14, y: 566 + gap * 2, k: 0.8 },
      radio: { x: cx, y: 540 + gap * 1.5, max: 460 },
      atkFleet: { x: 256, y: 572 + gap * 2, w: 206 }, ownFleet: { x: 256, y: 686 + gap * 2, w: 206 }, titles: false,
    };
  } else if (wide) {
    const x = 452, w = (W - x - 22) / 2;
    L.place = { grid: { x: 10, y: 36, k: 1.55 }, titleY: 24, dock: rect(x, 44, W - x - 12, 150), row: 29, ...buttons(x, 210, w, 60, 10), back: rect(x, H - 72, 150, 60) };
    const right = W - 443;
    L.battle = {
      exit: rect(10, 8, 96, 56), turn: { x: 106 + (right - 106) / 2, y: 32, max: right - 130 }, msg: { x: 106 + (right - 106) / 2, y: 58, max: right - 130 },
      atk: { x: right, y: 34, k: 1.55 }, own: { x: 8, y: 92, k: 0.95 },
      radio: { x: right / 2, y: 412, max: right - 24 },
      atkFleet: { x: 290, y: 104, w: right - 300 }, ownFleet: { x: 290, y: 230, w: right - 300 }, titles: false,
    };
  } else {
    L.place = { grid: { x: 12, y: 56, k: 1.6 }, titleY: 34, dock: rect(476, 74, 312, 190), row: 37, ...buttons(476, 290, 151, 56, 10), back: rect(476, 445, 312, 50) };
    L.battle = {
      exit: rect(W - 112, 8, 100, 42), turn: { x: cx, y: 30, max: 540 }, msg: { x: cx, y: 58, max: 560 },
      atk: { x: 418, y: 88, k: 1.3 }, own: { x: 14, y: 88, k: 1.3 },
      radio: { x: cx, y: 588, max: 760 },
      atkFleet: { x: 442, y: 476, w: 320 }, ownFleet: { x: 38, y: 476, w: 320 }, titles: true,
    };
  }
  const top = wide ? 60 : port ? H * 0.2 : 130;
  L.over = { titleY: top, panel: rect(cx - 220, top + 36, 440, 200), rematch: rect(cx - 220, top + 256, 214, 60), menu: rect(cx + 6, top + 256, 214, 60), statusY: top + 344 };
}

let cssScale = 1;
export const toLogical = (clientX, clientY) => {
  const r = canvas.getBoundingClientRect();
  return { x: (clientX - r.left) / cssScale, y: (clientY - r.top) / cssScale };
};
export function gridCell({ x, y }, grid) {
  const col = Math.floor(((x - grid.x) / grid.k - LBL) / CELL), row = Math.floor(((y - grid.y) / grid.k - LBL) / CELL);
  return row >= 0 && row < 10 && col >= 0 && col < 10 ? { row, col } : null;
}
export const gridSize = grid => GRID_PX * grid.k;

export function resize() {
  const vv = window.visualViewport, vw = (vv && vv.width) || innerWidth, vh = (vv && vv.height) || innerHeight;
  compute(vw, vh);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cssScale = Math.min(vw / L.W, vh / L.H);
  canvas.style.width = L.W * cssScale + 'px'; canvas.style.height = L.H * cssScale + 'px';
  canvas.width = Math.round(L.W * cssScale * dpr); canvas.height = Math.round(L.H * cssScale * dpr);
  ctx.setTransform(canvas.width / L.W, 0, 0, canvas.height / L.H, 0, 0);
  ctx.imageSmoothingEnabled = false;
  listeners.forEach(fn => fn());
}
