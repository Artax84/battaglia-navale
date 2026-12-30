/* Test di WALL BLASTER: navigazione, mappe percorribili, passo fisso, salvataggio, offline. */
const path = require('path');
const { spawn } = require('child_process');
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const PORT = process.env.TEST_PORT || 3187, URL = `http://localhost:${PORT}/wallblaster.html`;
let fail = 0;
const ok = (c, m) => { console.log((c ? '  ok  ' : ' FAIL ') + m); if (!c) fail++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Esplora il livello con la fisica vera del gioco (nemici esclusi) e dice cosa si raggiunge
function explore([id, sel, liftOn]) {
  for (const k in AU) if (typeof AU[k] === 'function') AU[k] = () => {};
  selChar = sel; const hold = updateParts; save.done = {}; enterLevel(id); if (world.weak) breakWeak(world); // la porta dietro la parete crepata si raggiunge dopo averla rotta
  const L = world; state = 'inside'; L.foes = []; L.flood = null; const beats = L.movers.filter(m => m.kind === 'beat'), treni = L.movers.filter(m => m.kind === 'treno'), lifts = L.movers.filter(m => m.kind === 'lift'); L.movers.forEach(m => { if (m.kind === 'crumble' || m.kind === 'mobile') m.kind = 'fermo'; }); L.g = L.g.map(r => r.map(c => c === '^' ? '.' : c));
  const lift = L.movers.find(m => m.kind === 'lift'); if (lift && liftOn) lift.on = true;
  const PK = ['x','y','w','h','vx','vy','onG','onL','face','coyote','jbuf','crouch','ride','stair','swing','swingCd','jumping','safe'];
  const snap = () => ({ p: PK.map(k => P[k]), m: L.movers.map(m => [m.y, m.dir, m.wait, m.sink, m.dx, m.dy, m.x, m.t, m.off, m.warn]), s: L.swings.map(s => s.a || 0) });
  const load = o => { PK.forEach((k, i) => P[k] = o.p[i]); L.movers.forEach((m, i) => [m.y, m.dir, m.wait, m.sink, m.dx, m.dy, m.x, m.t, m.off, m.warn] = o.m[i]); L.swings.forEach((s, i) => s.a = o.s[i]); P.stun = 0; P.inv = 0; P.actT = 0; P.spd = 1.4; lives = 9; state = 'inside'; };
  const key1 = () => [Math.round(P.x / 6), Math.round(P.y / 6), P.onG ? 1 : 0, P.onL ? 1 : 0, P.crouch ? 1 : 0, Math.sign(Math.round(P.vx)), Math.round(P.vy / 1.5), P.swing ? 1 + Math.round(Math.sin(P.swing.a) * 3) + 10 * Math.sign(Math.cos(P.swing.a)) : 0, beats.some(m => Math.abs(m.x + 17 - P.x) < 75) ? beats[0].dir * (1 + Math.floor(beats[0].wait / 25)) : 0, ...lifts.map(m => m.on && P.x > m.x - 3 * T && P.x < m.x + m.w + 2 * T && P.y > m.y0 - 70 && P.y < m.y1 + 30 ? (Math.round(m.y / 12) + 100 * Math.ceil(m.wait / 16)) * m.dir : 0), ...treni.map(m => P.x > m.x0 - 40 && P.x < m.x1 + m.w + 40 && P.y < m.y0 + 20 ? (Math.round(m.x / 12) + 100 * Math.ceil(m.wait / 28)) * m.dir : 0), ...L.movers.map(m => m.kind === 'ribalta' && Math.abs(m.x + 24 - P.x) < 60 && Math.abs(m.y - P.y) < 60 ? (m.off ? 9 : Math.floor(m.t / 9)) : m.kind === 'bilico' && m.capo && Math.abs(m.x + 40 - P.x) < 110 && Math.abs(m.y0 - P.y) < 70 ? Math.round(m.sink / 6) : 0)].join();
  const acts = []; for (const h of ['', 'ArrowLeft', 'ArrowRight']) for (const v of ['', 'ArrowUp', 'ArrowDown']) for (const j of [0, 1]) acts.push([h, v, j]);
  const got = new Set(), seen = new Set(); let q = [snap()]; const s1 = q[0]; seen.add(key1()); let n = 0;
  const look = () => { if (!P.onG) return; const r = nearFix(L); if (r) { got.add((r.st ? 'folk' : 'fix') + (r.st ? L.folk : L.fix).indexOf(r)); }
    for (const [a, l] of [['fix', L.fix], ['folk', L.folk]]) l.forEach((r, i) => { if (Math.abs(r.px + 8 - P.x - P.w / 2) < 20 && Math.abs(r.py - P.y - P.h) < 14) got.add(a + i); });
    const d = nearDoor(L); if (d) got.add(d === L.exit ? 'exit' : 'door' + L.doors.indexOf(d)); };
  const want = [...L.fix.map((_, i) => 'fix' + i), ...L.folk.map((_, i) => 'folk' + i), ...L.doors.map((_, i) => 'door' + i), ...(L.exit ? ['exit'] : [])];
  while (q.length && n < 200000 && got.size < want.length) {
    const s0 = q.shift(); n++;
    for (const [h, v, j] of acts) {
      load(s0); clearKeys(); for (const k in jp) jp[k] = false;
      if (h) key[h] = true; if (v) key[v] = true; let dead = false;
      for (let f = 0; f < 8; f++) { if (j) { key.Space = true; jp.Space = f === 0; } jp.ArrowUp = false; updateMovers(L); for (const s of L.swings) s.a += s.sp; const lv = lives; updateHero(L); if (lives < lv || state !== 'inside') { dead = true; break; } }
      parts.length = 0; floats.length = 0; if (dead) continue; look();
      const pw = nearParete(L, P); if (pw && P.onG) { pw.n = 1; sfonda(L, pw); seen.clear(); s1.p = snap().p; q = [s1]; break; } // la parete di cartongesso raggiunta cade
      const m = lifts.find(m => !m.on && m.f !== undefined && got.has('fix' + m.f)); if (m) { m.on = true; seen.clear(); s1.p = snap().p; q = [s1]; break; } // il quadro raggiunto accende il suo ascensore
      const k = key1(); if (!seen.has(k)) { seen.add(k); q.push(snap()); }
    }
  }
  clearKeys(); return { missing: want.filter(w => !got.has(w)), states: n };
}

(async () => {
  const srv = spawn('node', [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT }, stdio: 'ignore' }); await sleep(900);
  const b = await pw.chromium.launch(); const errs = [];
  const maps = async () => {
    const jobs = [];
    for (const [id, lift] of [['androne', 1], ['giardino', 0], ['scala', 0]]) for (const c of [2, 4]) jobs.push([id, c, lift]);
    for (const id of ['stagno', 'nonna', 'gemelli', 'sarta', 'musicista', 'allagato', 'congelato', 'inventore', 'scatoloni', 'buio', 'orologiaio', 'stregata', 'lusso', 'mansarda', 'monolocale', 'macchine', 'ufficio', 'genio', 'tetto', 'ponteggio']) jobs.push([id, 2, 0]);
    jobs.push(['androne', 2, 0]);
    // Ogni mappa in un browser suo, quattro alla volta: sono indipendenti
    const work = async () => { for (let a; (a = jobs.shift());) { const x = await pw.chromium.launch();
      try { const p = await x.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL); await p.evaluate(() => { loop = () => {}; }); await sleep(100);
        const r = await p.evaluate(explore, a);
        if (a[0] === 'androne' && !a[2]) ok(!r.missing.includes('fix3') && r.missing.includes('exit'), 'androne: il quadro si raggiunge senza ascensore, l\'uscita no');
        else ok(!r.missing.length, `mappa ${a[0]}, personaggio ${a[1]}: tutto raggiungibile (${r.states} stati${r.missing.length ? ', mancano ' + r.missing : ''})`);
      } finally { await x.close(); } } };
    await Promise.all([work(), work(), work(), work()]);
  };
  const bosses = async () => {
    const x = await pw.chromium.launch(); try { const p = await x.newPage(); p.on('pageerror', e => errs.push('boss: ' + e.message)); await p.goto(URL); await p.evaluate(() => { loop = () => {}; }); await sleep(100);
    // boss: ognuno attacca chi sta fermo e si batte solo nel suo modo
    for (const k of Object.keys(await p.evaluate(() => BOSS_NAME))) {
      const r = await p.evaluate(k => { selDiff = 1; selChar = 0; save.up = {}; save.boss = {}; clearKeys(); const o = {};
        const run = (n, f) => { for (let i = 0; i < n; i++) { for (const q in jp) jp[q] = false; update(); if (f && f()) return true; } return false; };
        enterBoss(k); const l0 = lives; o.colpisce = run(3000, () => lives < l0);
        lives = 1; P.inv = 0; hurt(1, true); o.riparte = state === 'iover'; retryInside(); o.riparte = o.riparte && world.id === k && lives === l0 && world.boss.hp === world.boss.max;
        const b = world.boss; let g = 0; const phases = new Set();
        run(20000, () => { phases.add(bossPhase(b)); lives = l0; P.inv = 50; P.stun = 0; if (b.st === 'dead') return true;
          if (k === 'b_portiere' && b.vuln && b.inv === 0) { P.x = b.x - 5; P.y = b.y - b.h - P.h + 4; P.vy = 2; P.onG = false; P.stair = P.ride = null; }
          if (k === 'b_siepe' && b.fl >= 0 && b.n === 10) { hammers.push({ x: 9 * 16, y: FY - [20, 62, 104][b.fl], vx: 3.6, vy: -1, rot: 0, life: 90 }); }
          if (k === 'b_idraulico') { const f = world.fix.find(f => !f.done); if (f && P.actT <= 0) { P.x = f.px + 3; P.y = f.py - P.h; P.vx = P.vy = 0; P.onG = true; tryAct(world, null, true); } }
          if (k === 'b_ispettore') { const s = b.stamps.find(s => s.st === 'stuck'); if (s) { P.x = s.x - 15; P.y = FY - P.h; bossAct(world); } }
          if (k === 'b_general') { if (b.st === 'fake' && b.items.length) { P.x = b.items[0].x - 5; P.y = FY - P.h; } else if (b.vuln && b.inv === 0) { P.x = b.x - 5; P.y = b.y - b.h - P.h + 4; P.vy = 2; P.onG = false; P.stair = P.ride = null; } }
          if (k === 'b_ammin' && b.items.length) { P.x = b.items[0].x - 5; P.y = b.items[0].y - 11; }
          if (k === 'b_gatto') { P.x = b.x < 144 ? 230 : 40; P.y = FY - P.h - 60; } });
        o.sconfitto = b.st === 'dead'; o.fasi = phases.size === 3; const c0 = save.coins; run(400, () => state === 'idone'); o.premio = state === 'idone' && save.coins > c0 && save.boss[k] === 2; for (let i = 0; i < 90; i++) render(); resT = 99; onPath = false; afterResult(); o.dopo = k === 'b_general' ? state === 'finale' : state === 'map' && ROOMS[mapSel].id === k; if (k === 'b_general') { for (let i = 0; i < 40; i++) { finT += 40; run(1); render(); } finT = FIN_L + 80; key.Enter = true; update(); key.Enter = false; o.finale = state === 'map' && save.fine === 1; } return o; }, k);
      ok(Object.values(r).every(Boolean), 'boss ' + k + ' ' + JSON.stringify(r));
    }
    ok(await p.evaluate(() => { save.boss = {}; save.done = { androne: 2 }; enterRoom('androne'); const a = world.id; save.boss = { b_portiere: 2 }; enterRoom('androne'); return a === 'b_portiere' && world.id === 'androne'; }), 'boss in sospeso: la porta riporta da lui');
    } finally { await x.close(); }
  };
  const touch = async () => {
    const m = await b.newContext({ ...pw.devices['iPhone 13'] }), q = await m.newPage(), cdp = await m.newCDPSession(q); q.on('pageerror', e => errs.push('touch: ' + e.message)); await q.goto(URL); await sleep(400);
    const box = () => q.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width / 200, r.height / 356]; });
    const send = async (type, ...pts) => { const r = await box(); await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x: r[0] + x * r[2], y: r[1] + y * r[3], id })) }); };
    const tap = async (x, y) => { await send('touchStart', [x, y]); await sleep(40); await send('touchEnd'); await sleep(250); };
    const until = (f, a) => q.waitForFunction(f, a, { timeout: 9000 }).then(() => true, () => false);
    // prospetto: si gioca toccando la scena
    await q.evaluate(() => { enterFacade(1); state = 'play'; spawnObs = () => {}; lives = 3; npcs[0].x = PX + PW - 30; }); await sleep(80); const w = await q.evaluate(() => [wins[0].x + 14, wins[0].y + 20]); await tap(...w);
    ok(await until(() => winDone(wins[0])), 'tocco: un solo tocco porta alla finestra del primo piano e la ripara tutta');
    await q.evaluate(() => { enterFacade(1); state = 'play'; npcs[0].x = PX + 18; }); await sleep(80); await tap(...w); ok(await until(() => npcs[0].state === 'rescued' && !goal), 'tocco: chi sta davanti alla finestra si salva per primo'); await tap(...w); ok(await until(() => winDone(wins[0])), 'tocco: poi la stessa finestra si ripara');
    // sconfitta: un tocco riprova, il pulsante torna alla mappa
    await q.evaluate(() => { state = 'over'; overReason = ''; }); await sleep(80); await tap(100, 150); ok(await until(() => state === 'intro'), 'tocco: sconfitta, si riprova'); await q.evaluate(() => { state = 'over'; }); await sleep(80); await tap(100, 255); ok(await until(() => state === 'map'), 'tocco: sconfitta, il pulsante torna alla mappa');
    await q.evaluate(() => { save.done = { f1: 2 }; enterFacade(0); onPath = true; state = 'victory'; }); await sleep(80); await tap(100, 150); ok(await until(() => state === 'map' && ROOMS[mapSel].id === 'androne' && !mapWay.length), 'tocco: dai risultati alla mappa'); await tap(150, 254); ok(await until(() => ROOMS[mapSel].id === 'shop' && !mapWay.length), 'tocco: sulla mappa si va dove si tocca'); await tap(150, 254); ok(await until(() => state === 'shop'), 'tocco: secondo tocco, si entra in negozio'); await tap(100, 331); ok(await until(() => state === 'map'), 'tocco: dal negozio si torna alla mappa'); await tap(150, 340); ok(await until(() => state === 'inside' && world.id === 'scala'), 'tocco: dalla mappa alla scala'); await q.evaluate(() => { openMap('androne'); }); await sleep(400); await tap(50, 340); ok(await until(() => state === 'porta'), 'tocco: si apre il portone'); await sleep(400); await tap(100, 150); ok(await until(() => state === 'inside' && world.id === 'androne'), 'tocco: un tocco salta la scena'); await q.evaluate(() => { enterFacade(1); state = 'play'; }); await sleep(80);
    await q.evaluate(() => { P.x = 90; P.y = 268; P.vx = P.vy = 0; P.onL = false; }); await sleep(60); await send('touchStart', [170, 320]); await sleep(450); const x1 = await q.evaluate(() => P.x); await send('touchMove', [20, 320]); await sleep(400); const x2 = await q.evaluate(() => P.x); await send('touchEnd'); await sleep(150); const x3 = await q.evaluate(() => P.x); await sleep(150);
    ok(x1 > 105 && x2 < x1 - 8 && Math.abs(await q.evaluate(() => P.x) - x3) < 2, 'tocco: segue il dito e si ferma quando lo alzi ' + [x1, x2, x3].map(Math.round));
    await send('touchStart', [100, 320]); await sleep(20); await send('touchMove', [100, 285]); const up = await until(() => P.vy < -1 && !P.onL); await send('touchEnd'); ok(up, 'tocco: dito in su, salta'); await sleep(900);
    await send('touchStart', [180, 320]); await sleep(250); await send('touchStart', [180, 320], [40, 200]); const j2 = await until(() => P.vy < -1); await send('touchEnd', [180, 320]); await send('touchEnd'); ok(j2, 'tocco: un secondo dito fa saltare mentre si corre');
    // dentro: porte, pausa, scelta dei comandi
    // (la prima porta è mezza fuori schermo: si tocca la parte visibile)
    await q.evaluate(() => { save.done.f1 = 2; enterHub(); }); await sleep(120); const d = await q.evaluate(() => [Math.max(5, world.doors[0].x - cam.x), world.doors[0].y - 20 - cam.y]); await tap(...d); ok(await until(() => world.id === 'androne'), 'tocco: la porta toccata si apre');
    await tap(100, 12); ok(await q.evaluate(() => state) === 'pause', 'tocco: pausa dalla barra in alto'); await tap(100, 258); ok(await q.evaluate(() => state === 'pause' && padOn && JSON.parse(localStorage.getItem('wb.settings.v1')).pad), 'tocco: dalla pausa si torna al joypad'); await tap(100, 130);
    const xa = await q.evaluate(() => P.x); await send('touchStart', [81, 323]); await sleep(400); await send('touchEnd'); ok(await q.evaluate(() => P.x) > xa + 8, 'joypad: funziona ancora'); await tap(100, 12); await tap(100, 258); ok(!(await q.evaluate(() => padOn)), 'tocco: di nuovo tocco diretto'); await tap(100, 168); const fine = await q.evaluate(() => state + world.id); ok(fine === 'mapandrone', 'tocco: torna alla mappa ' + fine);
    // tutto il gioco a tocchi: cinque prospetti, porte, riparazioni, salvataggi e uscite
    const all = await q.evaluate(() => { for (const k in AU) if (typeof AU[k] === 'function') AU[k] = () => {}; const bad = [], u = update, step = () => { lives = 9; timer = 200; u(); }; update = () => {}; selDiff = 1; selChar = 0;
      for (let l = 0; l < 5; l++) { enterFacade(l); state = 'play'; step(); let n = 0; while (state === 'play' && n++ < 12000) { if (!goal) { const w = [...paints.filter(q => q.state !== 'painted'), ...wins.filter(q => !winDone(q))][n % 3 ? 0 : 1] || paints.find(q => q.state !== 'painted') || wins.find(q => !winDone(q)); tapAt(w.x + w.w / 2, w.y + w.h / 2); } step(); } if (state !== 'victory') bad.push('prospetto ' + (l + 1)); }
      for (const k in NEED) save.done[k] = 1; for (const k in BOSS_NAME) save.boss[k] = 1; const G = goTo;
      for (const s of ['androne', 'tetto']) { enterHub(); for (const d of world.doors.map(d => d.id)) { enterHub(s); step(); let hit = null; goTo = id => { hit = id; }; const o = world.doors.find(q => q.id === d); tapAt(o.x - cam.x, o.y - 20 - cam.y); for (let n = 0; n < 2500 && !hit && goal; n++) step(); step(); if (hit !== d) bad.push('porta ' + d); } } goTo = G;
      // tutti i livelli due volte: senza facoltà e con il secondo salto, che non deve confondere la guida
      for (const dj of [0, 1]) { save.fac = dj ? { genio: 1, ufficio: 1 } : {}; const b0 = bad.length;
      for (const id of INT) { enterLevel(id); world.foes = []; world.haz = []; if (world.flood) { world.flood.v = 0; world.flood.y = 99999; } step(); const all = [...world.fix, ...world.folk].sort((a, b) => a.px - b.px); const go = g => { goal = { n: 0, ...g }; mark = { x: 0, y: 0 }; for (let n = 0; n < 3000 && goal && state === 'inside'; n++) step(); };
        for (let k = 0; k < 2; k++) for (const f of all) if (!refDone(f)) go({ x: f.px + 8, y: f.py, ref: f }); for (const f of all) if (!refDone(f)) bad.push(id + ' ' + (f.t || 'condomino') + '@' + f.x); go({ x: world.exit.x * T + 8, y: world.exit.y * T, door: world.exit }); step(); if (state !== 'idone') bad.push(id + ' uscita');
        // ingressi segreti: la crepa cede toccandola, e toccando la porta ci si entra
        const sd = world.doors.find(q => q.secret); if (sd) { enterLevel(id); world.foes = []; world.haz = []; step();
          if (world.weak) { const w = world.weak[world.weak.length - 1]; go({ x: (w[0] + 3) * T, y: sd.y }); hammerCount = 2; updateCam(world, P, true); tapAt(w[0] * T + 8 - cam.x, w[1] * T + 8 - cam.y); for (let n = 0; n < 200 && !world.weakOpen; n++) step(); if (!world.weakOpen) bad.push(id + ' crepa'); }
          go({ x: sd.x, y: sd.y, door: sd }); step(); if (state !== 'idone' || detour !== sd.id) bad.push(id + ' porta segreta'); } }
        for (let i = b0; i < bad.length; i++) if (dj) bad[i] += ' (col secondo salto)'; } save.fac = {};
      update = u; return bad; }); ok(!all.length, 'tocco: tutto il gioco si raggiunge toccando ' + all.join(', '));
    await m.close();
  };
  // online: due browser veri, il secondo con schermo da telefono e ritardo di rete simulato
  const online = async () => {
    const c1 = await b.newContext({ viewport: { width: 440, height: 760 } }), c2 = await b.newContext({ ...pw.devices['iPhone 13'] }), h = await c1.newPage(), g = await c2.newPage();
    for (const [n, q] of [['ospite', g], ['chi crea', h]]) { q.on('pageerror', e => errs.push(n + ': ' + e.message)); q.on('console', m => m.type() === 'error' && errs.push(n + ': ' + m.text())); }
    const until = async (q, f, a) => q.waitForFunction(f, a, { timeout: 8000 }).then(() => true, () => false);
    const tap = async (x, y) => { const r = await g.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width / 200, r.height / 356]; }); await g.touchscreen.tap(r[0] + x * r[2], r[1] + y * r[3]); await sleep(150); };
    // l'ospite ha progressi suoi, che non devono cambiare
    await g.addInitScript(() => { if (!localStorage.getItem('wb.save.v1')) localStorage.setItem('wb.save.v1', JSON.stringify({ v: 2, done: { f1: 3 }, hard: {}, up: {}, boss: {}, coins: 77 })); });
    ok(await h.goto(URL).then(() => h.evaluate(() => { state = 'select'; kq.KeyO = true; key.KeyO = false; step(); return state === 'select' && !ONLINE; })), 'online: nascosto se non richiesto'); await Promise.all([h.goto(URL + '?online'), g.goto(URL + '?online')]); await sleep(400);
    await h.keyboard.press('Enter'); await sleep(150); await h.keyboard.press('o'); await sleep(150); ok(await h.evaluate(() => state) === 'net', 'online: menu'); await h.keyboard.press('Enter');
    ok(await until(h, () => net.view === 'wait' && net.code.length === 4), 'online: codice di 4 lettere'); const code = await h.evaluate(() => net.code);
    await tap(100, 180); await tap(169, 294); ok(await g.evaluate(() => state) === 'net', 'online: menu dal telefono'); await tap(100, 192);
    const type = async w => { for (const c of w) { const p = await g.evaluate(c => { const b = netKey(LETTERS.indexOf(c)); return [b.x + 16, b.y + 15]; }, c); await tap(...p); } };
    await type(code === 'BBBB' ? 'CCCC' : 'BBBB'); ok(await until(g, () => net.msg.includes('NON TROVATO')), 'online: codice errato rifiutato');
    await type(code); ok(await until(g, () => net.guest && state === 'select') && await until(h, () => net.host && net.peer && state === 'select'), 'online: collegati');
    ok(await h.evaluate(async code => { const s = io('/wallblaster', { forceNew: true }); const r = await new Promise(k => s.emit('join', code, k)); s.close(); return r.err; }, code) === 'busy', 'online: il terzo non entra');
    await g.evaluate(() => guestSend(['c', 4])); ok(await until(h, () => sel2 === 4) && await until(g, () => sel2 === 4), 'online: l\'ospite sceglie il personaggio');
    // ritardo di 75 ms per verso (150 andata e ritorno)
    await g.evaluate(() => { const a = netApply, s = guestSend; netApply = t => setTimeout(() => a(t), 75); guestSend = v => setTimeout(() => s(v), 75); });
    await h.evaluate(() => { save.done = {}; save.boss = {}; save.coins = 5; }); await h.keyboard.press('Enter'); ok(await until(g, () => state === 'storia' && storyT > 20), 'online: la storia si vede insieme'); await h.keyboard.press('Enter'); ok(await until(g, () => state === 'map' && mapT > 5), 'online: la mappa si vede insieme'); await sleep(300); await h.keyboard.press('Enter'); ok(await until(g, () => state === 'intro' && curLvl === 0), 'online: si parte insieme dalla facciata');
    await h.evaluate(() => { onPath = true; state = 'victory'; save.done.f1 = 3; openMap('f1', true); }); await sleep(500); await h.keyboard.press('Enter'); ok(await until(g, () => state === 'porta' && portTo === 'androne' && portT > 5), 'online: il portone si vede da tutti e due'); ok(await until(g, () => state === 'inside' && world.id === 'androne'), 'online: si entra insieme'); await h.evaluate(() => { save.done = {}; });
    await h.evaluate(() => { enterFacade(1); state = 'play'; obs = []; spawnObs = () => {}; }); ok(await until(g, () => state === 'play' && curLvl === 1 && wins.length === 3), 'online: il prospetto arriva all\'ospite');
    const x0 = await h.evaluate(() => [P1.x, P2.x]); await g.evaluate(() => { tState.right = 1; key.ArrowRight = true; }); await sleep(450); await g.evaluate(() => { tState.right = 0; key.ArrowRight = false; }); await sleep(500);
    const x1 = await h.evaluate(() => [P1.x, P2.x]), xg = await g.evaluate(() => [P1.x, P2.x]); ok(x1[1] > x0[1] + 12 && x1[0] === x0[0], 'online: i tasti dell\'ospite muovono solo G2'); ok(Math.abs(xg[1] - x1[1]) < 1.5 && Math.abs(xg[0] - x1[0]) < 1.5, 'online: stessa posizione sui due schermi ' + JSON.stringify([x1, xg]));
    await h.evaluate(() => { const w = wins[0]; Object.assign(P2, { x: w.x + 8, y: floorY(1) - 16, vx: 0, vy: 0, onG: true }); }); await sleep(250); await g.evaluate(() => { key.KeyX = true; }); await sleep(120); await g.evaluate(() => { key.KeyX = false; }); ok(await until(g, () => wins[0].state === 'framed'), 'online: l\'ospite ripara e vede il lavoro fatto');
    ok(await g.evaluate(() => save.coins === 5 && JSON.parse(localStorage.getItem('wb.save.v1')).coins === 77), 'online: i progressi salvati dell\'ospite non cambiano');
    // tutti i livelli e i boss, disegnati da entrambi
    const same = [];
    for (const id of ['scala', 'androne', 'giardino', 'stagno', 'nonna', 'gemelli', 'sarta', 'musicista', 'allagato', 'congelato', 'inventore', 'scatoloni', 'buio', 'orologiaio', 'stregata', 'lusso', 'mansarda', 'monolocale', 'macchine', 'ufficio', 'genio', 'tetto', 'ponteggio', ...await h.evaluate(() => Object.keys(BOSS_NAME))]) {
      await h.evaluate(id => { selDiff = 1; id === 'scala' ? enterHub() : BOSS_NAME[id] ? enterBoss(id) : enterLevel(id); lives = 9; heroes.forEach(q => q.inv = 9999); }, id); const a = await until(g, id => state === 'inside' && world.id === id, id); await sleep(450);
      const f = () => [world.foes.length, world.fix.length, world.boss ? world.boss.hp : 0, lives, MU.id].join(); const pos = () => [...world.foes, ...world.movers].flatMap(o => [o.tx ?? o.x, o.ty ?? o.y]); const u = await h.evaluate(f), v = await g.evaluate(f), [m, w] = await Promise.all([h.evaluate(pos), g.evaluate(pos)]); if (m.some((q, i) => Math.abs(q - w[i]) > 45)) same.push(id + ' posizioni'); if (!a || u !== v) same.push(id + ' ' + u + ' / ' + v); }
    ok(!same.length, 'online: livelli e boss uguali sui due schermi ' + same.join('; '));
    await h.evaluate(() => { enterHub(); openMap(); }); ok(await until(g, () => state === 'map' && !!mapPos), 'online: mappa'); await h.evaluate(() => { const v = ROOMS.map(r => r.id).find(k => k !== ROOMS[mapSel].id && nodeOpen(k)); walkTo(v); }); await sleep(2500); { const a = await h.evaluate(() => [mapSel, mapPos.x, mapPos.y].join()), c = await g.evaluate(() => [mapSel, mapPos.x, mapPos.y].join()); ok(a === c, 'online: sulla mappa i due vedono la stessa posizione ' + a + ' ' + c); } await h.evaluate(() => startFinale()); ok(await until(g, () => state === 'finale' && finT > 20), 'online: finale');
    const rate = await h.evaluate(async () => { enterLevel('giardino'); lives = 9; let n = 0, z = 0; const e = net.sock.emit; net.sock.emit = function (k, t) { if (k === 's') { n++; z += t.length; } return e.apply(this, arguments); }; await new Promise(r => setTimeout(r, 2000)); net.sock.emit = e; return [n / 2, Math.round(z / 2048)]; }); ok(rate[0] >= 12 && rate[1] < 200, 'online: traffico ' + rate[0] + ' messaggi/s, ' + rate[1] + ' KB/s');
    // caduta e rientro
    await g.evaluate(() => net.sock.io.engine.close()); ok(await until(h, () => state === 'pause' && !net.peer), 'online: se l\'ospite cade si va in pausa'); ok(await until(h, () => net.peer && state === 'inside') && await until(g, () => state === 'inside' && world.id === 'giardino'), 'online: l\'ospite rientra da solo');
    await g.reload(); await sleep(500); ok(await until(h, () => state === 'pause' && !net.peer), 'online: ospite uscito, pausa'); await tap(100, 180); await tap(169, 294); await tap(100, 192); await type(code); ok(await until(h, () => net.peer && state === 'inside') && await until(g, () => state === 'inside' && world.id === 'giardino'), 'online: rientro con lo stesso codice');
    await h.close(); ok(await until(g, () => state === 'net' && !net.on && net.msg.includes('CHIUSA')) && await g.evaluate(() => save.coins === 77 && save.done.f1 === 3 && heroes.length === 1), 'online: se chiude chi ha creato, l\'altro torna al menu con i suoi progressi');
    // senza server
    const q = await c1.newPage(); await q.goto('file://' + path.join(__dirname, 'wallblaster.html')); await sleep(300); ok(await q.evaluate(() => { openNet(); netCreate(); return net.msg.includes('SERVE IL SITO') && state === 'net'; }), 'online: senza sito lo spiega');
    // vecchio salvataggio, scritto prima degli sblocchi
    await q.goto(URL); await q.evaluate(() => localStorage.setItem('wb.save.v1', JSON.stringify({ done: { androne: 2, nonna: 1 }, hard: {}, up: {}, boss: {}, coins: 9 }))); await q.reload(); await sleep(300); ok(await q.evaluate(() => typeof enterHub === 'function' && isOpen('nonna') && save.done.f2 > 0 && save.coins === 9 && typeof netCreate === 'function'), 'vecchio salvataggio caricato davvero');
    await c1.close(); await c2.close();
  };
  // node test-wallblaster.js [flusso|mappe|boss|rete|tocco]: senza argomenti esegue tutto
  const only = process.argv[2];
  try {
    if (!only || only === 'mappe') await maps();
    if (!only || only === 'boss') await bosses();
    if (!only || only === 'rete') await online();
    if (!only || only === 'tocco') await touch();
    if (!only || only === 'flusso') {
    const ctx = await b.newContext({ viewport: { width: 440, height: 760 } }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    const st = () => p.evaluate(() => state + (world ? ':' + world.id : ''));
    await p.goto(URL); await sleep(500);
    await p.keyboard.press('Enter'); await sleep(200); ok((await st()).startsWith('select'), 'titolo -> scelta');
    await p.keyboard.press('Enter'); await sleep(500); ok((await st()).startsWith('storia'), 'la prima volta si racconta la storia'); await p.keyboard.press('Enter'); await sleep(500); ok(await p.evaluate(() => state === 'map' && ROOMS[mapSel].id === 'f1'), 'dopo la storia si vede la mappa'); await p.keyboard.press('Enter'); await sleep(700); ok((await st()).startsWith('intro') && await p.evaluate(() => curLvl) === 0, 'il prospetto parte dal piano terra'); await p.keyboard.press('Enter'); await sleep(200);
    await p.evaluate(() => { wins.forEach(w => w.state = 'shuttered'); paints.forEach(q => q.state = 'painted'); checkWin(); }); await sleep(200); ok(await p.evaluate(() => state === 'victory' && save.done.f1 === 3 && save.coins === 15), 'prospetto 1: stelle e monete salvate'); await p.keyboard.press('Enter'); await sleep(300);
    ok(await p.evaluate(() => state === 'map' && mapNew.includes('androne') && mapNext('f1') === 'androne'), 'dai risultati si torna alla mappa e si apre l\'androne'); await p.waitForFunction(() => ROOMS[mapSel].id === 'androne' && !mapWay.length, null, { timeout: 15000 }).catch(() => {}); ok(await p.evaluate(() => ROOMS[mapSel].id) === 'androne', 'sulla mappa si cammina da soli fino alla prossima tappa');
    await p.keyboard.press('Escape'); await sleep(200); ok(await st() === 'inside:scala' && await p.evaluate(() => fresh.join() === 'androne'), 'dalla mappa si va alla scala'); await p.keyboard.press('m'); await sleep(500); await p.keyboard.press('Enter'); await sleep(300); ok(await st() === 'porta:scala', 'facciata finita: si apre il portone'); await p.waitForFunction(() => state === 'inside' && world.id === 'androne', null, { timeout: 8000 }).catch(() => {}); ok(await st() === 'inside:androne', 'dal portone si entra nell\'androne'); await p.evaluate(() => enterHub('androne')); await p.evaluate(() => { save.coins = 0; });
    await p.evaluate(() => { P.x = world.doors[1].x - 5; }); await p.keyboard.press('x'); await sleep(200);
    ok(await st() === 'inside:scala', 'giardino chiuso all\'inizio');
    await p.evaluate(() => { P.x = world.doors[0].x - 5; }); await p.keyboard.press('x'); await sleep(300);
    ok(await st() === 'inside:androne', 'porta -> androne');
    const x0 = await p.evaluate(() => P.x); await p.keyboard.down('ArrowRight'); await sleep(400); await p.keyboard.up('ArrowRight');
    ok(await p.evaluate(() => P.x) > x0 + 15, 'il personaggio si muove');
    await p.evaluate(() => { P.x = world.fix[0].px + 3; P.vx = 0; }); await p.keyboard.press('x'); await sleep(1500);
    ok(await p.evaluate(() => world.fix[0].done), 'riparazione completata');
    await p.keyboard.press('p'); await sleep(100); ok((await st()).startsWith('pause'), 'pausa'); await p.keyboard.press('p'); await sleep(100); ok((await st()).startsWith('inside'), 'ripresa');
    // sconfitta e checkpoint
    await p.evaluate(() => { world.foes = []; world.check = [33 * 16 + 8, 21 * 16]; lives = 1; P.inv = 0; hurt(1); }); await sleep(800); ok((await st()).startsWith('iover'), 'sconfitta');
    await p.keyboard.press('Enter'); await sleep(150); ok(await p.evaluate(() => state === 'inside' && world.fix[0].done && Math.abs(P.x - 531) < 5), 'si riparte dalla bandiera con i lavori fatti');
    await p.evaluate(() => { P.x = world.exit.x * 16 + 3; P.y = world.exit.y * 16 - P.h; P.vx = 0; P.onG = true; lvCoins = 7; }); await sleep(100); await p.keyboard.press('x'); await sleep(1500);
    ok((await st()).startsWith('idone'), 'uscita -> risultati'); await p.waitForFunction(() => resT > 75, null, { timeout: 15000 }); await p.evaluate(() => { save.boss.b_portiere = 1; writeSave(); }); await p.keyboard.press('Enter'); await p.waitForFunction(() => state === 'map' && ROOMS[mapSel].id === 'giardino' && !mapWay.length, null, { timeout: 15000 }).catch(() => {}); await p.keyboard.press('Enter'); await sleep(300); ok(await st() === 'inside:giardino', 'finito l\'androne la mappa porta alla giungla'); await p.evaluate(() => enterHub('androne'));
    await p.evaluate(() => { P.x = world.doors[1].x - 5; }); await p.keyboard.press('x'); await sleep(400); ok(await st() === 'inside:giardino', 'giardino sbloccato');
    await p.reload(); await sleep(400); ok(await p.evaluate(() => save.done.androne > 0 && save.coins === 7 && save.boss), 'salvataggio dopo ricarica');
    // negozio, mappa, difficoltà
    await p.evaluate(() => { selDiff = 1; selChar = 0; save.coins = 50; enterHub(); P.x = world.doors.find(d => d.id === 'shop').x - 5; }); await p.keyboard.press('x'); await sleep(150);
    ok(await p.evaluate(() => state) === 'shop', 'la portineria apre il negozio'); await p.keyboard.press('x'); await sleep(100); await p.keyboard.press('x'); await sleep(100);
    ok(await p.evaluate(() => save.coins === 10 && save.up.vita === 1 && lives === 4), 'acquisto: una sola volta, monete scalate, vita aggiunta'); await p.keyboard.press('Escape'); await sleep(100);
    await p.keyboard.press('m'); await sleep(100); ok(await p.evaluate(() => state) === 'map', 'la mappa si apre'); await p.keyboard.press('ArrowLeft'); await sleep(400); ok(await p.evaluate(() => state === 'map' && ROOMS[mapSel].id === 'giardino' && ROOMS[mapLook].id === 'stagno'), 'tappa chiusa: non ci si arriva e si dice perché');
    await p.keyboard.press('x'); await sleep(500); ok(await st() === 'inside:giardino', 'dalla mappa si entra nella giungla');
    const df = await p.evaluate(() => { save.up = {}; const r = [0, 1, 2].map(d => { selDiff = d; enterHub(); const l = lives; enterLevel('giardino'); return [l, world.foes.length, world.flags.length, world.par]; }); selDiff = 1; return r; });
    ok(JSON.stringify(df.map(d => d[0])) === '[5,3,2]' && df[0][1] < df[1][1] && df[1][1] < df[2][1] && df[2][2] === 1 && df[0][3] > df[1][3] && df[1][3] > df[2][3], 'difficoltà (vite, nemici, bandiere, tempo): ' + JSON.stringify(df));
    ok(await p.evaluate(() => { save.up = { casco: 1 }; enterLevel('androne'); P.inv = 0; const l = lives; hurt(1); const a = lives; P.inv = 0; hurt(1); const r = a === l && lives === l - 1; save.up = {}; return r; }), 'il casco para solo il primo colpo');
    // pericoli degli appartamenti
    const hz = await p.evaluate(() => { const r = {}; selDiff = 1; selChar = 0; save.up = {};
      const at = (id, x, y) => { enterLevel(id); world.foes = []; P.x = x * 16 + 3; P.y = y * 16 - P.h; P.safe = [P.x, P.y]; P.inv = 0; };
      const until = (n, f) => { for (let i = 0; i < n; i++) { update(); if (f()) return true; } return false; };
      let l; at('nonna', 11, 19); l = lives; r.vapore = until(200, () => lives < l);
      at('buio', 11, 21); l = lives; r.cavi = until(160, () => lives < l);
      at('lusso', 9, 21); l = lives; r.laser = until(210, () => lives < l);
      at('musicista', 6, 21); l = lives; r.nota = until(400, () => lives < l);
      at('musicista', 6, 21); l = lives; key.ArrowDown = true; r.accucciato = !until(400, () => lives < l); clearKeys();
      at('allagato', 3, 49); l = lives; r.acqua = until(1500, () => lives < l) && !until(60, () => lives < l - 1);
      at('allagato', 3, 21); world.flood.y = 500; world.fix.forEach(f => { if (f.t === 'pipe') finishAct(world, f); }); const y0 = world.flood.y; until(120, () => 0); r.scende = world.flood.y > y0 + 50;
      at('buio', 28, 21); const d = f => world.dark.filter(q => q.f === f).length, d0 = [d(0), d(1), d(2)]; finishAct(world, world.fix[0]); r.luce = d0.every(n => n > 0) && d(0) === 0 && d(1) === d0[1] && d(2) === d0[2];
      at('scatoloni', 34.4, 21); P.y = 21 * 16 - P.h - 1; r.crollo = until(90, () => world.movers[0].off); r.rinasce = until(200, () => !world.movers[0].off && world.movers[0].y === 336);
      at('congelato', 6, 21); r.scivola = world.slip > 0; key.ArrowRight = true; until(60, () => 0); clearKeys(); const xs = P.x; until(40, () => 0); r.scivola = r.scivola && P.x > xs + 7 && P.x < xs + 26; at('congelato', 11.6, 21); l = lives = 9; r.ghiacciolo = until(260, () => lives < l); finishAct(world, world.fix[1]); lives = 9; r.scioglie = !world.slip && !until(300, () => lives < 9);
      at('inventore', 8, 21); const mc = world.movers.filter(m => m.kind === 'lift'); r.spenti = mc.length === 3 && !until(200, () => mc.some(m => m.on || m.y !== m.y1)); finishAct(world, world.fix[0]); r.quadro = mc[0].on && !mc[1].on && !mc[2].on && until(400, () => mc[0].y === mc[0].y0);
      r.calamita = [60, 120, 150].every(w => { at('inventore', 32, 21); world.foes = []; until(w, () => 0); goal = { n: 0, x: 47.5 * T, y: 21 * T }; lives = 9; const ok = until(1000, () => !goal); return ok && P.x > 46 * T; });
      r.pendolo = [30, 90, 150].every(w => { at('orologiaio', 28.4, 21); world.foes = []; until(w, () => 0); goal = { n: 0, x: 42 * T, y: 21 * T }; lives = 9; const ok = until(1000, () => !goal); return ok && P.x > 40 * T; });
      at('stregata', 31, 21); world.foes = []; const mo = world.movers[2], sx = () => Math.abs(spettroX(world.spettri[1]) - P.x) < 6; lives = 9; r.lampeggia = until(1000, () => mo.warn && !mo.off) && until(60, () => mo.off); r.torna = until(130, () => !mo.off); r.buono = until(1000, sx) && !until(1000, () => lives < 9);
      at('stregata', 33.6, 18.9); world.foes = []; lives = 9; r.sulMobile = until(5, () => P.ride === mo || P.ride && P.ride.kind === 'mobile') && until(1000, () => P.onG && P.y + P.h === 21 * T) && lives === 9;
      // sottotetto e terrazza: cartongesso, ribalta, contrappeso, fuggitivo
      at('mansarda', 8, 21); hammerCount = 0; r.muroChiuso = world.solid(9, 20); const mz = world.pareti[0], batti = () => { P.actT = 0; tryAct(world, null, true); }; batti(); r.toc = mz.n === 1 && !mz.done; batti(); r.sfonda = mz.done && !world.solid(9, 20) && !world.solid(9, 18) && world.solid(9, 17) && hammerCount === 0; render();
      at('mansarda', 26, 15); r.velo = world.velo[0] === 1; batti(); batti(); for (let i = 0; i < 40; i++) render(); r.velo = r.velo && world.velo[0] === 0 && world.velo[1] === 1;
      at('monolocale', 10.8, 20); const rb = world.movers[0]; let ty = 999; r.ribalta = until(10, () => P.ride === rb) && until(60, () => P.vy < -6) && rb.off > 0; until(60, () => { ty = Math.min(ty, P.y + P.h); return 0; }); r.ribalta = r.ribalta && ty < 13 * 16; r.riapre = until(80, () => !rb.off);
      at('macchine', 9.6, 19); const [bA, bB] = world.movers; until(80, () => 0); r.contrappeso = P.ride === bA && Math.abs(bA.y - bA.y0 - BIL) < 1 && Math.abs(bB.y0 - bB.y - BIL) < 1; P.x = 3 * 16; until(120, () => 0); r.contrappeso = r.contrappeso && bA.y === bA.y0 && bB.y === bB.y0; l = lives = 9; P.inv = 0; P.x = 38.3 * 16; P.y = 18 * 16; r.olio = until(90, () => lives < l);
      at('ponteggio', 3, 55); render(); const fk = world.fugaS.k; at('ponteggio', 10, 37); render(); r.fuga = fk < world.fugaS.k && world.fuga[world.fugaS.k][1] < 34;
      at('gemelli', 9.6, 16); r.letto = until(200, () => P.y + P.h < 14.6 * 16 && P.vy < 0); at('gemelli', 37, 17); const tr = world.movers.find(m => m.kind === 'treno'); r.trenino = until(500, () => tr.x === tr.x1 && P.ride === tr) && until(500, () => tr.x === tr.x0 && P.ride === tr);
      at('sarta', 13.2, 13); key.ArrowRight = true; r.tenda = until(60, () => P.stair && P.stair.slide) && until(120, () => !P.stair && P.onG && P.x > 21 * 16); clearKeys(); at('sarta', 30, 21); until(5, () => 0); P.x = 32 * 16 + 4; l = lives = 9; r.bottone = until(30, () => P.ride && P.ride.kind === 'lily') && until(200, () => lives === l - 1); until(3, () => 0); r.dopoSpilli = P.x > 26 * 16 && P.x < 31 * 16; return r; });
    for (const k in hz) ok(hz[k], 'pericolo: ' + k);
    ok(await p.evaluate(() => { let n = 0; for (let i = 0; i < 1300; i++) { if (!i) startTour(); update(); if (i % 20 === 0) render(); n += state === 'demo'; } return n > 1200 && state === 'title'; }), 'demo: visita ai livelli e ritorno al titolo');
    ok(await p.evaluate(() => { const seen = [], F = ptxt; ptxt = (t, ...a) => { seen.push(String(t)); return F(t, ...a); }; enterFacade(3); introTimer = 90; state = 'intro'; render(); state = 'play'; blockMsg = GUARDIE.msg; blockMsgT = 60; render(); overReason = 'arrested'; state = 'over'; render(); ptxt = F;
      return seen.includes('ARRIVANO GLI ISPETTORI!') && seen.includes('DAGLI ISPETTORI') && !seen.some(t => /finanza|abusiv/i.test(t)); }), 'facciata del 3° piano: ci sono gli ispettori');
    { // musica: brano giusto, pausa, volume, scheda nascosta, spartiti
      const m = await (await b.newContext()).newPage(); const bad = []; m.on('pageerror', e => bad.push(e.message)); await m.goto(URL); await sleep(300); await m.mouse.click(640, 360); await sleep(500);
      const r = await m.evaluate(async () => { const o = {}, wait = ms => new Promise(f => setTimeout(f, ms)); o.titolo = MU.id === 'titolo' && !!MU.L && AU.x.state === 'running'; const i0 = MU.i; await wait(600); o.scorre = MU.i > i0;
        loop = () => {}; save.storia = 1; save.done = { f1: 3 }; enterLevel('androne'); o.livello = MU.id === 'androne'; await wait(400); const g = MU.L; pausePrev = 'inside'; state = 'pause'; await wait(400); o.pausa = MU.L === g && MU.R.duck.gain.value < .5; togglePause(); await wait(400); o.riprende = MU.L === g && MU.R.duck.gain.value > .8;
        state = 'pause'; for (const c of ['KeyM', 'KeyN', 'KeyN']) { jp.KeyM = jp.KeyN = false; jp[c] = true; volKeys(); } jp.KeyN = false; await wait(300); const w = JSON.parse(localStorage.getItem('wb.settings.v1')); o.volume = musVol === 1 && sfxVol === 0 && w.mus === 1 && w.sfx === 0 && MU.R.sfx.gain.value < .01; o.tocco = clickVol(20, VOL_Y + 5) && musVol === 0 && !clickVol(100, 140); state = 'inside'; o.fuori = !clickVol(20, VOL_Y + 5);
        enterLevel('b_portiere'); o.boss = MU.id === 'boss' && MU.rate === 1; world.boss.hp = world.boss.max * .2; insideMusic(); o.stanco = MU.id === 'boss' && MU.rate > 1; AU.stop(); o.tace = !MU.L && !MU.id;
        o.luoghi = ['mappa', 'finale', 'facciata', 'urgenza', 'boss', 'titolo', ...Object.keys(LEVELS).filter(k => !k.startsWith('b_')).map(k => { enterLevel(k); return MU.id; })].every(k => spartito(k).ev.length > 7);
        o.spartiti = Object.values(BRANI).every(B => Object.values(B.p).every(S => { const n = S.c.split(' ').length * 16; return ['m', 'a'].every(v => !S[v] || frase(S[v]).len === n) && ['b', 'k', 's', 'h', 't'].every(v => !S[v] || S[v].length === 16); })); return o; });
      for (const k in r) ok(r[k], 'musica: ' + k); await m.reload(); await sleep(300); ok(await m.evaluate(() => musVol === 0 && sfxVol === 0) && !bad.length, 'musica: volume ricordato, nessun errore ' + bad.join()); await m.close(); }
    const codice = require('fs').readdirSync(__dirname + '/wallblaster').map(f => require('fs').readFileSync(__dirname + '/wallblaster/' + f, 'utf8')).join('\n');
    ok(!/arancin|cannol|maiolic/i.test(codice) && /ITEM\.panino=/.test(codice) && /ITEM\.ciambella=/.test(codice), 'nessun richiamo locale nei testi e negli oggetti');
    ok(await p.evaluate(() => { enterLevel('tetto'); world.foes = []; P.x = 40 * 16; P.y = 15 * 16 - P.h; lvT = 201; const x = P.x; for (let i = 0; i < 40; i++) update(); const v = P.x < x - 10; P.x = 29.5 * 16; P.y = 19 * 16; P.vy = 0; let top = 999; for (let i = 0; i < 90; i++) { update(); top = Math.min(top, P.y + P.h); } return v && top < 15 * 16; }), 'tetto: vento e panni');
    // sblocchi: si gioca tutto seguendo solo ciò che è aperto (gli uffici si aprono solo trovandone l'ingresso)
    const ub = await p.evaluate(() => { const keep = JSON.stringify(save), r = {}; save.done = {}; save.boss = {}; save.v = 2; const seq = []; r.inizio = openList().join() === 'f1';
      for (let i = 0; i < 40; i++) { const n = nextOf(Object.keys(NEED)); if (!n) break; seq.push(n); save.done[n] = 1; while (pending(n)) save.boss[bossOf(n)] = 1; } r.tutto = seq.length === Object.keys(NEED).length - 2 && !seq.includes('ufficio') && !seq.includes('genio'); r.ordine = seq.indexOf('f5') > seq.indexOf('stagno') && seq.indexOf('f3') > seq.indexOf('musicista') && seq[seq.length - 1] === 'ponteggio';
      r.porte = (enterHub(), world.doors.filter(d => !['shop', 'map', 'facciata'].includes(d.id)).every(d => NEED[d.id])) && INT.every(k => world.doors.some(d => d.id === k)) && Object.keys(NEED).every(k => ROOMS.some(q => q.id === k));
      // vecchi salvataggi: nulla di già fatto si chiude, e si arriva sempre in fondo
      const old = ['androne', 'giardino', 'stagno', 'nonna', 'musicista', 'allagato', 'scatoloni', 'buio', 'lusso', 'tetto']; r.vecchi = true;
      for (let n = 0; n <= old.length; n++) for (const b of [0, 1]) { save.done = {}; save.boss = {}; delete save.v; old.slice(0, n).forEach(k => { save.done[k] = 2; if (b && BOSS_OF[k]) save.boss[BOSS_OF[k]] = 1; }); migrateSave(); if (!old.slice(0, n).every(isOpen)) r.vecchi = false; for (let i = 0; i < 40; i++) { const q = nextOf(Object.keys(NEED)); if (!q) break; save.done[q] = 1; while (pending(q)) save.boss[bossOf(q)] = 1; } if (Object.keys(NEED).some(k => !FACS[k] && pending(k))) r.vecchi = false; }
      // salvataggi di prima del sottotetto completo: niente si richiude e si continua da ciò che manca
      const full = Object.fromEntries(PATH.slice(0, PATH.indexOf('f5') + 1).map(k => [k, 2])), bb = { b_portiere: 1, b_siepe: 1, b_gatto: 1, b_idraulico: 1, b_ispettore: 1 };
      r.terrazza = [[0, {}], [1, {}], [1, { b_ammin: 1 }], [1, { b_ammin: 1, b_general: 1 }]].every(([t, x]) => { save.v = 2; save.done = { ...full }; if (t) save.done.tetto = 3; save.boss = { ...bb, ...x }; const had = Object.keys(save.done), sk = Object.keys(save.boss);
        if (!had.every(isOpen) || !sk.every(bossOpen) || nextOf(PATH) !== 'mansarda' || (t && !nodeOpen('tetto'))) return false; for (let i = 0; i < 9; i++) { const q = nextOf(PATH); if (!q) break; save.done[q] = 1; if (BOSS_OF[q]) save.boss[BOSS_OF[q]] = 1; } return !nextOf(PATH) && save.boss.b_general === 1; });
      Object.keys(save).forEach(k => delete save[k]); Object.assign(save, JSON.parse(keep)); writeSave(); return r; });
    for (const k in ub) ok(ub[k], 'sblocchi: ' + k);
    // uffici: timbri in ordine, sportelli chiusi, crolli e ispezione
    const uf = await p.evaluate(() => { const keep = JSON.stringify(save), r = {}, run = (n, f) => { for (let i = 0; i < n; i++) { for (const q in jp) jp[q] = false; update(); if (f && f()) return true; } return false; };
      const at = (x, y) => Object.assign(P, { x, y: y - P.h, vx: 0, vy: 0, onG: true, onL: false, actT: 0, actRef: null, stun: 0 });
      const lev = id => { clearKeys(); selDiff = 1; setPlayers(1); enterLevel(id); world.foes = []; lives = 9; P.inv = 0; bubble = null; }; const does = f => { at(f.px + 3, f.py); bubble = null; tryAct(world, null, true); return P.actRef === f; };
      lev('ufficio'); let L = world; const [a, b] = L.fix; L.haz = []; lvT = 0; r.ordine = !does(b) && bubble.s.includes('PROTOCOLLO') && does(a); run(90, () => a.done); r.timbro = a.done && bubble.s.includes('BOLLI');
      lvT = 420 - 90 + 350; r.pausa = !does(b) && bubble.s.includes('CAFF'); render(); lvT = 420 - 90; r.apre = does(b); const door = L.exit; at(door.x * 16 + 3, door.y * 16); bubble = null; tryAct(L, door, false); r.uscita = state === 'inside' && bubble.s.includes('TIMBRI'); L.fix.forEach(f => f.done = true); tryAct(L, door, false); r.esce = state === 'idone';
      lev('ufficio'); L = world; const z = L.haz[0]; at(z.x * 16 + 3, z.y * 16); lvT = 0; let l = lives; r.pressa = run(240, () => lives < l) && hazPhase(z) === 2;
      lev('genio'); L = world; at(5 * 16, 21 * 16); lvT = 500; l = lives; r.calcinacci = run(260, () => lives < l); render();
      lev('genio'); L = world; L.check = [24 * 16, 21 * 16]; L.fix[0].done = true; L.insp.t = 30; run(40); render(); r.scade = state === 'iover'; retryInside(); r.riprova = state === 'inside' && world === L && L.insp.t > 3000 && L.fix[0].done;
      L.fix.forEach(f => { if (!f.done) { f.done = true; f.t === 'crack' && officeDone(L, f); } }); const t = L.insp.t; run(60); render(); r.agibile = L.insp.ok === 1 && L.insp.t === t && !exitShut(L);
      // chi perde più volte in un ufficio riceve aiuto, ma non in difficile né negli altri livelli
      const perde = (id, d) => { selDiff = d; enterLevel(id); return [0, 1, 2].map(() => { state = 'iover'; retryInside(); render(); return lives - maxLives(); }).join(); };
      lev('ufficio'); stuck = { id: '', n: 0 }; r.aiuto = perde('ufficio', 1) === '0,1,2' && P.shield && perde('genio', 1) === '0,1,2' && perde('ufficio', 2) === '0,0,0'; r.altroveNo = perde('nonna', 1) === '0,0,0' && perde('b_gatto', 1) === '0,0,0'; selDiff = 1;
      enterFacade(1); const t0 = timer; const f = []; for (let i = 0; i < 2; i++) { state = 'over'; key.Enter = true; update(); key.Enter = false; update(); f.push([lives - maxLives(), timer - t0].join()); } r.facciataNo = f.join(' ') === '0,0 0,0';
      clearKeys(); Object.keys(save).forEach(k => delete save[k]); Object.assign(save, JSON.parse(keep)); writeSave(); return r; });
    for (const k in uf) ok(uf[k], 'uffici: ' + k);
    // percorso unico: fuori, dentro, boss, piano dopo, fino al finale; fra una tappa e l'altra la mappa
    const pc = await p.evaluate(() => { const keep = JSON.stringify(save), r = {}, seq = [], bad = []; const go = () => { key.Enter = true; update(); key.Enter = false; update(); };
      const where = () => state === 'intro' ? FAC[curLvl] : state === 'inside' ? world.id : state;
      const passa = () => { for (let n = 0; n < 15; n++) update(); render(); go(); if (state === 'porta') for (let n = 0; n < 200 && state === 'porta'; n++) { if (n % 20 === 0) render(); update(); } };
      const wipe = o => { save.done = {}; save.boss = {}; save.hard = {}; save.trov = {}; save.v = 2; save.storia = 1; mapSeen = null; Object.assign(save, o); }; const begin = () => { clearKeys(); state = 'select'; selDiff = 1; isDemo = false; confirmSelect(); }, entra = () => { begin(); passa(); };
      let mappe = 0, porte = 0; wipe({}); setPlayers(1); begin(); for (let i = 0; i < 90 && state !== 'finale'; i++) { const w = where();
        if (state === 'map') { mappe++; for (let n = 0; n < 15; n++) update(); render(); go(); if (state === 'porta') { porte++; for (let n = 0; n < 200 && state === 'porta'; n++) { if (n % 20 === 0) render(); update(); } } if (state === 'map') { bad.push('fermo su ' + ROOMS[mapSel].id); break; } continue; } seq.push(w);
        if (state === 'intro') { state = 'play'; wins.forEach(q => q.state = 'shuttered'); paints.forEach(q => q.state = 'painted'); checkWin(); render(); if (lives !== maxLives()) bad.push(w); go(); continue; }
        if (state !== 'inside') { bad.push(w); break; } if (lives < maxLives()) bad.push('vite ' + w); lives = 1; world.boss ? finishBoss(world) : finishLevel(world); render(); resT = 99; go(); }
      r.ordine = seq.join() === 'f1,androne,b_portiere,giardino,stagno,b_siepe,f2,nonna,gemelli,sarta,musicista,b_gatto,f3,allagato,congelato,inventore,scatoloni,b_idraulico,f4,buio,orologiaio,stregata,lusso,b_ispettore,f5,mansarda,monolocale,macchine,tetto,b_ammin,ponteggio,b_general' && state === 'finale' && mappe === 32 && porte === 5 && !bad.length; if (!r.ordine) r.ordine = seq.join() + ' mappe ' + mappe + ' porte ' + porte + ' ' + bad.join();
      begin(); r.finito = state === 'map' && !mapNext(); mapSel = mapIdx('androne'); goRoom(); r.rifare = where() === 'androne'; finishLevel(world); resT = 99; const t = nextText(); go(); r.rigioca = state === 'map' && ROOMS[mapSel].id === 'androne' && t.includes('MAPPA') && !mapGoal;
      mapSel = mapIdx('b_gatto'); goRoom(); r.rivincita = where() === 'b_gatto'; leaveInside(); r.rivincita = r.rivincita && state === 'map' && ROOMS[mapSel].id === 'b_gatto';
      save.boss.b_general = 0; r.sorpresa = nodeName('b_general') === 'IL GENERAL CONTRACTOR'; save.boss.b_ammin = 0; save.done.ponteggio = 0; r.sorpresa = r.sorpresa && nodeName('b_general') === '???' && !nodeOpen('b_general'); save.boss.b_ammin = 1; save.done.ponteggio = 1;
      entra(); r.smascherato = where() === 'b_general'; save.storia = 0; begin(); r.storia = state === 'storia'; for (let n = 0; n < 900 && state === 'storia'; n++) { if (n % 15 === 0) render(); update(); } r.storia = r.storia && state === 'map' && save.storia === 1;
      wipe({ done: { f1: 2, androne: 1 } }); entra(); r.bossInSospeso = where() === 'b_portiere';
      wipe({ done: { f1: 2, androne: 1, giardino: 1, stagno: 1, f2: 1 }, boss: { b_portiere: 1, b_siepe: 1 } }); entra(); r.riprende = where() === 'nonna'; pausePrev = 'inside'; state = 'pause'; key.KeyQ = true; update(); key.KeyQ = false; update(); r.pausa = state === 'map' && ROOMS[mapSel].id === 'nonna' && !mapGoal;
      walkTo('shop'); r.cammino = mapWay.length > 8; for (let n = 0; n < 900 && mapWay.length; n++) update(); r.cammino = r.cammino && mapPos.x === nodeOf('shop').x; go(); r.negozio = state === 'shop'; key.Escape = true; update(); key.Escape = false; update(); r.negozio = r.negozio && state === 'map';
      // ogni tappa si raggiunge con le sole frecce
      for (const k in NEED) save.done[k] = 1; for (const k in BOSS_NAME) save.boss[k] = 1; save.trov = { ufficio: 1, genio: 1 }; const visti = new Set(['f1']), coda = ['f1']; while (coda.length) { const a = coda.shift(); for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) { openMap(a); key[k] = true; update(); key[k] = false; update(); const b = ROOMS[mapSel].id; if (!visti.has(b)) { visti.add(b); coda.push(b); } } } const manca = ROOMS.filter(q => !visti.has(q.id)).map(q => q.id); r.frecce = manca.length ? manca.join() : true;
      // e con un tocco, guardando il suo mondo
      const tocchi = ROOMS.filter(q => { openMap('f1'); mapPeek = q.w; for (let n = 0; n < 90; n++) update(); clickMap(q.x, mapY(q) - mapCam + MTOP); return ROOMS[mapSel].id !== q.id && state === 'map'; }).map(q => q.id); r.tocchi = tocchi.length ? tocchi.join() : true;
      // nuova partita: chiede conferma, poi riparte dal piano terra senza toccare il record
      const hi = hiScore; state = 'select'; const tasto = k => { key[k] = true; update(); key[k] = false; update(); }; tasto('KeyR'); r.nuovaChiede = askNew && !!save.done.f1; render(); tasto('Enter'); r.nuovaNo = !askNew && !!save.done.f1 && state === 'select'; tasto('KeyR'); tasto('KeyS'); r.nuovaSi = !askNew && !Object.keys(save.done).length && save.coins === 0 && hiScore === hi && mapNext() === 'f1' && !canRestart();
      wipe({ done: { f1: 2, androne: 1 }, boss: { b_portiere: 1 } }); entra(); r.giardino = where() === 'giardino'; r.mondo = !isOpen('f2'); save.boss.b_siepe = 1; r.mondo = r.mondo && isOpen('f2'); enterHub(); goTo('f2'); state = 'play'; wins.forEach(q => q.state = 'shuttered'); paints.forEach(q => q.state = 'painted'); checkWin(); r.saltato = nextAfter('f2') === 'nonna';
      r.piani = [0, 1, 2, 3, 4].every(l => { for (let k = 0; k < 12; k++) { enterFacade(l); if (![...wins, ...paints].every(o => (o.state === 'broken' || o.state === 'damaged') === (o.fl === l)) || npcs.some(n => n.fl !== Math.min(l, 3)) || npcs.length > 2) return false; } return true; });
      setPlayers(2); state = 'victory'; curLvl = 0; onPath = true; save.done = { f1: 1 }; save.boss = {}; openMap('f1', true); for (let n = 0; n < 60; n++) { update(); render(); } r.inDue = state === 'map' && heroes.length === 2; passa(); r.inDue = r.inDue && where() === 'androne' && heroes.length === 2; setPlayers(1);
      clearKeys(); Object.keys(save).forEach(k => delete save[k]); Object.assign(save, JSON.parse(keep)); writeSave(); return r; });
    for (const k in pc) ok(pc[k] === true, 'percorso: ' + k + (pc[k] === true ? '' : ' ' + pc[k]));
    // martelli: valgono contro i boss e si ricaricano, prima per il muratore; alla fine il boss lampeggia
    const mb = await p.evaluate(() => { const r = {}, run = n => { for (let i = 0; i < n; i++) { for (const q in jp) jp[q] = false; lives = 9; P.inv = 999; update(); } }; clearKeys(); setPlayers(1);
      const tira = (k, c) => { selChar = c; selDiff = 1; enterBoss(k); run(1); const b = world.boss; b.st = 'walk'; b.n = 0; P.x = b.x - 60; P.y = FY - P.h; P.face = 1; P.onG = true; hammerCount = 3; const h = b.hp; tryAct(world, null, true); run(20); return h - b.hp; };
      r.portiere = tira('b_portiere', 0) === .5; r.gatto = tira('b_gatto', 3) === .5; r.dodici = world.boss.max / HAMMER_DMG === 12;
      const ricarica = c => { selChar = c; enterBoss('b_portiere'); world.boss.st = 'walk'; hammerCount = 0; let n = 0; while (!hammerCount && n++ < 300) run(1); return n; }; const a = ricarica(0), z = ricarica(3); r.ricarica = a < z && z < 90;
      const b = world.boss, lampi = hp => { b.hp = hp; b.hf = 0; let n = 0, was = ''; for (let i = 0; i < 120; i++) { frame++; const t = bossTint(b); if (t && !was) n++; was = t; } return n; }; r.lampeggia = lampi(6) === 0 && lampi(2) > 2 && lampi(.5) > lampi(2); render(); selChar = 0; return r; });
    for (const k in mb) ok(mb[k], 'martelli ai boss: ' + k);
    // stanze dei boss: soffitto basso, inquadratura che si stringe, tocco sempre preciso
    const st2 = await p.evaluate(() => { const r = {}, run = n => { for (let i = 0; i < n; i++) { for (const q in jp) jp[q] = false; lives = 9; P.inv = 999; update(); } }; clearKeys(); setPlayers(1); selDiff = 1; selChar = 1;
      r.soffitto = ['b_portiere', 'b_gatto', 'b_idraulico', 'b_ispettore', 'b_ammin'].every(k => { enterBoss(k); const top = Math.min(...world.g.map((q, y) => q.includes('=') ? y : 99), ...world.movers.map(m => m.y / 16)); return world.ceil === (k === 'b_ammin' ? 144 : 192) && top * 16 - world.ceil >= 60; }); run(170); r.scrivania = world.id === 'b_ammin' && world.boss.y - 30 >= world.ceil;
      enterBoss('b_portiere'); run(1); const b = world.boss, put = (a, c) => { for (let i = 0; i < 150; i++) { b.st = 'tired'; b.n = 1; b.x = c; P.x = a; P.y = FY - P.h; P.vx = 0; run(1); } }; put(100, 150); r.vicino = zm.z > 1.15; render();
      r.tocco = [[20, 60], [100, 200], [190, 330]].every(([x, y]) => { const [a, c] = toWorld(x, y); return Math.abs((a - cam.x - zm.ax) * zm.z + zm.ax - x) < .01 && Math.abs((c - cam.y - zm.ay) * zm.z + zm.ay - y) < .01; });
      put(30, 250); r.lontano = zm.z === 1; for (const x of [100, 260]) { put(x, x > 180 ? 200 : 40); const f = v => (v - cam.x - zm.ax) * zm.z + zm.ax; r['inquadrati' + x] = [P.x, P.x + 10, b.x - 8, b.x + 8].every(v => f(v) >= 0 && f(v) <= W); }
      enterLevel('nonna'); r.altrove = camZ() === 1; selChar = 0; return r; });
    for (const k in st2) ok(st2[k], 'stanze dei boss: ' + k);
    // appartamenti: soffitti bassi ma mai d'intralcio, nessun oggetto murato
    const sf = await p.evaluate(() => { const r = {}; clearKeys(); setPlayers(1);
      for (const d of [0, 1, 2]) for (const id of LOW) { selDiff = d; enterLevel(id); const L = world, err = [], free = (x, y, n) => { if (L.solid(Math.floor(x), Math.floor(y))) err.push(n + ' ' + x + ',' + y); };
        for (let x = 1; x < L.w - 1; x++) { let y = 0; while (y < L.h && (L.solid(x, y) || (L.rooms || []).some(q => x >= q[0] && x < q[0] + q[2] && y >= q[1] && y < q[1] + q[3]))) y++; const top = y; while (y < L.h && L.at(x, y) === '.') y++; if (y < L.h && L.slabs.size && L.ceils.some(g => x >= g.x0 && x < g.x1) && y - top < 6) err.push('basso ' + x + ':' + (y - top)); }
        for (const c of L.coins) free(c.x / 16, c.y / 16, 'moneta'); for (const q of L.pups) free(q.x / 16, q.y / 16, 'premio'); for (const q of [...L.fix, ...L.folk, ...L.foes]) if (q.t !== 'pigeon' && q.t !== 'bat' && q.t !== 'wasp') free(q.x > L.w ? q.x / 16 : q.x, (q.y > L.h ? q.y / 16 : q.y) - .5, q.t || 'condomino'); free(P.x / 16, P.y / 16, 'eroe'); free(L.exit.x, L.exit.y - .5, 'uscita');
        r[id + ' ' + d] = err.slice(0, 4).join(' | '); }
      selDiff = 0; return r; });
    for (const k in sf) ok(!sf[k], 'soffitti ' + k + ' ' + sf[k]);
    // sportelli dei poteri: ingressi segreti, facoltà, interruttore delle stanze
    const sp = await p.evaluate(() => { const keep = JSON.stringify(save), r = {}, run = n => { for (let i = 0; i < n; i++) update(); }; clearKeys(); setPlayers(1); selDiff = 1; selChar = 0;
      const fresh = () => { save.done = { f1: 2, androne: 2, giardino: 2, stagno: 2, f2: 2 }; save.boss = { b_portiere: 1, b_siepe: 1 }; save.trov = {}; save.fac = {}; save.v = 2; }; fresh();
      r.chiuso = !isOpen('ufficio') && !isOpen('genio') && whyShut('ufficio').includes('NONNA') && whyShut('genio').includes('SCATOLONI'); save.boss.b_idraulico = 1; r.facciataLibera = isOpen('f4'); fresh();
      const door = () => world.doors.find(d => d.secret), near = () => { const d = door(); P.x = d.x - 5; P.y = d.y - P.h; P.vx = P.vy = 0; P.onG = true; };
      enterLevel('nonna'); world.foes = []; world.haz = []; onPath = true; run(3); r.nonScoperto = !world.foundNow; near(); run(2); r.scoperto = world.foundNow && save.trov.ufficio === 1 && isOpen('ufficio');
      finishLevel(world); render(); r.riga = res.sec === 1 && nextText().includes('PORTA SEGRETA') && resExtra() === 13; resT = 99; afterResult(); r.deviazione = world.id === 'ufficio' && world.via === 1 && state === 'inside'; render();
      pausePrev = 'inside'; state = 'pause'; render(); leaveInside(); r.dopo = state === 'map' && mapGoal === 'gemelli';
      enterLevel('nonna'); world.foes = []; world.haz = []; r.senzaToccarla = (finishLevel(world), detour === null); enterLevel('nonna'); world.foes = []; world.haz = []; near(); run(2); tryAct(world, nearDoor(world), true); r.uscita = state === 'idone' && detour === 'ufficio' && save.done.nonna > 0;
      resT = 99; afterResult(); world.fix.forEach(f => f.done = true); finishLevel(world); render(); r.facolta = res.fac === 'ufficio' && hasFac('ufficio') && resExtra() === 40; resT = 99; afterResult(); r.poi = state === 'map' && mapGoal === 'gemelli';
      enterLevel('ufficio'); finishLevel(world); r.unaVolta = res.fac === null;
      const tempo = () => { enterLevel('androne'); world.foes = []; const f = world.fix[0]; P.x = f.px + 3; P.y = f.py - P.h; P.onG = true; tryAct(world, null, true); return P.actMaxT; }, fuori = () => { enterFacade(0); state = 'play'; P.want = wins.find(w => winActionable(w)); tryAction(); return P.actMaxT; };
      const a1 = tempo(), b1 = fuori(); save.fac = {}; const a0 = tempo(), b0 = fuori(); r.rapidoDentro = Math.abs(a1 - a0 * .7) <= 1 && a1 < a0; r.rapidoFuori = Math.abs(b1 - b0 * .7) <= 1 && b1 < b0; state = 'inside';
      const salto = () => { enterLevel('androne'); world.foes = []; run(4); P.jbuf = 7; run(1); const su = P.vy < -2; run(16); const giu = P.vy; P.jbuf = 7; run(1); return [su, giu > -1, P.vy]; };
      const s0 = salto(); save.fac = { genio: 1 }; const s1 = salto(); r.secondoSalto = s0[0] && s0[1] && s0[2] > -1 && s1[2] < -1.5 && P.air2 === 0; run(200); r.siRicarica = P.onG && P.air2 === 1; save.fac = {};
      enterLevel('scatoloni'); world.foes = []; world.haz = []; r.murata = world.solid(51, 26) && isWeak(world, 51, 26) && !isWeak(world, 49, 26); P.x = 54 * 16; P.y = 27 * 16 - P.h; P.face = -1; P.onG = true; hammerCount = 1; run(2); tryAct(world, null, true); run(40); render();
      r.crepa = world.weakOpen && !world.solid(51, 26) && !world.solid(50, 25); near(); run(2); r.genio = world.foundNow && save.trov.genio === 1;
      save.done.genio = 1; delete save.done.ufficio; save.trov = {}; save.fac = {}; migrateOffices(); r.vecchi = hasFac('genio') && isOpen('genio') && !hasFac('ufficio') && !isOpen('ufficio');
      enterLevel('musicista'); pausePrev = 'inside'; state = 'pause'; render(); r.soffitti = !!world.ceils && world.rooms.length > 0; state = 'inside';
      enterBoss('b_portiere'); run(30); render(); r.bossBasso = world.ceil === 192 && world.id === 'b_portiere' && world.solid(5, 11);
      for (const id of ['nonna', 'scatoloni']) { enterLevel(id); const d = door(); if (world.solid(Math.floor(d.x / 16), d.y / 16 - 1) || !world.solid(Math.floor(d.x / 16), d.y / 16)) r['porta ' + id] = false; }
      Object.keys(save).forEach(k => delete save[k]); Object.assign(save, JSON.parse(keep)); writeSave(); selChar = 0; return r; });
    for (const k in sp) ok(sp[k], 'sportelli: ' + k);
    // due giocatori
    const c2 = await p.evaluate(() => { const r = {}, run = n => { for (let i = 0; i < n; i++) update(); }; clearKeys(); selChar = 0; sel2 = 3; setPlayers(2); save.done = {}; enterHub(); enterLevel('androne'); world.foes = []; world.haz = [];
      r.partenza = heroes.length === 2 && P2.w === 10 && P2.ci === 3 && P === P1;
      let a = P1.x, b = P2.x; key.ArrowRight = true; run(20); r.g1 = P1.x > a + 8 && Math.abs(P2.x - b) < 1; clearKeys(); run(10);
      a = P1.x; b = P2.x; key.KeyD = true; run(20); r.g2 = P2.x > b + 8 && Math.abs(P1.x - a) < 1; clearKeys(); run(10);
      key.KeyF = true; run(5); r.salto2 = P2.vy < 0 && P1.vy >= 0; clearKeys(); run(60); key.Space = true; run(5); r.salto1 = P1.vy < 0 && P2.vy >= 0; clearKeys(); run(60);
      hammerCount = 3; const h = hammers.length; key.KeyG = true; run(2); r.martello2 = hammerCount === 2 && hammers.length === h + 1; clearKeys(); run(5);
      const l = lives; for (const q of heroes) { q.inv = 0; use(q); hurt(1); } toP1(); r.vite = lives === l - 2; hitStop = 0; run(80);
      leader = P1; P1.x = P2.x; P2.x += 330; P2.y -= 60; let back = false; for (let i = 0; i < 140; i++) { key.ArrowRight = i % 40 < 20; key.ArrowLeft = !key.ArrowRight; update(); if (i > 40 && Math.abs(P2.x - P1.x) < 60) back = true; } clearKeys(); r.rientro = back;
      const f = world.fix[0]; f.done = false; for (const q of heroes) { Object.assign(q, { x: f.px + 3, y: f.py - q.h, onG: true, vx: 0, vy: 0, stun: 0, actT: 0, stair: null, onL: false, actRef: null }); } hitStop = 0; const n0 = score; key.KeyG = key.KeyX = true; run(2); clearKeys(); r.lavoro = heroes.filter(q => q.actRef === f).length === 1; run(200); r.riparato = f.done;
      render(); lives = 1; P2.inv = 0; use(P2); P.shield = false; hurt(1); toP1(); r.fine = state === 'iover'; retryInside(); r.riprova = state === 'inside' && heroes.length === 2 && selChar === 0;
      const st = {}; for (const id of Object.keys(LEVELS)) { enterLevel(id); let ok2 = true; for (let i = 0; i < 700 && state === 'inside'; i++) { lives = 9; key.KeyD = i % 90 < 60; key.KeyF = i % 50 < 9; key.ArrowRight = i % 110 < 70; key.Space = i % 60 < 9; key.KeyG = i % 70 === 0; update(); if (i % 100 === 0) render(); if (![P1.x, P1.y, P2.x, P2.y, cam.x].every(Number.isFinite) || P !== P1) ok2 = false; } clearKeys(); st[id] = ok2; if (state !== 'inside') state = 'inside'; }
      enterLevel('b_portiere'); Object.assign(P1, { x: 64 }); Object.assign(P2, { x: 224 }); for (let i = 0; i < 100; i++) update(); r.arena = [P1, P2].every(h => h.x > cam.x && h.x + h.w < cam.x + W) && P1.x === 64;
      r.livelli = Object.values(st).every(Boolean);
      // prospetto in due
      const F = l => { enterFacade(l); state = 'play'; obs = []; };
      F(1); r.facciata = P === P1 && P1.normH === 16 && P2.normH === 16 && P2.w === 12 && P2.x > P1.x;
      a = P1.x; b = P2.x; key.KeyD = true; run(15); r.fMuove = P2.x > b + 8 && P1.x === a; clearKeys(); run(2); key.Space = true; run(3); r.fSalta = P1.vy < 0 && P2.vy === 0; clearKeys(); run(60);
      const w0 = wins[0]; for (const q of heroes) Object.assign(q, { x: w0.x + 8, y: floorY(1) - 16, vy: 0, onG: true, actT: 0, stun: 0 }); key.KeyX = key.KeyG = true; run(2); clearKeys(); r.fLavoro = heroes.filter(q => q.actRef === w0).length === 1 && heroes.every(q => q.actT > 0); run(70); r.fRipara = w0.state === 'framed';
      obs = []; P1.inv = P2.inv = 0; const fl = lives; use(P2); hitPlayer(); toP1(); r.fColpo = lives === fl - 1 && P2.stun > 0 && P1.stun === 0;
      r.fLivelli = true; for (let l = 0; l < 5; l++) { F(l); for (let i = 0; i < 2500 && state === 'play'; i++) { lives = 9; key.KeyD = i % 200 < 90; key.KeyA = i % 200 > 110; key.KeyW = i % 300 < 60; key.KeyF = i % 50 < 5; key.KeyG = i % 60 === 0; key.ArrowLeft = i % 220 < 100; key.ArrowRight = i % 220 > 120; key.ArrowUp = i % 260 < 70; key.KeyX = i % 45 === 0; update(); if (i % 100 === 0) render(); if (P !== P1 || !Number.isFinite(P2.x + P2.y)) r.fLivelli = false; } clearKeys(); }
      F(1); lives = 1; P2.inv = 0; use(P2); hitPlayer(); toP1(); r.fFine = state === 'over'; F(0); paints.forEach(q => q.state = 'painted'); checkWin(); render(); r.fVittoria = state === 'victory';
      selChar = 0; setPlayers(1); enterHub(); a = P1.x; key.KeyD = true; run(20); r.singolo = heroes.length === 1 && P1.x > a + 8; clearKeys(); return r; });
    for (const k in c2) ok(c2[k], 'due giocatori: ' + k);
    // facciata originale
    await p.evaluate(() => enterFacade()); await sleep(300); await p.keyboard.press('Enter'); await sleep(4000);
    ok(await p.evaluate(() => (state === 'play' || state === 'intro') && P.h === 16), 'facciata: si gioca con le misure originali');
    // passo fisso
    const steps = await p.evaluate(() => { const u = update; let n = 0; update = () => n++; const r = [60, 120, 144].map(hz => { n = 0; accT = 0; for (let i = 0; i < hz * 2; i++) advance(1000 / hz); return n; }); update = u; return r; });
    ok(steps.every(s => Math.abs(s - 120) <= 2), 'stessa velocità a 60/120/144 Hz: ' + steps);
    // offline: Battaglia Navale non viene sostituita
    const o = await b.newContext(), w = await o.newPage(); await w.goto(`http://localhost:${PORT}/`); const home = await w.title(); await w.evaluate(() => navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready)); await sleep(500); await w.reload(); await w.goto(URL); await sleep(700); await w.reload(); await sleep(500);
    srv.kill(); await sleep(300); await w.goto(`http://localhost:${PORT}/`); ok(await w.title() === home, 'offline: Battaglia Navale resta "' + home + '"');
    await w.goto(URL); await sleep(400); ok(await w.evaluate(() => typeof enterHub === 'function'), 'offline: WALL BLASTER parte');
    }
    ok(!errs.length, 'nessun errore in console ' + errs.slice(0, 3).join(' | '));
  } catch (e) { fail++; console.log(' FAIL ', e.message); } finally { await b.close(); srv.kill(); }
  console.log(fail ? `\n${fail} test falliti` : '\nTutti i test superati'); process.exit(fail ? 1 : 0);
})();
