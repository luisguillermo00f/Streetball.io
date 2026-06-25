/**
 * server-online.js — Streetball 1v1 online backend (Socket.io)
 * -------------------------------------------------------------
 * Standalone WebSocket relay for matchmaking + private rooms. Runs
 * OUTSIDE Netlify (Render / Railway / a VPS). The static frontend
 * connects to it via a configurable host.
 *
 *   npm install express socket.io
 *   node server-online.js            (PORT env var, default 3000)
 *
 * It is a thin relay: clients exchange fast state + discrete actions;
 * the "host" client stays authoritative over loose-ball physics.
 * -------------------------------------------------------------
 */
import express from 'express';
import http from 'node:http';
import { Server } from 'socket.io';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.get('/', (_req, res) => res.send('Streetball online server is up 🏀'));

let matchmakingQueue = [];          // sockets waiting for a random opponent
const activeRooms = {};             // CODE -> { players: [socket], host: id }

function generateRoomCode() {
  let code;
  do { code = Math.random().toString(36).substring(2, 6).toUpperCase(); }
  while (activeRooms[code]);
  return code;
}

function checkMatchmaking() {
  while (matchmakingQueue.length >= 2) {
    const p1 = matchmakingQueue.shift();
    const p2 = matchmakingQueue.shift();
    if (!p1.connected || !p2.connected) {            // skip stale sockets
      if (p1.connected) matchmakingQueue.unshift(p1);
      if (p2.connected) matchmakingQueue.unshift(p2);
      continue;
    }
    const roomId = `match_${p1.id}_${p2.id}`;
    p1.join(roomId); p2.join(roomId);
    p1.roomId = p2.roomId = roomId;
    // p1 is the authoritative host (local), p2 is the peer (remote)
    p1.emit('match_found', { roomId, side: 'host', opponent: p2.username });
    p2.emit('match_found', { roomId, side: 'peer', opponent: p1.username });
  }
}

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  socket.on('join_matchmaking', (data = {}) => {
    socket.username = (data.username || 'Baller').slice(0, 12);
    socket.stats = data.stats || null;
    if (!matchmakingQueue.includes(socket)) matchmakingQueue.push(socket);
    checkMatchmaking();
  });

  socket.on('cancel_matchmaking', () => {
    matchmakingQueue = matchmakingQueue.filter((s) => s.id !== socket.id);
  });

  socket.on('create_room', (data = {}) => {
    const code = generateRoomCode();
    socket.username = (data.username || 'Baller').slice(0, 12);
    socket.roomId = code;
    activeRooms[code] = { players: [socket], host: socket.id };
    socket.join(code);
    socket.emit('room_created', { code });
  });

  socket.on('join_room', (data = {}) => {
    const code = (data.code || '').toUpperCase();
    const room = activeRooms[code];
    if (room && room.players.length < 2) {
      socket.username = (data.username || 'Baller').slice(0, 12);
      socket.roomId = code;
      room.players.push(socket);
      socket.join(code);
      const host = room.players[0];
      host.emit('match_found', { roomId: code, side: 'host', opponent: socket.username });
      socket.emit('match_found', { roomId: code, side: 'peer', opponent: host.username });
    } else {
      socket.emit('room_error', room ? 'Room is full' : 'Room not found');
    }
  });

  // Fast continuous state (positions / velocities / anim) -> relay to opponent
  socket.on('game_state_update', (data) => {
    if (data && data.roomId) socket.to(data.roomId).emit('opponent_state', data);
  });

  // Discrete actions (shoot / pass / steal / fake / possession / score)
  socket.on('discrete_action', (data) => {
    if (data && data.roomId) socket.to(data.roomId).emit('opponent_action', data);
  });

  function leave() {
    matchmakingQueue = matchmakingQueue.filter((s) => s.id !== socket.id);
    const code = socket.roomId;
    if (code && activeRooms[code]) {
      socket.to(code).emit('opponent_left');
      activeRooms[code].players = activeRooms[code].players.filter((s) => s.id !== socket.id);
      if (activeRooms[code].players.length === 0) delete activeRooms[code];
    }
  }

  socket.on('leave_room', leave);
  socket.on('disconnect', () => { console.log('Player disconnected:', socket.id); leave(); });
});

server.listen(process.env.PORT || 3000, () => console.log('WebSocket server ready'));
