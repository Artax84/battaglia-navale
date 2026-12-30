// ============================================================
// BATTAGLIA NAVALE — Server
// © Girolamo Artale
// ============================================================
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static(__dirname));

const PORT = process.env.PORT || 3000;
const DEBUG = process.env.DEBUG === '1' || (process.env.DEBUG !== '0' && process.env.NODE_ENV !== 'production');

require('./server/battle')(io, {
  log: (...args) => { if (DEBUG) console.log(...args); },
  graceMs: Number(process.env.GRACE_MS) || undefined,
});

// WALL BLASTER: partite in due, su un canale separato
require('./wallblaster-server')(io);

server.listen(PORT, () => {
  console.log(`\n🚢 BATTAGLIA NAVALE — Server avviato`);
  console.log(`   Porta: ${PORT}`);
  console.log(`   Apri: http://localhost:${PORT}\n`);
});
