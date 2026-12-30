const SETTINGS_KEY = 'bn.settings.v1', STATS_KEY = 'bn.stats.v1', SESSION_KEY = 'bn.session';

export const settings = { master: 0.7, music: 0.4, sfx: 0.8, muted: false, lastDifficulty: 1, crt: true, vibration: true };
export const userStats = { winsSingle: 0, lossesSingle: 0, bestTurns: null, totalShots: 0, totalHits: 0, winsMulti: 0, lossesMulti: 0 };

function read(store, key) {
  try { return JSON.parse(store().getItem(key)); } catch (e) { return null; }
}
function write(store, key, value) {
  try { value === null ? store().removeItem(key) : store().setItem(key, JSON.stringify(value)); } catch (e) { /* spazio negato: si gioca lo stesso */ }
}
const local = () => localStorage, session = () => sessionStorage;

const saved = read(local, SETTINGS_KEY) || {};
for (const k of ['master', 'music', 'sfx']) if (typeof saved[k] === 'number') settings[k] = Math.max(0, Math.min(1, saved[k]));
for (const k of ['muted', 'crt', 'vibration']) if (typeof saved[k] === 'boolean') settings[k] = saved[k];
if ([0, 1, 2].includes(saved.lastDifficulty)) settings.lastDifficulty = saved.lastDifficulty;
Object.assign(userStats, read(local, STATS_KEY));

export const saveSettings = () => write(local, SETTINGS_KEY, settings);
export const loadSession = () => read(session, SESSION_KEY);
export const saveSession = value => write(session, SESSION_KEY, value);

export function recordGameResult(mode, won, stats) {
  if (mode === 'single') {
    if (won) {
      userStats.winsSingle++;
      if (userStats.bestTurns == null || stats.turns < userStats.bestTurns) userStats.bestTurns = stats.turns;
    } else userStats.lossesSingle++;
    userStats.totalShots += stats.playerShots; userStats.totalHits += stats.playerHits;
  } else if (won) userStats.winsMulti++;
  else userStats.lossesMulti++;
  write(local, STATS_KEY, userStats);
}
