import { SHIP_DEFS } from '../constants.js';
import { G } from '../state.js';
import { ctx, L, inRect, gridCell, gridSize } from '../layout.js';
import { shoot, goMenu, rematch } from '../game.js';
import { isSunk } from '../board.js';
import { announce } from '../a11y.js';
import { sfxClick } from '../audio.js';
import { N } from '../render/palette.js';
import { reducedMotion } from '../render/retro.js';
import { drawBoard } from '../render/grid.js';
import { drawEffects, addFirework, drawJet } from '../render/effects.js';
import { text, small, button, panel } from '../render/ui.js';
import { dots } from './online.js';
import { moveCursor } from './cursor.js';

function drawFleet({ x, y, w }, ships, heading, color, hidden) {
  text(heading, x, y, color, 9, { align: 'left', blur: 4, max: w });
  SHIP_DEFS.forEach(({ name, size }, i) => {
    const sunk = ships[i] && isSunk(ships[i]), yy = y + 18 + i * 18;
    small((sunk ? '✗ ' : '● ') + name.toUpperCase(), x, yy, sunk ? N.err : hidden ? N.text : N.lime, { align: 'left', size: 17, max: w - 62 });
    for (let k = 0; k < size; k++) {
      ctx.fillStyle = sunk || (!hidden && ships[i] && k < ships[i].hits) ? N.err : hidden ? 'rgba(220,220,240,0.6)' : N.lime;
      ctx.fillRect(x + w - 56 + k * 11, yy - 9, 8, 8);
    }
  });
}

function status() {
  if (G.mode === 'multi') {
    if (G.mp.opponentOffline) return ['AVVERSARIO SENZA RETE' + dots(), N.warn];
    return G.mp.myTurn ? ['> TOCCA A TE: SPARA!', N.lime] : ['TURNO AVVERSARIO' + dots(), N.warn];
  }
  return G.turn === 'player' ? ['> TOCCA A TE: SPARA!', N.lime] : ['IL NEMICO PENSA' + dots(), N.warn];
}

function drawField() {
  const B = L.battle;
  ctx.fillStyle = N.bgDeep; ctx.fillRect(0, 0, L.W, L.H);
  const sky = ctx.createLinearGradient(0, 0, 0, L.H * 0.3);
  sky.addColorStop(0, 'rgba(184,0,92,0.45)'); sky.addColorStop(1, 'rgba(5,1,15,0)');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, L.W, L.H * 0.3);
  ctx.save();
  if (G.shake && !reducedMotion()) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  const [turnText, turnColor] = status();
  text(turnText, B.turn.x, B.turn.y, turnColor, 13, { max: B.turn.max });
  if (G.messageTimer > 0) text(G.message, B.msg.x, B.msg.y, N.amber, 11, { max: B.msg.max, inner: N.amber });
  if (B.titles) for (const [grid, label, color] of [[B.own, 'LA TUA FLOTTA', N.cyan], [B.atk, 'MARE NEMICO', N.pink]]) {
    text(label, grid.x + gridSize(grid) / 2 + 12, grid.y, color, 9, { blur: 4 });
  }
  drawBoard('own', B.own, G.playerBoard, G.playerShips);
  drawBoard('atk', B.atk, G.cpuBoard, G.cpuShips, { color: turnColor === N.lime ? N.pink : 'rgba(255,16,240,0.45)', reveal: G.gameOver });
  drawFleet(B.ownFleet, G.playerShips, 'TUA FLOTTA', N.cyan, false);
  drawFleet(B.atkFleet, G.cpuShips, 'NEMICO', N.pink, true);
  if (G.radio) small(G.radio.slice(0, Math.floor(G.radioFrame / 1.5)), B.radio.x, B.radio.y, N.lime, { size: 20, max: B.radio.max });
  if (G.jet >= 0 && !reducedMotion()) {
    const k = G.jet / 90;
    drawJet(-60 + k * k * (L.W + 400), L.H * (0.62 - 0.4 * k), 3);
  }
  ctx.restore();
}

// Uscire chiede un secondo tocco: a metà partita un errore costerebbe caro
function exit() {
  if (G.exitArmed) { goMenu(); return; }
  G.exitArmed = 150; sfxClick(); announce('Premi ancora per abbandonare');
}

export const battle = {
  draw() {
    drawField();
    button(L.battle.exit, G.exitArmed ? 'SICURO?' : 'ESCI', { color: G.exitArmed ? N.err : N.pink, sel: !!G.exitArmed, size: 9 });
  },
  tap(x, y) {
    if (inRect(x, y, L.battle.exit)) { exit(); return; }
    const cell = gridCell({ x, y }, L.battle.atk);
    if (cell) shoot(cell.row, cell.col);
  },
  key(key) {
    if (moveCursor(key)) return;
    if (key === 'Escape') exit();
    if (key === 'Enter' && G.cursor) shoot(G.cursor.row, G.cursor.col);
  },
};

export const gameOver = {
  draw() {
    drawField();
    const O = L.over, won = G.winner === 'player', s = G.stats, rate = (hits, shots) => (shots ? Math.round(hits / shots * 100) : 0) + '%';
    ctx.fillStyle = 'rgba(5,1,15,0.8)'; ctx.fillRect(0, 0, L.W, L.H);
    if (won && G.sceneFrame % 18 === 0 && !reducedMotion()) addFirework(40 + Math.random() * (L.W - 80), 20 + Math.random() * L.H * 0.25);
    drawEffects('free');
    text(won ? '* VITTORIA *' : 'SCONFITTA', L.W / 2, O.titleY, won ? N.lime : N.err, 28, { blur: 20 });
    panel(O.panel);
    [['COLPI SPARATI', s.playerShots, N.cyan], ['PRECISIONE', rate(s.playerHits, s.playerShots), N.lime],
      ['COLPI NEMICI', s.cpuShots, N.amber], ['PRECISIONE NEMICA', rate(s.cpuHits, s.cpuShots), N.err]].forEach(([label, value, color], i) => {
      const y = O.panel.y + 44 + i * 40;
      text(label, O.panel.x + 20, y, color, 10, { align: 'left', blur: 0 });
      text(String(value), O.panel.x + O.panel.w - 20, y, color, 14, { align: 'right', inner: color });
    });
    button(O.rematch, 'RIVINCITA', { color: N.lime, off: G.mp.rematchSent, sel: !G.mp.rematchSent });
    button(O.menu, '< MENU', { color: N.pink });
    if (G.mode === 'multi') text((G.mp.opponentOffline ? 'Avversario senza rete' : G.mp.status).toUpperCase(), L.W / 2, O.statusY, N.warn, 9, { inner: N.warn });
  },
  tap(x, y) { if (inRect(x, y, L.over.rematch)) rematch(); else if (inRect(x, y, L.over.menu)) goMenu(); },
  key(key) { if (key === 'Enter') rematch(); if (key === 'Escape') goMenu(); },
};
