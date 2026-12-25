// ============================================================
// WALL BLASTER — partite in due online
// Il server non conosce il gioco: tiene le stanze e inoltra i messaggi
// tra chi ospita (che calcola la partita) e chi si è aggiunto.
// ============================================================
const { randomInt } = require('crypto');

const LETTERS = 'BCDFGHJKLMNPRSTVWXYZ'; // niente vocali: nessuna parola indesiderata
const MAX_ROOMS = 500;
const MAX_MSG = 200 * 1024;      // caratteri per messaggio
const MAX_PER_SEC = 150;         // messaggi al secondo per persona
const MAX_WRONG = 12;            // codici sbagliati al minuto
const IDLE_MS = 30 * 60 * 1000;

module.exports = function attachWallBlaster(io) {
  const ns = io.of('/wallblaster');
  const rooms = new Map(); // codice -> { host, guest, last }

  const newCode = () => {
    for (let i = 0; i < 50; i++) {
      const c = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
      if (!rooms.has(c)) return c;
    }
    return null;
  };

  ns.on('connection', (socket) => {
    let code = null, role = null, sec = 0, count = 0, wrong = [];
    const reply = (cb, v) => { if (typeof cb === 'function') cb(v); };
    const allowed = (text) => {
      const s = Math.floor(Date.now() / 1000);
      if (s !== sec) { sec = s; count = 0; }
      return ++count <= MAX_PER_SEC && typeof text === 'string' && text.length <= MAX_MSG;
    };
    const leave = () => {
      const r = code && rooms.get(code);
      if (r && role === 'host' && r.host === socket.id) {
        if (r.guest) ns.to(r.guest).emit('closed');
        rooms.delete(code);
      } else if (r && role === 'guest' && r.guest === socket.id) {
        r.guest = null; ns.to(r.host).emit('left');
      }
      code = role = null;
    };

    socket.on('create', (cb) => {
      leave();
      const c = rooms.size < MAX_ROOMS ? newCode() : null;
      if (!c) return reply(cb, { err: 'full' });
      code = c; role = 'host';
      rooms.set(c, { host: socket.id, guest: null, last: Date.now() });
      reply(cb, { code: c });
    });

    socket.on('join', (text, cb) => {
      const now = Date.now(); wrong = wrong.filter(t => now - t < 60000);
      if (wrong.length >= MAX_WRONG) return reply(cb, { err: 'wait' });
      const c = String(text == null ? '' : text).toUpperCase().slice(0, 4), r = rooms.get(c);
      if (!r || r.host === socket.id) { wrong.push(now); return reply(cb, { err: 'none' }); }
      if (r.guest && r.guest !== socket.id) return reply(cb, { err: 'busy' });
      if (code !== c) leave();
      code = c; role = 'guest'; r.guest = socket.id; r.last = now;
      reply(cb, { ok: true });
      ns.to(r.host).emit('joined');
    });

    // 's': stato, da chi ospita — 'k': comandi, da chi si è aggiunto
    socket.on('s', (text) => {
      const r = code && rooms.get(code);
      if (r && role === 'host' && allowed(text)) { r.last = Date.now(); if (r.guest) ns.to(r.guest).emit('s', text); }
    });
    socket.on('k', (text) => {
      const r = code && rooms.get(code);
      if (r && role === 'guest' && r.guest === socket.id && allowed(text) && text.length < 200) ns.to(r.host).emit('k', text);
    });
    socket.on('bye', leave);
    socket.on('disconnect', leave);
  });

  setInterval(() => {
    const now = Date.now();
    for (const [c, r] of rooms) if (now - r.last > IDLE_MS) { ns.to(r.host).emit('closed'); if (r.guest) ns.to(r.guest).emit('closed'); rooms.delete(c); }
  }, 60000).unref();
};
