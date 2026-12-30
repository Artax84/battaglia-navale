const SIZE = 10;
const SHIP_DEFS = [
  { name: 'Portaerei', size: 5 },
  { name: 'Corazzata', size: 4 },
  { name: 'Incrociatore', size: 3 },
  { name: 'Sottomarino', size: 3 },
  { name: 'Cacciatorpediniere', size: 2 },
];

const inGrid = (r, c) => Number.isInteger(r) && Number.isInteger(c) && r >= 0 && r < SIZE && c >= 0 && c < SIZE;

function isStraightLine(cells) {
  const dr = cells[1].r - cells[0].r, dc = cells[1].c - cells[0].c;
  return Math.abs(dr) + Math.abs(dc) === 1
    && cells.every((cell, i) => cell.r === cells[0].r + dr * i && cell.c === cells[0].c + dc * i);
}

// Returns a clean copy of the fleet, or null if it breaks the rules.
// Ships may not overlap nor touch each other, not even diagonally.
function parseFleet(ships) {
  if (!Array.isArray(ships) || ships.length !== SHIP_DEFS.length) return null;
  const owner = Array.from({ length: SIZE }, () => Array(SIZE).fill(-1));
  const fleet = [];
  for (let si = 0; si < SHIP_DEFS.length; si++) {
    const cells = ships[si] && ships[si].cells;
    if (!Array.isArray(cells) || cells.length !== SHIP_DEFS[si].size) return null;
    if (!cells.every(c => c && inGrid(c.r, c.c)) || !isStraightLine(cells)) return null;
    for (const { r, c } of cells) {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (inGrid(r + dr, c + dc) && ![-1, si].includes(owner[r + dr][c + dc])) return null;
      }
    }
    for (const { r, c } of cells) owner[r][c] = si;
    fleet.push({ name: SHIP_DEFS[si].name, cells: cells.map(({ r, c }) => ({ r, c })) });
  }
  return fleet;
}

const cleanCode = s => (typeof s === 'string' ? s : '').trim().toUpperCase().slice(0, 8);
const cleanName = s => (typeof s === 'string' ? s : '').trim().replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 16);

module.exports = { SIZE, SHIP_DEFS, inGrid, parseFleet, cleanCode, cleanName };
