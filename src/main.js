// BATTAGLIA NAVALE — © Girolamo Artale
import { S } from './constants.js';
import { G, canShoot } from './state.js';
import { canvas, resize } from './layout.js';
import { settings } from './storage.js';
import { tick } from './game.js';
import { restoreSession } from './net.js';
import { startInput } from './input.js';
import { setPad } from './audio.js';
import { drawCRT, drawWipe } from './render/effects.js';
import { title, menu, difficulty, settingsScene } from './scenes/menus.js';
import { connect, wait, offline } from './scenes/online.js';
import { placement } from './scenes/placement.js';
import { battle, gameOver } from './scenes/battle.js';

const scenes = {
  [S.TITLE]: title, [S.MENU]: menu, [S.DIFFICULTY]: difficulty, [S.SETTINGS]: settingsScene,
  [S.CONNECT]: connect, [S.MP_WAIT]: wait, [S.PLACEMENT]: placement, [S.BATTLE]: battle, [S.GAMEOVER]: gameOver,
};
const currentScene = () => (G.mp.offline ? offline : scenes[G.scene]);

resize();
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 150));
if (window.visualViewport) visualViewport.addEventListener('resize', resize);

G.diffSel = settings.lastDifficulty;
startInput(currentScene);
restoreSession();

// Passo fisso a 60 al secondo: stessa velocità anche sugli schermi a 120 o 144 Hz
const STEP = 1000 / 60;
let last = 0, debt = 0;
function loop(now) {
  requestAnimationFrame(loop);
  debt += Math.min(now - last, 100); last = now;
  if (debt < STEP - 1) return;
  while (debt >= STEP - 1) { tick(); debt -= STEP; }
  setPad(![S.PLACEMENT, S.BATTLE].includes(G.scene));
  canvas.style.cursor = G.scene === S.BATTLE ? (canShoot() ? 'crosshair' : 'default') : G.scene === S.PLACEMENT ? 'crosshair' : 'pointer';
  scenes[G.scene].draw();
  if (G.mp.offline) offline.draw();
  drawWipe();
  drawCRT();
}
// Il canvas non aspetta i font da solo: senza attesa le prime schermate uscirebbero col carattere di sistema
Promise.allSettled(['Press Start 2P', 'VT323'].map(f => document.fonts.load(`16px "${f}"`))).then(() => requestAnimationFrame(loop));
document.addEventListener('visibilitychange', () => { if (document.hidden) setPad(false); });

window.__bn = { G }; // letto dai test nel browser
