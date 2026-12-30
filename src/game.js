import { S, SHIP_DEFS, coord } from './constants.js';
import { G, newStats, canShoot } from './state.js';
import { settings, recordGameResult } from './storage.js';
import { createBoard, canPlace, placeShip, removeShip, randomPlacement, allSunk, fireAt } from './board.js';
import { chooseShot, visibleState } from './ai.js';
import { addExplosion, addSplash } from './render/effects.js';
import { announce } from './a11y.js';
import * as net from './net.js';
import { sfxClick, sfxPlace, sfxSplash, sfxHit, sfxSunk, sfxVictory, sfxDefeat, sfxError, sfxRadio, sfxJet } from './audio.js';

export function goTo(scene) {
  G.scene = scene; G.sceneFrame = 0; G.cursor = null; G.exitArmed = 0;
}
export function say(text, frames = 110) { G.message = text; G.messageTimer = frames; announce(text); }

const RADIO = {
  start: ['TORRE: CATAPULTA PRONTA. IL MARE È VOSTRO.', 'TORRE: VIA LIBERA. CIELO ROSSO, RADAR ACCESO.'],
  hit: ['ALA 2: FUMO A PRUA! INSISTI LÌ INTORNO.', 'TORRE: CONTATTO CONFERMATO. NON MOLLARE.', 'ALA 2: PRESO! CHE BOTTO, CAPO.'],
  miss: ['TORRE: SOLO SCHIUMA. CORREGGI LA MIRA.', 'ALA 2: ACQUA E SALE. RIPROVIAMO.', 'TORRE: NIENTE SUL RADAR.'],
  sunk: ['TORRE: UNO IN MENO SULLO SCHERMO!', 'ALA 2: COLA A PICCO! PASSAGGIO RADENTE?'],
  hurt: ['PONTE: CI HANNO PRESI! SQUADRE ANTINCENDIO!', 'PONTE: DANNI A BORDO, TENIAMO LA ROTTA.'],
  lost: ['PONTE: NAVE PERDUTA. FAGLIELA PAGARE.'],
};
function radio(kind) {
  const lines = RADIO[kind];
  G.radio = lines[Math.floor(Math.random() * lines.length)]; G.radioFrame = 0;
  sfxRadio();
}
const buzz = pattern => { if (settings.vibration && navigator.vibrate) navigator.vibrate(pattern); };

// Suono, immagine e messaggio di un colpo, uguali in singolo e online
export function showShot(mine, row, col, { result, shipName }) {
  const grid = mine ? 'atk' : 'own', name = (shipName || '').toUpperCase(), at = ' ' + coord(row, col);
  if (result === 'miss') {
    addSplash(grid, row, col); sfxSplash();
    say((mine ? 'ACQUA!' : 'IL NEMICO HA MANCATO!') + at);
    if (mine) radio('miss');
    return;
  }
  addExplosion(grid, row, col);
  const sunk = result === 'sunk';
  if (sunk) sfxSunk(); else sfxHit();
  buzz(sunk ? [60, 40, 160] : 50);
  if (mine) say(sunk ? 'AFFONDATO! ' + name : 'COLPITO!' + at);
  else say(sunk ? 'HAI PERSO: ' + name : 'TI HA COLPITO!' + at);
  radio(mine ? result : sunk ? 'lost' : 'hurt');
}

export function resetBoards() {
  Object.assign(G, {
    playerBoard: createBoard(), cpuBoard: createBoard(), playerShips: [],
    shipIndex: 0, horizontal: true, confirmed: false, gameOver: false, winner: '',
    message: '', messageTimer: 0, radio: '', explosions: [], splashes: [], shake: 0, jet: -1,
    stats: newStats(), turn: 'player', thinkTimer: 0,
  });
  G.cpuShips = G.mode === 'single' ? randomPlacement(G.cpuBoard) : SHIP_DEFS.map(d => ({ ...d, cells: [], horizontal: true, hits: 0 }));
  Object.assign(G.mp, { waiting: false, myTurn: false, inFlight: false, rematchSent: false, status: '' });
}
export function startSingle() { G.mode = 'single'; resetBoards(); goTo(S.PLACEMENT); }
export function startBattle() {
  goTo(S.BATTLE);
  G.jet = 0; sfxJet();
  say('BATTAGLIA INIZIATA!', 120); radio('start');
}
export function goMenu() {
  if (G.mode === 'multi') net.leaveRoom();
  G.mode = 'single';
  sfxClick(); goTo(S.MENU); announce('Menu');
}

