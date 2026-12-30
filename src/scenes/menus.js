import { S } from '../constants.js';
import { G } from '../state.js';
import { ctx, L, inRect } from '../layout.js';
import { settings, saveSettings, userStats } from '../storage.js';
import { goTo, goMenu, startSingle } from '../game.js';
import { openLobby } from '../net.js';
import { announce } from '../a11y.js';
import { applyVolumes, sfxClick } from '../audio.js';
import { N } from '../render/palette.js';
import { shipCanvases } from '../render/ships.js';
import { drawRetroBg, neonGlow, clearGlow, reducedMotion } from '../render/retro.js';
import { drawJet } from '../render/effects.js';
import { text, small, button, panel } from '../render/ui.js';

export const backButton = r => button(r, '< MENU', { color: N.pink, size: 10 });

export const title = {
  draw() {
    drawRetroBg();
    const t = G.sceneFrame, still = reducedMotion(), name = 'BATTAGLIA NAVALE', y = L.H * 0.31;
    if (!still) { const k = (t % 420) / 420; drawJet(-80 + k * (L.W + 260), L.H * 0.19 + Math.sin(k * Math.PI * 2) * 18, 1.5); }
    for (let i = 0; i < name.length; i++) {
      const alpha = Math.min(1, t * 0.05 - i * 0.06);
      if (alpha <= 0) continue;
      ctx.globalAlpha = alpha;
      text(name[i], L.W / 2 - 187 + i * 25, y + (still ? 0 : Math.sin(t * 0.04 + i * 0.35) * 8), N.pink, 26, { blur: 16 });
    }
    ctx.globalAlpha = 1;
    text('© GIROLAMO ARTALE', L.W / 2, y + 42, N.amber, 9);
    small('RETROWAVE EDITION', L.W / 2, y + 64, N.cyan);
    [[0, 1.2, 0.74, 0], [4, -1.5, 0.8, 0.5], [3, 0.8, 0.86, 0.3]].forEach(([si, speed, h, phase]) => {
      const span = L.W + 260, x = (((t * speed + phase * span) % span) + span) % span - 130;
      neonGlow(N.pink, 8); ctx.drawImage(shipCanvases.h[si], x, L.H * h + (still ? 0 : Math.sin(t * 0.04 + si) * 3)); clearGlow();
    });
    if (t % 50 < 34 || still) text('> TOCCA O PREMI INVIO <', L.W / 2, L.H * 0.95, N.lime, 12);
  },
  tap() { sfxClick(); goTo(S.MENU); announce('Menu'); },
  key(key) { if (key === 'Enter') this.tap(); },
};

// Elenco verticale di pulsanti: stesso comportamento con dito, mouse e frecce
function listScene({ heading, items, selKey, choose, extra = () => {}, back = null }) {
  return {
    draw() {
      drawRetroBg();
      text(heading, L.W / 2, L.titleY, N.pink, 20, { blur: 14 });
      items.forEach((item, i) => button(L.menu[i], item.n, { sub: item.d, color: item.c, sel: G[selKey] === i, size: 13 }));
      if (back) backButton(L.back);
      extra();
    },
    tap(x, y) {
      if (back && inRect(x, y, L.back)) { back(); return; }
      const i = L.menu.findIndex(r => inRect(x, y, r));
      if (i !== -1) { G[selKey] = i; sfxClick(); choose(i); }
    },
    key(key) {
      const step = { ArrowUp: -1, ArrowDown: 1 }[key];
      if (step) { G[selKey] = Math.max(0, Math.min(items.length - 1, G[selKey] + step)); sfxClick(); announce(items[G[selKey]].n); }
      if (key === 'Enter') { sfxClick(); choose(G[selKey]); }
      if (key === 'Escape' && back) back();
    },
  };
}

