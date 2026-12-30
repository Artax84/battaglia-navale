const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { parseFleet } = require('../server/validation');

const load = () => Promise.all([import('../src/board.js'), import('../src/ai.js'), import('../src/constants.js')]);

test('10.000 flotte casuali del client sono accettate dal server', async () => {
  const [{ createBoard, randomPlacement }] = await load();
  for (let i = 0; i < 10000; i++) assert.ok(parseFleet(randomPlacement(createBoard())));
});

test('il server rifiuta flotte irregolari', async () => {
  const [{ createBoard, randomPlacement }] = await load();
  const row = (r, c, n) => ({ cells: Array.from({ length: n }, (_, i) => ({ r, c: c + i })) });
  const good = [row(0, 0, 5), row(2, 0, 4), row(4, 0, 3), row(6, 0, 3), row(8, 0, 2)];
  assert.ok(parseFleet(good));
  const swap = (i, ship) => good.map((s, k) => (k === i ? ship : s));
  for (const bad of [
    null, {}, [], good.slice(1), swap(0, null), swap(0, { cells: 'xxxxx' }), swap(0, row(0, 0, 4)), swap(0, row(0, 7, 5)),
    swap(4, { cells: [null, null] }), swap(4, { cells: [{ r: 8, c: 0 }, { r: 9, c: 1 }] }), swap(4, { cells: [{ r: 8, c: 0 }, { r: 8, c: 0 }] }),
    swap(1, row(0, 2, 4)), swap(1, row(1, 0, 4)), swap(1, row(1, 5, 4)),
  ]) assert.equal(parseFleet(bad), null, JSON.stringify(bad));
  assert.ok(parseFleet(randomPlacement(createBoard())));
});

test('i tre livelli della CPU hanno forza crescente', async (t) => {
  const [{ createBoard, randomPlacement, fireAt, allSunk }, { chooseShot, visibleState }] = await load();
  const average = [0, 1, 2].map(level => {
    const games = 600;
    let shots = 0;
    for (let g = 0; g < games; g++) {
      const board = createBoard(), ships = randomPlacement(board);
      while (!allSunk(ships)) {
        const { r, c } = chooseShot(level, visibleState(board, ships));
        assert.ok(fireAt(board, ships, r, c), 'la CPU ha sparato due volte sulla stessa casella');
        shots++;
      }
    }
    return shots / games;
  });
  t.diagnostic('colpi medi: ' + average.map(a => a.toFixed(1)).join(' / '));
  assert.ok(average[0] > 85 && average[1] < 65 && average[2] < 50 && average[2] < average[1]);
});

test('il service worker prepara offline tutti i moduli', () => {
  const root = path.join(__dirname, '..'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  for (const f of fs.readdirSync(path.join(root, 'src'), { recursive: true })) {
    if (f.endsWith('.js')) assert.ok(sw.includes(`'./src/${f.split(path.sep).join('/')}'`), f);
  }
});