// --- posizionamento ---
export function rotate() {
  if (G.confirmed) return;
  G.horizontal = !G.horizontal; sfxClick(); announce(G.horizontal ? 'Orizzontale' : 'Verticale');
}
export const canPlaceNext = (row, col) => canPlace(G.playerBoard, row, col, SHIP_DEFS[G.shipIndex].size, G.horizontal);
export function placeNext(row, col) {
  if (G.confirmed || G.shipIndex >= SHIP_DEFS.length) return;
  if (!canPlaceNext(row, col)) { sfxError(); say('QUI NO: LE NAVI NON SI TOCCANO', 90); return; }
  G.playerShips[G.shipIndex] = placeShip(G.playerBoard, row, col, G.horizontal, G.shipIndex);
  announce(SHIP_DEFS[G.shipIndex].name + ' in ' + coord(row, col));
  G.shipIndex++; sfxPlace();
}
export function undo() {
  if (G.confirmed || !G.shipIndex) return;
  G.shipIndex--;
  removeShip(G.playerBoard, G.shipIndex); G.playerShips.pop();
  sfxClick(); announce('Ricolloca ' + SHIP_DEFS[G.shipIndex].name);
}
export function randomize() {
  if (G.confirmed) return;
  G.playerBoard = createBoard(); G.playerShips = randomPlacement(G.playerBoard); G.shipIndex = SHIP_DEFS.length;
  sfxPlace(); announce('Flotta disposta a caso');
}
export function confirmFleet() {
  if (G.confirmed || G.shipIndex < SHIP_DEFS.length) return;
  G.confirmed = true; sfxClick();
  if (G.mode === 'multi') net.sendFleet(); else startBattle();
}

// --- battaglia ---
export function endGame(won) {
  G.gameOver = true; G.winner = won ? 'player' : 'cpu';
  recordGameResult(G.mode, won, G.stats);
  goTo(S.GAMEOVER);
  announce(won ? 'Vittoria! Flotta nemica affondata.' : 'Sconfitta. La tua flotta è affondata.');
  if (won) sfxVictory(); else sfxDefeat();
  buzz(won ? [80, 60, 80, 60, 200] : 300);
}
export function shoot(row, col) {
  if (!canShoot()) return;
  if (G.cpuBoard[row][col].hit) { sfxError(); return; }
  if (G.mode === 'multi') { net.fire(row, col); return; }
  const shot = fireAt(G.cpuBoard, G.cpuShips, row, col);
  G.stats.playerShots++; G.stats.turns++;
  if (shot.result !== 'miss') G.stats.playerHits++;
  showShot(true, row, col, shot);
  if (allSunk(G.cpuShips)) { endGame(true); return; }
  G.turn = 'cpu'; G.thinkTimer = 45 + Math.floor(Math.random() * 25);
}
function cpuTurn() {
  const { r, c } = chooseShot(settings.lastDifficulty, visibleState(G.playerBoard, G.playerShips));
  const shot = fireAt(G.playerBoard, G.playerShips, r, c);
  G.stats.cpuShots++;
  if (shot.result !== 'miss') G.stats.cpuHits++;
  showShot(false, r, c, shot);
  if (allSunk(G.playerShips)) endGame(false); else G.turn = 'player';
}
export function rematch() {
  sfxClick();
  if (G.mode === 'multi') net.askRematch(); else startSingle();
}
export function tick() {
  G.frame++; G.sceneFrame++; G.radioFrame++;
  if (G.messageTimer > 0) G.messageTimer--;
  if (G.shake > 0) G.shake--;
  if (G.exitArmed > 0) G.exitArmed--;
  if (G.jet >= 0 && ++G.jet > 90) G.jet = -1;
  if (G.scene === S.BATTLE && G.mode === 'single' && G.turn === 'cpu' && --G.thinkTimer <= 0) cpuTurn();
}
