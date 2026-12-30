import { S, SHIP_DEFS } from './constants.js';
import { G } from './state.js';
import { loadSession, saveSession } from './storage.js';
import { createBoard } from './board.js';
import { goTo, say, showShot, resetBoards, startBattle, endGame } from './game.js';
import { sfxError } from './audio.js';

let socket = null;
let session = null; // { roomCode, token }: serve a rientrare dopo una caduta di rete o un ricaricamento
let restoring = false;

const keep = value => { session = value; saveSession(value); };
const isHorizontal = cells => cells[0].r === cells[1].r;
const enter = ({ roomCode, playerId, token }) => { G.mp.code = roomCode; G.mp.id = playerId; keep({ roomCode, token }); };

function revealShip(si, cells) {
  cells.forEach(({ r, c }) => { G.cpuBoard[r][c].ship = si; });
  G.cpuShips[si] = { ...SHIP_DEFS[si], cells, horizontal: isHorizontal(cells), hits: cells.filter(({ r, c }) => G.cpuBoard[r][c].hit).length };
}
const revealSunk = (name, cells) => revealShip(SHIP_DEFS.findIndex(d => d.name === name), cells);

function readStats(stats) {
  const me = stats[G.mp.id], op = stats[1 - G.mp.id];
  Object.assign(G.stats, { playerShots: me.shots, playerHits: me.hits, cpuShots: op.shots, cpuHits: op.hits, turns: me.shots });
}
function finish({ winner, opponentShips, stats }) {
  readStats(stats);
  opponentShips.forEach((cells, si) => revealShip(si, cells));
  endGame(winner);
}
function closed(message) {
  leaveRoom();
  G.mode = 'multi'; G.mp.status = message;
  sfxError(); goTo(S.CONNECT); openSocket();
}

function sync(state) {
  const { phase } = state, wasOver = G.scene === S.GAMEOVER;
  Object.assign(G.mp, { id: state.playerId, code: state.roomCode, opponent: state.opponentName, offline: false, opponentOffline: !state.opponentOnline });
  if (phase === 'waiting') { goTo(S.MP_WAIT); return; }
  if (phase === 'over' && wasOver) return;
  if (phase === 'placement' && !state.ready) {
    // le navi già appoggiate restano dove sono, anche se la conferma non era arrivata
    if (G.scene === S.PLACEMENT) { G.confirmed = false; G.mp.waiting = false; return; }
    resetBoards(); goTo(S.PLACEMENT); return;
  }
  resetBoards();
  G.playerBoard = createBoard();
  G.playerShips = state.myShips.map(({ name, cells }, si) => {
    cells.forEach(({ r, c }) => { G.playerBoard[r][c].ship = si; });
    return { name, size: cells.length, cells, horizontal: isHorizontal(cells), hits: 0 };
  });
  G.shipIndex = SHIP_DEFS.length; G.confirmed = true;
  state.enemyShots.forEach(({ r, c, hit }) => {
    const cell = G.playerBoard[r][c];
    cell.hit = true;
    if (hit) G.playerShips[cell.ship].hits++;
  });
  state.myShots.forEach(({ r, c, hit }) => { G.cpuBoard[r][c].hit = true; if (hit) G.cpuBoard[r][c].ship = 99; });
  state.sunk.forEach(({ name, cells }) => revealSunk(name, cells));
  if (phase === 'placement') { G.mp.waiting = true; goTo(S.PLACEMENT); return; }
  if (phase === 'over') { finish(state); return; }
  readStats(state.stats);
  G.mp.myTurn = state.myTurn;
  goTo(S.BATTLE); say('DI NUOVO IN LINEA!', 120);
}

