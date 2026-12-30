import { SHIP_DEFS } from '../constants.js';
import { G } from '../state.js';
import { ctx, L, inRect, gridCell } from '../layout.js';
import { rotate, undo, randomize, confirmFleet, placeNext, canPlaceNext, goMenu } from '../game.js';
import { N } from '../render/palette.js';
import { shipCanvases } from '../render/ships.js';
import { drawBoard, drawGhost } from '../render/grid.js';
import { text, small, button, panel } from '../render/ui.js';
import { backButton } from './menus.js';
import { dots } from './online.js';
import { moveCursor } from './cursor.js';

const ready = () => G.shipIndex >= SHIP_DEFS.length;

export const placement = {
  draw() {
    const P = L.place, D = P.dock;
    ctx.fillStyle = N.bgDeep; ctx.fillRect(0, 0, L.W, L.H);
    const heading = G.confirmed ? 'IN ATTESA DELL\'AVVERSARIO' + dots() : G.messageTimer > 0 ? G.message : ready() ? 'FLOTTA PRONTA: CONFERMA' : 'POSIZIONA LE TUE NAVI';
    text(heading, L.mode === 'wide' ? 230 : L.W / 2, P.titleY, G.confirmed || G.messageTimer > 0 ? N.warn : N.cyan, 12, { max: L.mode === 'wide' ? 430 : L.W - 24 });
    drawBoard('own', P.grid, G.playerBoard, G.playerShips);
    if (!G.confirmed && !ready()) drawGhost(P.grid, G.shipIndex, SHIP_DEFS[G.shipIndex].size, G.horizontal, canPlaceNext);

    panel({ x: D.x - 4, y: D.y - 4, w: D.w + 8, h: D.h + 6 }, N.pink);
    SHIP_DEFS.forEach(({ name, size }, i) => {
      const y = D.y + i * P.row, placed = i < G.shipIndex, current = i === G.shipIndex;
      const color = current ? N.lime : placed ? N.cyan : 'rgba(200,200,220,0.75)';
      small((placed ? '✓ ' : current ? '▶ ' : '  ') + name.toUpperCase(), D.x + 6, y + P.row / 2 + 6, color, { align: 'left', size: 19, max: D.w - 150 });
      ctx.globalAlpha = placed ? 0.35 : 1; ctx.drawImage(shipCanvases.h[i], D.x + D.w - 136, y + P.row / 2 - 13); ctx.globalAlpha = 1;
    });
    button(P.rotate, G.horizontal ? 'RUOTA: ORIZ.' : 'RUOTA: VERT.', { color: N.amber, off: G.confirmed || ready() });
    button(P.undo, 'ANNULLA', { color: N.err, off: G.confirmed || !G.shipIndex });
    button(P.random, 'CASUALE', { off: G.confirmed });
    button(P.confirm, 'CONFERMA', { color: N.lime, off: G.confirmed || !ready(), sel: ready() && !G.confirmed });
    backButton(P.back);
    if (L.mode === 'desk') {
      small('CLIC: POSIZIONA · R O TASTO DESTRO: RUOTA', L.W - 168, 530, 'rgba(200,180,255,0.95)', { max: 312 });
      small('Z: ANNULLA · FRECCE + INVIO: DA TASTIERA', L.W - 168, 552, 'rgba(200,180,255,0.95)', { max: 312 });
    }
  },
  tap(x, y) {
    const P = L.place;
    if (inRect(x, y, P.back)) goMenu();
    else if (inRect(x, y, P.rotate)) { if (!ready()) rotate(); }
    else if (inRect(x, y, P.undo)) undo();
    else if (inRect(x, y, P.random)) randomize();
    else if (inRect(x, y, P.confirm)) confirmFleet();
    else { const cell = gridCell({ x, y }, P.grid); if (cell) placeNext(cell.row, cell.col); }
  },
  key(key) {
    if (moveCursor(key)) return;
    if (key === 'r' || key === 'R') rotate();
    else if (key === 'z' || key === 'Z') undo();
    else if (key === 'c' || key === 'C') randomize();
    else if (key === 'Escape') goMenu();
    else if (key === 'Enter') { if (ready()) confirmFleet(); else if (G.cursor) placeNext(G.cursor.row, G.cursor.col); }
  },
};
