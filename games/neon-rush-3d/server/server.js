// Neon Rush 3D — multiplayer backend (Node.js + ws)
// Run:  npm install && npm start        (listens on PORT, default 3000)
// Then in index.html set  CONFIG.SERVER_URL = "ws://localhost:3000"
// Production: deploy behind HTTPS and use wss://YOUR-DOMAIN
//
// Protocol: see MultiplayerManager comments in index.html.
// Features: guest ids, quick-match queue, private rooms + codes, ready/starts,
// state relay (10Hz/game), scores, disconnect cleanup, basic rate limiting,
// input validation (speed sanity check = light anti-cheat).
'use strict';
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 6;              // per room
const MIN_TO_START = 2;             // players needed to auto-start a match
const MAX_SPEED = 75;               // sanity cap for state validation
const STATE_MIN_INTERVAL_MS = 40;   // rate limit per client

const server = http.createServer((req, res) => {
  if (req.url === '/health') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ ok: true, rooms: rooms.size, queue: queue.length })); }
  res.writeHead(400, { 'Content-Type': 'text/plain' }); res.end('Neon Rush 3D WebSocket server — connect a game client via ws://');
});
const wss = new WebSocketServer({ server });

let seq = 0;
const clients = new Map(); // ws -> {id,name,room,queue,host,ready,lastState}
const rooms = new Map();   // code -> {code, hostId, players:Set<id>, started}
const queue = [];          // ids waiting for quick match

function send(ws, obj) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj)); }
function err(ws, message) { send(ws, { type: 'error', message }); }
function playersOf(room) {
  return [...room.players].map(id => {
    const c = byId(id); return c ? { id: c.id, name: c.name, ready: !!c.ready } : null;
  }).filter(Boolean);
}
function byId(id) { for (const c of clients.values()) if (c.id === id) return c; return null; }
function broadcast(room, obj, exceptId) {
  for (const id of room.players) { if (id === exceptId) continue; const c = byId(id); if (c) send(c.ws, obj); }
}
function makeCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code;
  do { code = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join(''); } while (rooms.has(code));
  return code;
}
function leaveRoom(c, notify = true) {
  if (!c.room) return;
  const room = rooms.get(c.room);
  if (room) {
    room.players.delete(c.id);
    if (!room.players.size) rooms.delete(room.code);
    else {
      if (room.hostId === c.id) room.hostId = [...room.players][0];
      if (notify) broadcast(room, { type: 'player_left', id: c.id, players: playersOf(room) });
    }
  }
  c.room = null; c.ready = false;
}
function maybeStart(room) {
  if (room.started || room.players.size < MIN_TO_START) return;
  const ps = playersOf(room);
  if (!ps.every(p => p.ready)) return;
  room.started = true;
  const startAt = Date.now() + 3000;
  broadcast(room, { type: 'match_start', startAt, mode: 'endless' });
}
function tryMatchmaking() {
  while (queue.length >= 2) {
    const a = byId(queue.shift()), b = byId(queue.shift());
    if (!a || !b) continue;
    const code = makeCode();
    const room = { code, hostId: a.id, players: new Set([a.id, b.id]), started: false };
    rooms.set(code, room);
    a.room = code; b.room = code; a.ready = false; b.ready = false;
    send(a.ws, { type: 'room_joined', code, players: playersOf(room), isHost: true });
    send(b.ws, { type: 'room_joined', code, players: playersOf(room), isHost: false });
  }
  queue.forEach((id, i) => { const c = byId(id); if (c) send(c.ws, { type: 'queue_status', text: `Searching for a match… position ${i + 1} in queue`, position: i + 1 }); });
}

wss.on('connection', ws => {
  const c = { ws, id: 'p' + (++seq), name: 'Driver', room: null, host: false, ready: false, lastState: 0 };
  clients.set(ws, c);
  send(ws, { type: 'welcome', id: c.id });
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    switch (m.type) {
      case 'hello':
        c.name = String(m.name || 'Driver').slice(0, 16);
        break;
      case 'queue':
        leaveRoom(c, false);
        if (!queue.includes(c.id)) queue.push(c.id);
        send(ws, { type: 'queue_status', text: 'Searching for a match…' });
        tryMatchmaking();
        break;
      case 'cancelQueue': {
        const i = queue.indexOf(c.id); if (i >= 0) queue.splice(i, 1);
        break;
      }
      case 'createRoom': {
        leaveRoom(c, false);
        const code = makeCode();
        const room = { code, hostId: c.id, players: new Set([c.id]), started: false };
        rooms.set(code, room); c.room = code; c.ready = false;
        send(ws, { type: 'room_created', code, players: playersOf(room) });
        break;
      }
      case 'joinRoom': {
        const code = String(m.code || '').toUpperCase().trim();
        const room = rooms.get(code);
        if (!room) return err(ws, 'Room "' + code + '" not found. Check the code and try again.');
        if (room.players.size >= MAX_PLAYERS) return err(ws, 'That room is full (' + MAX_PLAYERS + ' players max).');
        if (room.started) return err(ws, 'That match has already started.');
        leaveRoom(c, false);
        room.players.add(c.id); c.room = code; c.ready = false;
        send(ws, { type: 'room_joined', code, players: playersOf(room), isHost: room.hostId === c.id });
        broadcast(room, { type: 'players', players: playersOf(room) }, c.id);
        break;
      }
      case 'leaveRoom': leaveRoom(c); break;
      case 'ready': {
        c.ready = !!m.ready;
        const room = c.room && rooms.get(c.room);
        if (room) { broadcast(room, { type: 'players', players: playersOf(room) }); maybeStart(room); }
        break;
      }
      case 'state': {
        const now = Date.now();
        if (now - c.lastState < STATE_MIN_INTERVAL_MS) return; // rate limit
        c.lastState = now;
        const room = c.room && rooms.get(c.room);
        if (!room || !room.started) return;
        const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
        const payload = {
          type: 'state', id: c.id, name: c.name,
          x: Math.max(-400, Math.min(400, num(m.x))),
          y: Math.max(-20, Math.min(60, num(m.y))),
          z: Math.max(-400, Math.min(400, num(m.z))),
          heading: num(m.heading) % (Math.PI * 2),
          speed: Math.max(-MAX_SPEED, Math.min(MAX_SPEED, num(m.speed))), // anti-cheat sanity cap
          steer: Math.max(-1, Math.min(1, num(m.steer)))
        };
        broadcast(room, payload, c.id);
        break;
      }
      case 'score': {
        const room = c.room && rooms.get(c.room);
        if (!room) return;
        broadcast(room, { type: 'score', id: c.id, score: Math.max(0, Math.floor(num(m.score) || 0)), coins: Math.max(0, Math.floor(num(m.coins) || 0)) }, c.id);
        break;
      }
      case 'ping': send(ws, { type: 'pong', t: m.t }); break;
      default: break;
    }
  });
  const cleanup = () => {
    const i = queue.indexOf(c.id); if (i >= 0) queue.splice(i, 1);
    leaveRoom(c);
    clients.delete(ws);
  };
  ws.on('close', cleanup);
  ws.on('error', cleanup);
});

server.listen(PORT, () => console.log(`Neon Rush 3D server listening on ws://localhost:${PORT} (health: /health)`));