const handlers = {
  connect() { if (session) socket.emit('RESUME', session); else G.mp.offline = false; },
  disconnect() { if (session) { G.mp.offline = true; G.mp.inFlight = false; } },
  connect_error() { if (!session) G.mp.status = 'Server non raggiungibile, riprovo...'; },
  STATE_SYNC(state) { restoring = false; G.mode = 'multi'; sync(state); },
  RESUME_FAILED() {
    if (restoring) { restoring = false; leaveRoom(); return; }
    closed('Partita scaduta');
  },
  ROOM_CREATED(msg) { enter(msg); G.mp.status = ''; goTo(S.MP_WAIT); },
  ROOM_JOINED(msg) { enter(msg); G.mp.opponent = msg.opponentName; },
  OPPONENT_JOINED({ opponentName }) { G.mp.opponent = opponentName; },
  PHASE_CHANGE({ phase }) {
    if (phase === 'placement') { resetBoards(); goTo(S.PLACEMENT); } else { G.mp.waiting = false; startBattle(); }
  },
  SHIPS_ACCEPTED() { G.mp.waiting = true; },
  WAITING_OPPONENT({ message }) { G.mp.status = message; },
  YOUR_TURN() { G.mp.myTurn = true; },
  ENEMY_TURN() { G.mp.myTurn = false; },
  FIRE_RESULT(shot) {
    const { row, col, result, shipName, shipCells } = shot, cell = G.cpuBoard[row][col];
    G.mp.inFlight = false;
    cell.hit = true; G.stats.playerShots++; G.stats.turns++;
    if (result !== 'miss') { G.stats.playerHits++; cell.ship = 99; } // 99: nave colpita, ancora sconosciuta
    if (result === 'sunk') revealSunk(shipName, shipCells);
    showShot(true, row, col, shot);
  },
  OPPONENT_FIRED(shot) {
    const cell = G.playerBoard[shot.row][shot.col];
    cell.hit = true; G.stats.cpuShots++;
    if (cell.ship !== null) { G.playerShips[cell.ship].hits++; G.stats.cpuHits++; }
    showShot(false, shot.row, shot.col, shot);
  },
  GAME_OVER: finish,
  REMATCH_REQUEST({ message }) { G.mp.status = message; },
  OPPONENT_OFFLINE() { G.mp.opponentOffline = true; },
  OPPONENT_BACK() { G.mp.opponentOffline = false; },
  OPPONENT_DISCONNECTED() { closed('L\'avversario ha lasciato la partita'); },
  ERROR({ message }) {
    G.mp.status = message; G.mp.inFlight = false; sfxError();
    if (G.scene === S.PLACEMENT && !G.mp.waiting) { G.confirmed = false; say(message.toUpperCase()); }
  },
};

function openSocket() {
  if (socket) return true;
  if (typeof io === 'undefined') { G.mp.status = 'Online non disponibile: ricarica con la rete attiva'; return false; }
  const s = socket = io({ forceNew: true });
  for (const [event, handler] of Object.entries(handlers)) s.on(event, (...args) => { if (s === socket) handler(...args); });
  return true;
}

export function openLobby() {
  G.mode = 'multi';
  Object.assign(G.mp, { sel: 0, status: '', input: '' });
  goTo(S.CONNECT); openSocket();
}
export function createRoom() { if (openSocket()) { G.mp.status = 'Creazione stanza...'; socket.emit('CREATE_ROOM', { playerName: 'Giocatore 1' }); } }
export function joinRoom() {
  if (G.mp.input.length === 4 && openSocket()) { G.mp.status = 'Connessione...'; socket.emit('JOIN_ROOM', { roomCode: G.mp.input, playerName: 'Giocatore 2' }); }
}
export function sendFleet() { socket.emit('PLACE_SHIPS', { ships: G.playerShips.map(({ cells }) => ({ cells })) }); }
export function fire(row, col) { G.mp.inFlight = true; socket.emit('FIRE', { row, col }); }
export function askRematch() { if (!G.mp.rematchSent) { G.mp.rematchSent = true; socket.emit('REMATCH'); } }
export function leaveRoom() {
  const s = socket;
  socket = null;
  if (s) s.disconnect(); // per il server la chiusura voluta equivale a lasciare la stanza
  keep(null);
  Object.assign(G.mp, { id: -1, code: '', opponent: '', status: '', input: '', myTurn: false, inFlight: false, waiting: false, rematchSent: false, offline: false, opponentOffline: false });
}
export function restoreSession() {
  session = loadSession();
  if (session) { restoring = true; openSocket(); }
}
