import { ROOM_LETTERS } from '../constants.js';
import { G } from '../state.js';
import { ctx, L, inRect } from '../layout.js';
import { goMenu } from '../game.js';
import { createRoom, joinRoom } from '../net.js';
import { announce } from '../a11y.js';
import { sfxClick, sfxKey } from '../audio.js';
import { N } from '../render/palette.js';
import { drawRetroBg } from '../render/retro.js';
import { text, button, panel } from '../render/ui.js';
import { backButton } from './menus.js';

const ERASE = '<';
const KEYS = [...ROOM_LETTERS, ERASE];
export const dots = () => '.'.repeat((Math.floor(G.frame / 15) % 3) + 1);

function type(key) {
  if (key === ERASE) G.mp.input = G.mp.input.slice(0, -1);
  else if (G.mp.input.length < 4) G.mp.input += key;
  sfxKey(); announce(G.mp.input.split('').join(' '));
}
function select(i) { G.mp.sel = i; sfxClick(); if (i === 0) createRoom(); }

export const connect = {
  draw() {
    drawRetroBg();
    text('PARTITA IN RETE', L.W / 2, L.mode === 'wide' ? 36 : 60, N.pink, 16, { blur: 14 });
    button(L.connect[0], 'CREA PARTITA', { sub: 'Ricevi un codice da dare a un amico', sel: G.mp.sel === 0, size: 12 });
    button(L.connect[1], 'ENTRA IN PARTITA', { sub: 'Scrivi il codice del tuo amico', sel: G.mp.sel === 1, color: N.amber, size: 12 });
    if (G.mp.sel === 1) {
      panel(L.codeBox);
      text(G.mp.input.padEnd(4, '_'), L.W / 2, L.codeBox.y + L.codeBox.h / 2 + 13, N.cyan, 26, { max: 160 });
      KEYS.forEach((k, i) => button(L.keys[i], k, { size: 16, color: k === ERASE ? N.err : N.cyan }));
      button(L.join, '> CONNETTI', { color: N.lime, off: G.mp.input.length < 4, sel: G.mp.input.length === 4 });
    }
    if (G.mp.status) text(G.mp.status.toUpperCase(), L.W / 2, L.connectStatusY, N.warn, 10, { inner: N.warn });
    backButton(L.back);
  },
  tap(x, y) {
    if (inRect(x, y, L.back)) { goMenu(); return; }
    const mode = L.connect.findIndex(r => inRect(x, y, r));
    if (mode !== -1) { select(mode); return; }
    if (G.mp.sel !== 1) return;
    const key = L.keys.findIndex(r => inRect(x, y, r));
    if (key !== -1) type(KEYS[key]);
    else if (inRect(x, y, L.join)) joinRoom();
  },
  key(key) {
    if (key === 'Escape') { goMenu(); return true; }
    if (key === 'ArrowUp' || key === 'ArrowDown') { G.mp.sel = key === 'ArrowUp' ? 0 : 1; sfxClick(); announce(G.mp.sel ? 'Entra in partita' : 'Crea partita'); return true; }
    if (key === 'Enter') { if (G.mp.sel) joinRoom(); else createRoom(); return true; }
    if (G.mp.sel !== 1) return false;
    if (key === 'Backspace') type(ERASE);
    else if (ROOM_LETTERS.includes(key.toUpperCase())) type(key.toUpperCase());
    else return false;
    return true; // M e S qui sono lettere del codice, non scorciatoie
  },
};

export const wait = {
  draw() {
    drawRetroBg();
    const y = f => L.H * f, box = { x: L.W / 2 - 130, y: y(0.33), w: 260, h: 84 };
    text('STANZA CREATA', L.W / 2, y(0.2), N.pink, 18, { blur: 14 });
    text('CODICE', L.W / 2, y(0.29), N.cyan, 11);
    panel(box, N.amber);
    text(G.mp.code, L.W / 2, box.y + 60, N.amber, 44, { blur: 18 });
    text('DILLO AL TUO AMICO', L.W / 2, y(0.6), N.cyan, 11);
    text('IN ATTESA' + dots(), L.W / 2, y(0.69), N.warn, 11);
    button(L.cancel, 'ANNULLA', { color: N.err });
  },
  tap(x, y) { if (inRect(x, y, L.cancel)) goMenu(); },
  key(key) { if (key === 'Escape') goMenu(); },
};

// Finestra in stile Workbench sopra la scena quando cade la linea
const abandon = () => ({ x: L.W / 2 - 110, y: L.H / 2 + 24, w: 220, h: 56 });
export const offline = {
  draw() {
    const w = Math.min(460, L.W - 24), r = { x: (L.W - w) / 2, y: L.H / 2 - 100, w, h: 200 };
    ctx.fillStyle = 'rgba(5,1,15,0.75)'; ctx.fillRect(0, 0, L.W, L.H);
    ctx.fillStyle = '#0055aa'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#fff'; ctx.fillRect(r.x, r.y, r.w, 26);
    text('RETE', r.x + 12, r.y + 19, '#0055aa', 11, { align: 'left', blur: 0, inner: '#0055aa' });
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y, r.w, r.h);
    text('RICONNESSIONE' + dots(), L.W / 2, r.y + 66, '#ff8800', 14, { blur: 0, inner: '#ff8800' });
    text('LA PARTITA TI ASPETTA', L.W / 2, r.y + 98, '#fff', 9, { blur: 0 });
    button(abandon(), 'ABBANDONA', { color: N.warn });
  },
  tap(x, y) { if (inRect(x, y, abandon())) goMenu(); },
  key(key) { if (key === 'Escape') goMenu(); },
};