export const menu = listScene({
  heading: 'BATTAGLIA NAVALE', selKey: 'menuSel',
  items: [
    { n: 'GIOCATORE SINGOLO', d: 'Tu contro la CPU, 3 livelli', c: N.cyan },
    { n: 'DUE GIOCATORI', d: 'Sfida online un amico', c: N.pink },
    { n: 'IMPOSTAZIONI', d: 'Audio, schermo, vibrazione', c: N.amber },
  ],
  choose(i) { if (i === 0) goTo(S.DIFFICULTY); else if (i === 1) openLobby(); else goTo(S.SETTINGS); },
  extra() {
    const { winsSingle: w, lossesSingle: l, bestTurns } = userStats;
    if (w + l) small(`${w} VITTORIE · ${l} SCONFITTE${bestTurns != null ? ` · RECORD ${bestTurns} TURNI` : ''}`, L.W / 2, L.statsY, N.lime, { size: 20 });
    text('© GIROLAMO ARTALE', L.W / 2, L.H - 40, N.amber, 7, { blur: 4 });
    if (L.mode === 'desk') small('FRECCE: SCEGLI · INVIO: CONFERMA · ESC: INDIETRO · M: MUTO', L.W / 2, L.H - 16, 'rgba(200,180,255,0.95)');
  },
});

export const difficulty = listScene({
  heading: 'SCEGLI DIFFICOLTÀ', selKey: 'diffSel', back: goMenu,
  items: [
    { n: 'FACILE', d: 'La CPU spara a caso', c: N.lime },
    { n: 'MEDIO', d: 'La CPU insegue le navi colpite', c: N.amber },
    { n: 'DIFFICILE', d: 'La CPU calcola le probabilità', c: N.err },
  ],
  choose(i) { settings.lastDifficulty = i; saveSettings(); startSingle(); },
});

const ROWS = [
  { n: 'VOLUME', key: 'master' }, { n: 'MUSICA', key: 'music' }, { n: 'EFFETTI', key: 'sfx' },
  { n: 'AUDIO', key: 'muted', invert: true }, { n: 'SCHERMO CRT', key: 'crt' }, { n: 'VIBRAZIONE', key: 'vibration' },
];
const minus = r => ({ x: r.x + r.w - 188, y: r.y + 4, w: 60, h: r.h - 8 });
const plus = r => ({ x: r.x + r.w - 64, y: r.y + 4, w: 60, h: r.h - 8 });
function change(i, step) {
  const { n, key, invert } = ROWS[i];
  if (typeof settings[key] === 'number') settings[key] = Math.round(Math.max(0, Math.min(1, settings[key] + step * 0.1)) * 10) / 10;
  else settings[key] = !settings[key];
  G.settingsSel = i;
  saveSettings(); applyVolumes(); sfxClick();
  announce(n + ' ' + (typeof settings[key] === 'number' ? settings[key] * 100 + ' per cento' : settings[key] !== !!invert ? 'attivo' : 'spento'));
}
export const settingsScene = {
  draw() {
    drawRetroBg();
    text('IMPOSTAZIONI', L.W / 2, Math.min(L.titleY, L.settings[0].y - 30), N.pink, 18, { blur: 14 });
    ROWS.forEach(({ n, key, invert }, i) => {
      const r = L.settings[i], mid = r.y + r.h / 2 + 5, value = settings[key];
      panel(r, G.settingsSel === i ? N.lime : N.cyan);
      text(n, r.x + 16, mid, N.amber, 11, { align: 'left', blur: 0 });
      if (typeof value === 'number') {
        button(minus(r), '−', { size: 16 }); button(plus(r), '+', { size: 16 });
        text(String(Math.round(value * 10)), r.x + r.w - 96, mid, N.cyan, 14);
      } else {
        const on = value !== !!invert;
        text(on ? 'SÌ' : 'NO', r.x + r.w - 96, mid, on ? N.lime : N.err, 13, { inner: on ? N.lime : N.err });
      }
    });
    backButton(L.back);
  },
  tap(x, y) {
    if (inRect(x, y, L.back)) { goMenu(); return; }
    const i = L.settings.findIndex(r => inRect(x, y, r));
    if (i === -1) return;
    if (typeof settings[ROWS[i].key] !== 'number') change(i, 1);
    else if (inRect(x, y, minus(L.settings[i]))) change(i, -1);
    else if (inRect(x, y, plus(L.settings[i]))) change(i, 1);
  },
  key(key) {
    const step = { ArrowUp: -1, ArrowDown: 1 }[key];
    if (step) { G.settingsSel = Math.max(0, Math.min(ROWS.length - 1, G.settingsSel + step)); sfxClick(); announce(ROWS[G.settingsSel].n); }
    if (key === 'ArrowLeft') change(G.settingsSel, -1);
    if (key === 'ArrowRight' || key === 'Enter') change(G.settingsSel, 1);
    if (key === 'Escape') goMenu();
  },
};
