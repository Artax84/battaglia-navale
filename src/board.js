import { SHIP_DEFS } from './constants.js';

export const createBoard = () => Array.from({ length: 10 }, () => Array.from({ length: 10 }, () => ({ ship: null, hit: false })));

// Same rule as server/validation.js: ships may not overlap nor touch, not even diagonally
export function canPlace(b, r, c, size, horizontal) {
  for (let i = 0; i < size; i++) {
    const rr = horizontal ? r : r + i, cc = horizontal ? c + i : c;
    if (rr < 0 || rr >= 10 || cc < 0 || cc >= 10) return false;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const near = b[rr + dr] && b[rr + dr][cc + dc];
      if (near && near.ship !== null) return false;
    }
  }
  return true;
}
export function placeShip(b, r, c, horizontal, si) {
  const { name, size } = SHIP_DEFS[si], cells = [];
  for (let i = 0; i < size; i++) {
    const cell = horizontal ? { r, c: c + i } : { r: r + i, c };
    b[cell.r][cell.c].ship = si;
    cells.push(cell);
  }
  return { name, size, cells, horizontal, hits: 0 };
}
export function removeShip(b, si) {
  for (const row of b) for (const cell of row) if (cell.ship === si) cell.ship = null;
}
export function randomPlacement(b) {
  for (;;) {
    const ships = [];
    for (let si = 0; si < SHIP_DEFS.length; si++) {
      const spots = [];
      for (const h of [true, false]) for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
        if (canPlace(b, r, c, SHIP_DEFS[si].size, h)) spots.push([r, c, h]);
      }
      if (!spots.length) break;
      const [r, c, h] = spots[Math.floor(Math.random() * spots.length)];
      ships.push(placeShip(b, r, c, h, si));
    }
    if (ships.length === SHIP_DEFS.length) return ships;
    ships.forEach((_, si) => removeShip(b, si));
  }
}
export const isSunk = ship => ship.hits >= ship.size;
export const allSunk = ships => ships.every(isSunk);
export function fireAt(b, ships, r, c) {
  const cell = b[r][c];
  if (cell.hit) return null;
  cell.hit = true;
  if (cell.ship === null) return { result: 'miss' };
  const ship = ships[cell.ship];
  ship.hits++;
  return isSunk(ship) ? { result: 'sunk', shipName: ship.name } : { result: 'hit' };
}
