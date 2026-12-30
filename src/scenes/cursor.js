import { G } from '../state.js';
import { coord } from '../constants.js';
import { announce } from '../a11y.js';

const MOVES = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
export function moveCursor(key) {
  const move = MOVES[key];
  if (!move) return false;
  const at = G.cursor;
  const wrap = v => (v + 10) % 10;
  G.cursor = at ? { row: wrap(at.row + move[0]), col: wrap(at.col + move[1]) } : { row: 0, col: 0 };
  announce(coord(G.cursor.row, G.cursor.col));
  return true;
}
