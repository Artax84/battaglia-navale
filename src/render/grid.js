import { G, canShoot } from '../state.js';
import { ctx, L, gridCell } from '../layout.js';
import { CELL, LBL } from '../constants.js';
import { isSunk } from '../board.js';
import { C, N } from './palette.js';
import { waterFrames } from './water.js';
import { shipCanvases } from './ships.js';
import { neonGlow, clearGlow, reducedMotion, drawJetCrosshair } from './retro.js';
import { drawEffects } from './effects.js';

const SIDE = 10 * CELL;

function cross(x, y) {
  for (const [color, width] of [[C.darkRed, 5], [C.brightRed, 2.5]]) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
    ctx.moveTo(x + 5, y + 5); ctx.lineTo(x + CELL - 5, y + CELL - 5); ctx.moveTo(x + CELL - 5, y + 5); ctx.lineTo(x + 5, y + CELL - 5); ctx.stroke();
  }
}
function fire(x, y, r, c) {
  const t = (G.frame + r * 7 + c * 3) % 30;
  if (t >= 15 || reducedMotion()) return;
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = t < 8 ? C.orange : C.yellow; ctx.fillRect(x + 8 + Math.sin(G.frame * 0.2 + c) * 3, y + 2 - t * 0.3, 4, 4);
  ctx.fillStyle = '#60606080'; ctx.fillRect(x + 12 + Math.cos(G.frame * 0.15 + r) * 2, y - t * 0.5, 6, 4);
  ctx.globalAlpha = 1;
}
function miss(x, y) {
  const cx = x + CELL / 2, cy = y + CELL / 2;
  ctx.fillStyle = C.paleBlue;
  for (const [dx, dy] of [[-5, -5], [3, -5], [-5, 3], [3, 3]]) ctx.fillRect(cx + dx, cy + dy, 2, 2);
  ctx.fillStyle = C.white; ctx.fillRect(cx - 2, cy - 2, 4, 4);
}
function drawShip(ship, si) {
  if (!ship || !ship.cells.length) return;
  const sunk = isSunk(ship), sprite = shipCanvases[(ship.horizontal ? 'h' : 'v') + (sunk ? '_sunk' : '')][si];
  const row = Math.min(...ship.cells.map(p => p.r)), col = Math.min(...ship.cells.map(p => p.c));
  ctx.globalAlpha = sunk ? 0.6 : 1; ctx.drawImage(sprite, col * CELL, row * CELL); ctx.globalAlpha = 1;
}
function drawBase(color) {
  const frame = waterFrames[Math.floor(G.frame / 10) % 8];
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SIDE, SIDE); ctx.clip();
  for (let y = 0; y < SIDE; y += 64) for (let x = 0; x < SIDE; x += 64) ctx.drawImage(frame, x, y);
  ctx.restore();
  ctx.strokeStyle = 'rgba(80,140,220,0.45)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 1; i < 10; i++) { ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, SIDE); ctx.moveTo(0, i * CELL); ctx.lineTo(SIDE, i * CELL); }
  ctx.stroke();
  neonGlow(color, 10); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(-1, -1, SIDE + 2, SIDE + 2); clearGlow();
  ctx.fillStyle = N.cyan; ctx.font = '8px "Press Start 2P", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (let i = 0; i < 10; i++) { ctx.fillText('ABCDEFGHIJ'[i], i * CELL + CELL / 2, -5); }
  ctx.font = '7px "Press Start 2P", monospace'; ctx.textAlign = 'right';
  for (let i = 0; i < 10; i++) ctx.fillText(String(i + 1), -3, i * CELL + CELL / 2 + 3);
}

// Il contenuto si disegna a misura 26 px per casella; il layout decide l'ingrandimento
function inGrid(grid, draw) {
  ctx.save(); ctx.translate(grid.x, grid.y); ctx.scale(grid.k, grid.k); ctx.translate(LBL, LBL);
  draw();
  ctx.restore();
}
const pointed = grid => G.cursor || gridCell(G.mouse, grid);

export function drawBoard(which, grid, board, ships, { color = N.cyan, reveal = true } = {}) {
  inGrid(grid, () => {
    drawBase(color);
    ships.forEach((ship, si) => { if (ship && (reveal || isSunk(ship))) drawShip(ship, si); });
    board.forEach((row, r) => row.forEach((cell, c) => {
      if (!cell.hit) return;
      if (cell.ship === null) miss(c * CELL, r * CELL);
      else { cross(c * CELL, r * CELL); fire(c * CELL, r * CELL, r, c); }
    }));
    const aim = which === 'atk' && canShoot() && pointed(grid);
    if (aim) {
      const x = aim.col * CELL, y = aim.row * CELL, tone = board[aim.row][aim.col].hit ? N.err : N.lime;
      ctx.fillStyle = 'rgba(57,255,20,0.10)'; ctx.fillRect(x, 0, CELL, SIDE); ctx.fillRect(0, y, SIDE, CELL);
      ctx.strokeStyle = tone; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, CELL - 4, CELL - 4);
      drawJetCrosshair(x + CELL / 2, y + CELL / 2, tone);
    }
  });
  ctx.save(); ctx.translate(grid.x, grid.y); ctx.scale(grid.k, grid.k); drawEffects(which); ctx.restore();
}
export function drawGhost(grid, si, size, horizontal, valid) {
  const cell = pointed(grid);
  if (!cell) return;
  inGrid(grid, () => {
    ctx.beginPath(); ctx.rect(0, 0, SIDE, SIDE); ctx.clip();
    const { row, col } = cell, ok = valid(row, col), w = horizontal ? size * CELL : CELL, h = horizontal ? CELL : size * CELL;
    ctx.globalAlpha = 0.65; ctx.drawImage(shipCanvases[horizontal ? 'h' : 'v'][si], col * CELL, row * CELL); ctx.globalAlpha = 1;
    ctx.fillStyle = ok ? 'rgba(57,255,20,0.18)' : 'rgba(255,56,96,0.35)'; ctx.fillRect(col * CELL, row * CELL, w, h);
    ctx.strokeStyle = ok ? N.lime : N.err; ctx.lineWidth = 2; ctx.strokeRect(col * CELL + 1, row * CELL + 1, w - 2, h - 2);
  });
}
