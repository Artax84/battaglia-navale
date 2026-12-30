import { S } from './constants.js';

export const newStats = () => ({ playerShots: 0, playerHits: 0, cpuShots: 0, cpuHits: 0, turns: 0 });

export const G = {
  scene: S.TITLE, frame: 0, sceneFrame: 0,
  menuSel: 0, diffSel: 1, settingsSel: 0,
  mode: 'single',
  playerBoard: null, cpuBoard: null, playerShips: [], cpuShips: [],
  message: '', messageTimer: 0, radio: '', radioFrame: 0,
  gameOver: false, winner: '', stats: newStats(),
  shipIndex: 0, horizontal: true, confirmed: false,
  ai: null, turn: 'player', thinkTimer: 0,
  mouse: { x: -999, y: -999 }, cursor: null,
  explosions: [], splashes: [], shake: 0, jet: -1,
  exitArmed: 0,
  mp: {
    id: -1, code: '', opponent: '', sel: 0, status: '', input: '',
    myTurn: false, inFlight: false, waiting: false, rematchSent: false,
    offline: false, opponentOffline: false,
  },
};

export function canShoot() {
  if (G.scene !== S.BATTLE || G.gameOver) return false;
  if (G.mode === 'single') return G.turn === 'player';
  return G.mp.myTurn && !G.mp.inFlight && !G.mp.offline;
}
