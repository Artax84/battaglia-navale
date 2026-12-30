const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const { Server } = require('socket.io');
const { io: connect } = require('socket.io-client');
const attachBattle = require('../server/battle');

const row = (r, n) => ({ cells: Array.from({ length: n }, (_, c) => ({ r, c })) });
const FLEET = [row(0, 5), row(2, 4), row(4, 3), row(6, 3), row(8, 2)];
const next = (s, event) => new Promise((ok, no) => {
  const timer = setTimeout(() => no(new Error('mai arrivato: ' + event)), 3000);
  s.once(event, v => { clearTimeout(timer); ok(v); });
});

async function withServer(t, options) {
  const server = http.createServer(), io = new Server(server);
  attachBattle(io, options);
  await new Promise(ok => server.listen(0, ok));
  const clients = [];
  t.after(() => { clients.forEach(c => c.disconnect()); io.close(); });
  return () => {
    const c = connect(`http://127.0.0.1:${server.address().port}`, { reconnection: false, forceNew: true });
    clients.push(c);
    return c;
  };
}
async function startBattle(client) {
  const a = client(), b = client();
  a.emit('CREATE_ROOM', {});
  const host = await next(a, 'ROOM_CREATED');
  const joined = next(b, 'ROOM_JOINED'), placing = next(a, 'PHASE_CHANGE');
  b.emit('JOIN_ROOM', { roomCode: ` ${host.roomCode.toLowerCase()} ` });
  const guest = await joined;
  await placing;
  const turn = next(a, 'YOUR_TURN');
  a.emit('PLACE_SHIPS', { ships: FLEET }); b.emit('PLACE_SHIPS', { ships: FLEET });
  await turn;
  return { a, b, host, guest };
}

test('messaggi malformati non fermano il server', async (t) => {
  t.mock.method(console, 'error', () => {});
  const client = await withServer(t), s = client();
  for (const event of ['CREATE_ROOM', 'JOIN_ROOM', 'PLACE_SHIPS', 'FIRE', 'REMATCH', 'RESUME']) {
    for (const bad of [null, 'x']) s.emit(event, bad);
  }
  s.emit('JOIN_ROOM', { roomCode: { toString: null } });
  s.emit('CREATE_ROOM', { playerName: { toString: null } });
  const { a } = await startBattle(client);
  for (const shot of [{ row: '0', col: 0 }, { row: -1, col: 0 }, { row: 0.5, col: 1 }, {}]) {
    a.emit('FIRE', shot);
    assert.equal((await next(a, 'ERROR')).message, 'Coordinate non valide!');
  }
});

test('codici casuali e limite ai tentativi', async (t) => {
  const client = await withServer(t), s = client();
  const codes = new Set();
  for (let i = 0; i < 5; i++) { s.emit('CREATE_ROOM', {}); codes.add((await next(s, 'ROOM_CREATED')).roomCode); }
  assert.equal(codes.size, 5);
  for (const code of codes) assert.match(code, /^[B-DF-HJ-NPR-TV-Z]{4}$/);
  const g = client();
  let last;
  for (let i = 0; i < 13; i++) { g.emit('JOIN_ROOM', { roomCode: 'AAAA' }); last = await next(g, 'ERROR'); }
  assert.match(last.message, /Troppi tentativi/);
});

test('si rientra a metà battaglia senza vedere le navi nemiche', async (t) => {
  const client = await withServer(t), { a, b, host } = await startBattle(client);
  const hurt = next(b, 'YOUR_TURN');
  a.emit('FIRE', { row: 0, col: 0 });
  await hurt;
  const away = next(b, 'OPPONENT_OFFLINE');
  a.io.engine.close();
  await away;
  const back = client(), returned = next(b, 'OPPONENT_BACK');
  back.emit('RESUME', { roomCode: host.roomCode, token: host.token });
  const state = await next(back, 'STATE_SYNC');
  await returned;
  assert.equal(state.phase, 'battle');
  assert.equal(state.myTurn, false);
  assert.deepEqual(state.myShots, [{ r: 0, c: 0, hit: true }]);
  assert.deepEqual(state.sunk, []);
  assert.equal(state.opponentShips, null);
  const turn = next(back, 'YOUR_TURN');
  b.emit('FIRE', { row: 9, col: 9 });
  await turn;
});

test('il rientro prende il posto della vecchia connessione ancora aperta', async (t) => {
  const client = await withServer(t), { a, b, host } = await startBattle(client);
  const kicked = next(a, 'disconnect'), again = client();
  again.emit('RESUME', { roomCode: host.roomCode, token: host.token });
  assert.equal((await next(again, 'STATE_SYNC')).myTurn, true);
  await kicked;
  const shot = next(b, 'OPPONENT_FIRED');
  again.emit('FIRE', { row: 1, col: 1 });
  await shot;
});

test('gettone sbagliato o tempo scaduto: niente rientro', async (t) => {
  const client = await withServer(t, { graceMs: 80 }), { a, b, host, guest } = await startBattle(client);
  const thief = client();
  thief.emit('RESUME', { roomCode: host.roomCode, token: 'x' });
  await next(thief, 'RESUME_FAILED');
  const over = next(b, 'OPPONENT_DISCONNECTED');
  a.io.engine.close();
  await over;
  thief.emit('RESUME', { roomCode: guest.roomCode, token: host.token });
  await next(thief, 'RESUME_FAILED');
});

test('chi esce di proposito libera subito l\'avversario', async (t) => {
  const client = await withServer(t);
  for (let i = 0; i < 10; i++) {
    const { a, b } = await startBattle(client);
    const free = next(b, 'OPPONENT_DISCONNECTED');
    a.disconnect();
    await free;
    b.disconnect();
  }
});

test('partita intera e rivincita, ma solo a partita finita', async (t) => {
  const client = await withServer(t), { a, b } = await startBattle(client);
  a.emit('REMATCH'); b.emit('REMATCH');
  const targets = FLEET.flatMap(s => s.cells);
  const water = Array.from({ length: 20 }, (_, i) => ({ row: i % 10, col: 8 + Math.floor(i / 10) }));
  const end = Promise.all([next(a, 'GAME_OVER'), next(b, 'GAME_OVER')]);
  a.on('ENEMY_TURN', () => { const w = water.pop(); b.emit('FIRE', w); });
  a.on('YOUR_TURN', () => { const { r, c } = targets.shift(); a.emit('FIRE', { row: r, col: c }); });
  const first = targets.shift();
  a.emit('FIRE', { row: first.r, col: first.c });
  const [won, lost] = await end;
  assert.equal(won.winner, true); assert.equal(lost.winner, false);
  assert.equal(won.stats[0].hits, 17);
  const again = next(b, 'PHASE_CHANGE');
  a.emit('REMATCH'); b.emit('REMATCH');
  assert.equal((await again).phase, 'placement');
});
