// Prova nel browser: node test/browser.js [singolo|online|telefono|offline] [cartella screenshot]
const { spawn } = require('child_process');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const [, , only, shots] = process.argv;
const PORTS = { singolo: 3511, online: 3512, telefono: 3513, offline: 3514 };
const S = { TITLE: 0, MENU: 1, DIFFICULTY: 2, PLACEMENT: 3, BATTLE: 4, GAMEOVER: 5, CONNECT: 6, MP_WAIT: 7, SETTINGS: 8 };
const VIEWS = {
  desk: { viewport: { width: 1280, height: 800 } },
  port: { viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  small: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
  wide: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
};

async function player(browser, view, url, errors) {
  const context = await browser.newContext(VIEWS[view]), page = await context.newPage();
  page.on('pageerror', e => errors.push(`${view}: ${e.message}`));
  await page.goto(url);
  await page.waitForFunction(() => window.__bn && window.__bn.G.frame > 5);
  const touch = !!VIEWS[view].hasTouch;
  const self = {
    page, context,
    get: f => page.evaluate(`(() => { const G = window.__bn.G; return (${f})(G); })()`),
    until: (f, arg) => page.waitForFunction(`(${f})(window.__bn.G, ${JSON.stringify(arg)})`, null, { timeout: 12000 }).catch(async e => {
      throw new Error(`${view}: mai vero ${f} ${JSON.stringify(arg)}; stato ${await self.get('G => JSON.stringify({ scene: G.scene, frame: G.sceneFrame, over: G.gameOver, winner: G.winner, turn: G.turn, stats: G.stats, mp: G.mp })')}\n${e.stack}`);
    }),
    scene: name => self.until('(G, s) => G.scene === s && G.sceneFrame > 1', S[name]),
    at: (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)),
    // Tocca il centro del rettangolo che il gioco sta disegnando
    async tap(path) {
      const p = await page.evaluate(async path => {
        const { L, canvas } = await import('/src/layout.js');
        const r = path.split('.').reduce((o, k) => o[k], L), b = canvas.getBoundingClientRect(), k = b.width / L.W;
        return { x: b.left + (r.x + r.w / 2) * k, y: b.top + (r.y + r.h / 2) * k, h: r.h * k, w: r.w * k };
      }, path);
      if (touch) assert.ok(p.h >= 41 && p.w >= 41, `${view}: ${path} è troppo piccolo per un dito (${p.w.toFixed(0)}x${p.h.toFixed(0)})`);
      await self.at(p.x, p.y);
    },
    async cell(grid, row, col) {
      const p = await page.evaluate(async ([grid, row, col]) => {
        const { L, canvas } = await import('/src/layout.js');
        const g = grid.split('.').reduce((o, k) => o[k], L), b = canvas.getBoundingClientRect(), k = b.width / L.W;
        return { x: b.left + (g.x + (18 + (col + 0.5) * 26) * g.k) * k, y: b.top + (g.y + (18 + (row + 0.5) * 26) * g.k) * k };
      }, [grid, row, col]);
      await self.at(p.x, p.y);
    },
    async snap(name) { if (shots) { await page.waitForTimeout(400); await page.screenshot({ path: `${shots}/${view}-${name}.png`, scale: 'css' }); } },
  };
  return self;
}
const toMenu = async p => { await p.at(200, 200); await p.scene('MENU'); };

async function single(p, level) {
  await p.tap('menu.0'); await p.scene('DIFFICULTY'); await p.snap('difficolta');
  await p.tap(`menu.${level}`); await p.scene('PLACEMENT');
  await p.cell('place.grid', 0, 0); await p.until('G => G.shipIndex === 1');
  await p.tap('place.rotate'); await p.until('G => !G.horizontal');
  await p.cell('place.grid', 0, 1); await p.page.waitForTimeout(100);
  assert.equal(await p.get('G => G.shipIndex'), 1, 'nave adiacente accettata');
  await p.cell('place.grid', 3, 4); await p.until('G => G.shipIndex === 2'); await p.snap('posizionamento');
  await p.tap('place.undo'); await p.until('G => G.shipIndex === 1');
  await p.tap('place.random'); await p.until('G => G.shipIndex === 5');
  await p.tap('place.confirm'); await p.scene('BATTLE');
  const board = await p.get('G => G.cpuBoard.map(r => r.map(c => c.ship !== null))');
  const ships = [], water = [];
  board.forEach((line, r) => line.forEach((ship, c) => (ship ? ships : water).push([r, c])));
  let n = 0;
  for (const [r, c] of [...water.slice(0, 2), ...ships]) {
    await p.until('G => G.scene !== 4 || G.turn === "player"');
    if (await p.get('G => G.scene') !== S.BATTLE) break;
    await p.cell('battle.atk', r, c);
    await p.until('(G, n) => G.stats.playerShots === n', ++n);
    if (n === 6) { await p.until('G => G.turn === "player"'); await p.snap('battaglia'); }
  }
  await p.scene('GAMEOVER'); await p.snap('fine');
  await p.tap('over.rematch'); await p.scene('PLACEMENT');
  await p.tap('place.back'); await p.scene('MENU');
}

