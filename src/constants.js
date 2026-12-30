export const S = {
  TITLE: 0, MENU: 1, DIFFICULTY: 2, PLACEMENT: 3, BATTLE: 4, GAMEOVER: 5, CONNECT: 6, MP_WAIT: 7, SETTINGS: 8,
};
export const SHIP_DEFS = [
  { name: 'Portaerei', size: 5 }, { name: 'Corazzata', size: 4 }, { name: 'Incrociatore', size: 3 },
  { name: 'Sottomarino', size: 3 }, { name: 'Cacciatorpediniere', size: 2 },
];
export const CELL = 26;           // lato di una casella prima dell'ingrandimento del layout
export const LBL = 18;            // margine per lettere e numeri
export const GRID_PX = LBL + 10 * CELL;
export const ROOM_LETTERS = 'BCDFGHJKLMNPRSTVWXYZ'; // come server/battle.js
export const coord = (row, col) => 'ABCDEFGHIJ'[col] + (row + 1);
