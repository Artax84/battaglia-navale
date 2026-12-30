import { S } from './constants.js';
import { G } from './state.js';
import { canvas, toLogical, inRect, L } from './layout.js';
import { rotate, goTo } from './game.js';
import { announce } from './a11y.js';
import { initAudio, audioResume, toggleMute, sfxClick } from './audio.js';

const LONG_PRESS_MS = 500;
const SHORTCUTS = { ' ': 'Enter' };

export function startInput(currentScene) {
  const wake = () => { initAudio(); audioResume(); };
  let longPress = null, start = null;
  const stopLongPress = () => { clearTimeout(longPress); longPress = null; };
  const point = e => { G.mouse = toLogical(e.clientX, e.clientY); G.cursor = null; };

  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    wake(); point(e);
    start = { ...G.mouse, scene: G.scene };
    canvas.setPointerCapture(e.pointerId);
    if (e.pointerType !== 'mouse' && G.scene === S.PLACEMENT && !inRect(start.x, start.y, L.place.rotate)) {
      longPress = setTimeout(() => { rotate(); start = null; }, LONG_PRESS_MS);
    }
  });
  canvas.addEventListener('pointermove', e => {
    if (!e.isPrimary) return;
    point(e);
    if (start && Math.hypot(G.mouse.x - start.x, G.mouse.y - start.y) > 10) stopLongPress();
  });
  // Si agisce al rilascio: col dito si può correggere la mira prima di alzarlo
  canvas.addEventListener('pointerup', e => {
    if (!e.isPrimary) return;
    stopLongPress(); point(e);
    if (start && start.scene === G.scene) currentScene().tap(G.mouse.x, G.mouse.y);
    start = null;
    if (e.pointerType !== 'mouse') G.mouse = { x: -999, y: -999 };
  });
  canvas.addEventListener('pointercancel', () => { stopLongPress(); start = null; });
  canvas.addEventListener('contextmenu', e => { e.preventDefault(); if (e.pointerType !== 'touch' && G.scene === S.PLACEMENT) rotate(); });

  function press(key) {
    wake();
    if (currentScene().key(SHORTCUTS[key] || key) === true) return;
    if (key === 'm' || key === 'M') { sfxClick(); announce(toggleMute() ? 'Audio disattivato' : 'Audio attivato'); }
    if ((key === 's' || key === 'S') && [S.TITLE, S.MENU].includes(G.scene)) { sfxClick(); goTo(S.SETTINGS); announce('Impostazioni'); }
  }
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('button')) return;
    if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
    if (e.repeat && !e.key.startsWith('Arrow')) return;
    press(e.key);
  });
  document.getElementById('a11y-controls').addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (btn) press(btn.dataset.key);
  });
}
