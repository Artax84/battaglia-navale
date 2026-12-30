// Battaglia Navale: stanze e regole. Il server è l'unico a conoscere entrambe le flotte.
const { randomInt, randomBytes } = require('crypto');
const { SIZE, inGrid, parseFleet, cleanCode, cleanName } = require('./validation');

const LETTERS = 'BCDFGHJKLMNPRSTVWXYZ'; // niente vocali: nessuna parola indesiderata
const MAX_ROOMS = 500;
const MAX_PER_SEC = 40;
const MAX_WRONG = 12; // codici sbagliati al minuto
const IDLE_MS = 30 * 60 * 1000;

module.exports = function attachBattle(io, { log = () => {}, graceMs = 60000, waitingGraceMs = 5 * 60000 } = {}) {
  const rooms = new Map();

  const newCode = () => {
    for (let i = 0; i < 50; i++) {
      const code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
      if (!rooms.has(code)) return code;
    }
    return null;
  };
  const newPlayer = (socket, name) => ({
    id: socket.id, token: randomBytes(16).toString('hex'), name, online: true, timer: null,
    ships: null, shots: null, ready: false, rematch: false,
  });
  const newStats = () => [{ shots: 0, hits: 0 }, { shots: 0, hits: 0 }];
  // shots = colpi ricevuti su questa flotta
  const emptyShots = () => Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
  const shipAt = (p, row, col) => p.ships.find(s => s.cells.some(({ r, c }) => r === row && c === col));
  const isSunk = (p, ship) => ship.cells.every(({ r, c }) => p.shots[r][c]);

  function closeRoom(room) {
    room.players.forEach(p => clearTimeout(p.timer));
    rooms.delete(room.code);
    log(`[${room.code}] stanza chiusa`);
  }
  function dropPlayer(room, pi) {
    const other = room.players[1 - pi];
    if (other) io.to(other.id).emit('OPPONENT_DISCONNECTED');
    closeRoom(room);
  }

  // Tutto ciò che serve a riprendere la partita, senza rivelare le navi avversarie ancora a galla
  function snapshot(room, pi) {
    const me = room.players[pi], op = room.players[1 - pi];
    const shotsOn = p => {
      if (!p || !p.ships) return [];
      const out = [];
      p.shots.forEach((line, r) => line.forEach((hit, c) => { if (hit) out.push({ r, c, hit: !!shipAt(p, r, c) }); }));
      return out;
    };
    return {
      roomCode: room.code, playerId: pi, phase: room.phase, ready: me.ready, stats: room.stats,
      myTurn: room.phase === 'battle' && room.turn === pi,
      opponentName: op ? op.name : '', opponentOnline: !op || op.online,
      myShips: me.ships, enemyShots: shotsOn(me), myShots: shotsOn(op),
      sunk: op && op.ships ? op.ships.filter(s => isSunk(op, s)) : [],
      winner: room.phase === 'over' ? room.winner === pi : null,
      opponentShips: room.phase === 'over' ? op.ships.map(s => s.cells) : null,
    };
  }

  io.on('connection', (socket) => {
    let room = null, sec = 0, count = 0, wrong = [];
    const fail = message => socket.emit('ERROR', { message });
    const seat = () => (room && rooms.get(room.code) === room ? room.players.findIndex(p => p.id === socket.id) : -1);

    // A malformed message must never take the process (and everyone's games) down
    const on = (event, handler) => socket.on(event, (payload) => {
      const now = Math.floor(Date.now() / 1000);
      if (now !== sec) { sec = now; count = 0; }
      if (++count > MAX_PER_SEC) return;
      try {
        handler(payload && typeof payload === 'object' ? payload : {});
      } catch (err) {
        console.error(`[${event}] messaggio scartato:`, err.message);
      }
    });

    const tooManyWrong = () => {
      const now = Date.now();
      wrong = wrong.filter(t => now - t < 60000);
      return wrong.length >= MAX_WRONG;
    };
    const leave = () => {
      const pi = seat();
      if (pi !== -1) { socket.leave(room.code); dropPlayer(room, pi); }
      room = null;
    };

    on('CREATE_ROOM', ({ playerName }) => {
      leave();
      const code = rooms.size < MAX_ROOMS ? newCode() : null;
      if (!code) return fail('Server pieno, riprova tra poco!');
      const me = newPlayer(socket, cleanName(playerName) || 'Giocatore 1');
      room = { code, players: [me], turn: 0, phase: 'waiting', stats: newStats(), winner: null, lastActivity: Date.now() };
      rooms.set(code, room);
      socket.join(code);
      socket.emit('ROOM_CREATED', { roomCode: code, playerId: 0, token: me.token });
      log(`[${code}] creata`);
    });

    on('JOIN_ROOM', ({ roomCode, playerName }) => {
      if (tooManyWrong()) return fail('Troppi tentativi, aspetta un minuto!');
      const target = rooms.get(cleanCode(roomCode));
      if (!target) { wrong.push(Date.now()); return fail('Stanza non trovata!'); }
      if (target === room) return fail('Sei già in questa stanza!');
      if (target.phase !== 'waiting' || target.players.length >= 2) return fail('Stanza piena!');
      leave();
      room = target;
      const host = room.players[0], me = newPlayer(socket, cleanName(playerName) || 'Giocatore 2');
      room.players.push(me);
      room.phase = 'placement';
      room.lastActivity = Date.now();
      socket.join(room.code);
      socket.emit('ROOM_JOINED', { roomCode: room.code, playerId: 1, opponentName: host.name, token: me.token });
      io.to(host.id).emit('OPPONENT_JOINED', { opponentName: me.name });
      io.to(room.code).emit('PHASE_CHANGE', { phase: 'placement' });
      if (!host.online) socket.emit('OPPONENT_OFFLINE');
    });

    on('PLACE_SHIPS', ({ ships }) => {
      const pi = seat();
      if (pi === -1 || room.phase !== 'placement' || room.players[pi].ready) return;
      const fleet = parseFleet(ships);
      if (!fleet) return fail('Piazzamento navi non valido!');
      const me = room.players[pi];
      me.ships = fleet; me.shots = emptyShots(); me.ready = true;
      room.lastActivity = Date.now();
      socket.emit('SHIPS_ACCEPTED');
      if (!room.players.every(p => p.ready)) {
        return socket.emit('WAITING_OPPONENT', { message: 'In attesa che l\'avversario piazzi le navi...' });
      }
      room.phase = 'battle';
      room.turn = 0;
      io.to(room.code).emit('PHASE_CHANGE', { phase: 'battle' });
      io.to(room.players[0].id).emit('YOUR_TURN');
      io.to(room.players[1].id).emit('ENEMY_TURN');
    });

    on('FIRE', ({ row, col }) => {
      const pi = seat();
      if (pi === -1 || room.phase !== 'battle') return;
      if (pi !== room.turn) return fail('Non è il tuo turno!');
      if (!inGrid(row, col)) return fail('Coordinate non valide!');
      const me = room.players[pi], op = room.players[1 - pi];
      if (op.shots[row][col]) return fail('Casella già colpita!');
      op.shots[row][col] = true;
      room.stats[pi].shots++;
      room.lastActivity = Date.now();

      const ship = shipAt(op, row, col);
      if (ship) room.stats[pi].hits++;
      const sunk = !!ship && isSunk(op, ship);
      const shot = {
        row, col, result: sunk ? 'sunk' : ship ? 'hit' : 'miss',
        shipName: sunk ? ship.name : null, shipCells: sunk ? ship.cells : null,
      };
      socket.emit('FIRE_RESULT', shot);
      io.to(op.id).emit('OPPONENT_FIRED', shot);

      if (op.ships.every(s => isSunk(op, s))) {
        room.phase = 'over';
        room.winner = pi;
        io.to(me.id).emit('GAME_OVER', { winner: true, opponentShips: op.ships.map(s => s.cells), stats: room.stats });
        io.to(op.id).emit('GAME_OVER', { winner: false, opponentShips: me.ships.map(s => s.cells), stats: room.stats });
        return;
      }
      room.turn = 1 - pi;
      io.to(op.id).emit('YOUR_TURN');
      io.to(me.id).emit('ENEMY_TURN');
    });

    on('REMATCH', () => {
      const pi = seat();
      if (pi === -1 || room.phase !== 'over') return;
      room.players[pi].rematch = true;
      room.lastActivity = Date.now();
      if (room.players.every(p => p.rematch)) {
        room.players.forEach(p => { p.ships = null; p.shots = null; p.ready = false; p.rematch = false; });
        room.phase = 'placement';
        room.winner = null;
        room.stats = newStats();
        io.to(room.code).emit('PHASE_CHANGE', { phase: 'placement' });
      } else {
        socket.emit('WAITING_OPPONENT', { message: 'In attesa che l\'avversario accetti la rivincita...' });
        io.to(room.players[1 - pi].id).emit('REMATCH_REQUEST', { message: `${room.players[pi].name} vuole la rivincita!` });
      }
    });

    on('RESUME', ({ roomCode, token }) => {
      const target = !tooManyWrong() && rooms.get(cleanCode(roomCode));
      const pi = target && typeof token === 'string' ? target.players.findIndex(p => p.token === token) : -1;
      if (pi === -1) { wrong.push(Date.now()); return socket.emit('RESUME_FAILED'); }
      if (target !== room) leave();
      room = target;
      const me = room.players[pi], op = room.players[1 - pi], oldId = me.id;
      clearTimeout(me.timer);
      me.id = socket.id; me.online = true;
      room.lastActivity = Date.now();
      socket.join(room.code);
      if (oldId !== socket.id) io.in(oldId).disconnectSockets();
      socket.emit('STATE_SYNC', snapshot(room, pi));
      if (op) io.to(op.id).emit('OPPONENT_BACK');
    });

    socket.on('disconnect', (reason) => {
      // Chiusura voluta dal giocatore: lascia la stanza. Rete caduta o pagina ricaricata: il posto resta suo
      if (reason === 'client namespace disconnect') { leave(); return; }
      const pi = seat();
      if (pi === -1) return;
      const current = room, me = current.players[pi], other = current.players[1 - pi];
      me.online = false;
      if (other) io.to(other.id).emit('OPPONENT_OFFLINE');
      me.timer = setTimeout(() => dropPlayer(current, pi), current.phase === 'waiting' ? waitingGraceMs : graceMs);
      me.timer.unref();
    });
  });

  setInterval(() => {
    const now = Date.now();
    for (const room of rooms.values()) {
      if (now - room.lastActivity > IDLE_MS) { io.to(room.code).emit('OPPONENT_DISCONNECTED'); closeRoom(room); }
    }
  }, 60000).unref();
};