async function fleet(p) { await p.scene('PLACEMENT'); await p.tap('place.random'); await p.tap('place.confirm'); }
async function online(a, b) {
  await a.tap('menu.1'); await a.scene('CONNECT'); await a.tap('connect.0'); await a.scene('MP_WAIT'); await a.snap('attesa');
  const code = await a.get('G => G.mp.code');
  await b.tap('menu.1'); await b.scene('CONNECT'); await b.tap('connect.1');
  await b.tap('keys.0'); await b.tap('keys.20');
  for (const ch of code) await b.tap('keys.' + 'BCDFGHJKLMNPRSTVWXYZ'.indexOf(ch));
  assert.equal(await b.get('G => G.mp.input'), code); await b.snap('codice');
  await b.tap('join'); await fleet(a); await fleet(b);
  await a.scene('BATTLE'); await b.scene('BATTLE');
  const cells = JSON.parse(await b.get('G => JSON.stringify(G.playerShips.flatMap(s => s.cells))'));
  for (let i = 0; i < cells.length; i++) {
    if (i === 3) { // B perde la rete, poi rientra
      await b.context.setOffline(true);
      await b.page.evaluate(() => window.dispatchEvent(new Event('offline')));
      await b.until('G => G.mp.offline'); await b.snap('riconnessione');
      await b.context.setOffline(false);
      await b.until('G => !G.mp.offline && G.scene === 4'); await a.until('G => !G.mp.opponentOffline');
    }
    if (i === 6) { // A ricarica la pagina
      await a.page.reload(); await a.page.waitForFunction(() => window.__bn && window.__bn.G.scene === 4);
      assert.equal(await a.get('G => G.stats.playerShots'), 6);
    }
    await a.until('G => G.mp.myTurn && !G.mp.inFlight');
    await a.cell('battle.atk', cells[i].r, cells[i].c);
    if (i === cells.length - 1) break;
    await b.until('G => G.mp.myTurn && !G.mp.inFlight');
    await b.cell('battle.atk', Math.floor(i / 10), i % 10);
  }
  await a.scene('GAMEOVER'); await b.scene('GAMEOVER');
  assert.equal(await a.get('G => G.winner'), 'player'); assert.equal(await b.get('G => G.winner'), 'cpu');
  await a.tap('over.rematch'); await b.tap('over.rematch');
  await a.scene('PLACEMENT'); await b.scene('PLACEMENT');
  await a.tap('place.back'); await b.scene('CONNECT'); await a.scene('MENU');
}

const cases = {
  async singolo(browser, url, errors) {
    await Promise.all([0, 1, 2].map(async level => { const p = await player(browser, 'desk', url, errors); if (!level) await p.snap('titolo'); await toMenu(p); await p.snap('menu'); await single(p, level); }));
    const k = await player(browser, 'desk', url, errors), press = key => k.page.keyboard.press(key);
    await press('Enter'); await k.scene('MENU'); await press('s'); await k.scene('SETTINGS'); await k.snap('impostazioni');
    await press('ArrowLeft'); await press('Escape'); await k.scene('MENU');
    await press('Enter'); await k.scene('DIFFICULTY'); await press('Enter'); await k.scene('PLACEMENT');
    await press('c'); await press('Enter'); await k.scene('BATTLE');
    await press('ArrowDown'); await press('ArrowRight'); await press('Enter'); await k.until('G => G.stats.playerShots === 1');
    await press('Escape'); await k.page.waitForTimeout(100); assert.equal(await k.get('G => G.scene'), S.BATTLE);
    await press('Escape'); await k.scene('MENU');
  },
  async online(browser, url, errors) {
    const [a, b] = await Promise.all([player(browser, 'desk', url, errors), player(browser, 'desk', url, errors)]);
    await toMenu(a); await toMenu(b); await online(a, b);
  },
  async telefono(browser, url, errors) {
    const [a, b, c, d] = await Promise.all(['port', 'wide', 'small', 'wide'].map(v => player(browser, v, url, errors)));
    await Promise.all([a, b, c, d].map(toMenu));
    for (const p of [a, b]) { await p.snap('menu'); await p.tap('menu.2'); await p.scene('SETTINGS'); await p.snap('impostazioni'); await p.tap('settings.4'); await p.tap('settings.4'); await p.tap('back'); await p.scene('MENU'); }
    await Promise.all([online(a, b), single(c, 1), single(d, 2)]);
  },
  async offline(browser, url, errors) {
    const p = await player(browser, 'port', url, errors);
    await p.page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await p.page.waitForTimeout(500); await p.context.setOffline(true);
    await p.page.reload(); await p.page.waitForFunction(() => window.__bn && window.__bn.G.frame > 5);
    await toMenu(p); await p.tap('menu.1'); await p.scene('CONNECT');
    assert.match(await p.get('G => G.mp.status'), /non disponibile/); await p.tap('back'); await p.scene('MENU');
    await single(p, 2);
  },
};

(async () => {
  const name = only || 'tutti', list = only ? [only] : Object.keys(cases);
  const results = await Promise.all(list.map(async key => {
    const port = PORTS[key] + (Number(process.env.PORT_OFFSET) || 0), server = spawn('node', ['server.js'], { cwd: __dirname + '/..', env: { ...process.env, PORT: port, DEBUG: '0' } });
    await new Promise(ok => server.stdout.once('data', ok));
    const browser = await chromium.launch(), errors = [];
    try { await cases[key](browser, `http://127.0.0.1:${port}`, errors); assert.deepEqual(errors, []); console.log('ok  ' + key); return true; }
    catch (e) { console.log('NO  ' + key + '\n' + e.stack.split('\n').slice(0, 9).join('\n'), errors); return false; }
    finally { await browser.close(); server.kill(); }
  }));
  process.exit(results.every(Boolean) ? 0 : 1);
})();
