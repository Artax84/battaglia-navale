import { isSunk } from './board.js';

const pick = list => list[Math.floor(Math.random() * list.length)];
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

// What an opponent would legitimately see: never the ships still afloat
export function visibleState(board, ships) {
  const grid = board.map(row => row.map(cell => {
    if (!cell.hit) return 'unknown';
    if (cell.ship === null) return 'miss';
    return isSunk(ships[cell.ship]) ? 'sunk' : 'hit';
  }));
  return { grid, sizes: ships.filter(s => !isSunk(s)).map(s => s.size) };
}

const cellsWhere = (grid, test) => {
  const out = [];
  grid.forEach((row, r) => row.forEach((v, c) => { if (test(v, r, c)) out.push({ r, c }); }));
  return out;
};
const isUnknown = (grid, r, c) => !!grid[r] && grid[r][c] === 'unknown';

function medium(grid) {
  const hits = cellsWhere(grid, v => v === 'hit');
  let targets = [];
  if (hits.length === 1) {
    targets = DIRS.map(([dr, dc]) => ({ r: hits[0].r + dr, c: hits[0].c + dc }));
  } else if (hits.length > 1) {
    const a = hits[0], b = hits[hits.length - 1], dr = Math.sign(b.r - a.r), dc = Math.sign(b.c - a.c);
    targets = [{ r: a.r - dr, c: a.c - dc }, { r: b.r + dr, c: b.c + dc }];
  }
  targets = targets.filter(t => isUnknown(grid, t.r, t.c));
  if (targets.length) return pick(targets);
  return pick(cellsWhere(grid, v => v === 'unknown'));
}

function hard(grid, sizes) {
  const nearSunk = (r, c) => [-1, 0, 1].some(dr => [-1, 0, 1].some(dc => grid[r + dr] && grid[r + dr][c + dc] === 'sunk'));
  const free = grid.map((row, r) => row.map((v, c) => v === 'hit' || (v === 'unknown' && !nearSunk(r, c))));
  const openHits = cellsWhere(grid, v => v === 'hit').length;
  const score = grid.map(row => row.map(() => 0));
  for (const size of sizes) for (const [dr, dc] of [[0, 1], [1, 0]]) {
    for (let r = 0; r + dr * (size - 1) < 10; r++) for (let c = 0; c + dc * (size - 1) < 10; c++) {
      const cells = Array.from({ length: size }, (_, i) => ({ r: r + dr * i, c: c + dc * i }));
      if (!cells.every(p => free[p.r][p.c])) continue;
      if (cells.filter(p => grid[p.r][p.c] === 'hit').length < openHits) continue;
      for (const p of cells) if (grid[p.r][p.c] === 'unknown') score[p.r][p.c]++;
    }
  }
  const best = Math.max(...score.flat());
  return pick(cellsWhere(grid, (v, r, c) => v === 'unknown' && score[r][c] === best));
}

export function chooseShot(level, { grid, sizes }) {
  if (level === 2) return hard(grid, sizes);
  if (level === 1) return medium(grid);
  return pick(cellsWhere(grid, v => v === 'unknown'));
}
