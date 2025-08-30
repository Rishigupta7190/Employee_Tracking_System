// backend/src/sockets/presence.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');
const Activity = require('../models/Activity');

const IDLE_CHECK_MS = 60_000; // server-side fallback

function verifySocketToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) { return null; }
}

function initPresenceSocket(io) {
  // Optionally create namespace for employee / hr
  io.on('connection', async (socket) => {
    const token = socket.handshake.auth?.token;
    const payload = verifySocketToken(token);
    if (!payload) {
      socket.disconnect(true);
      return;
    }
    socket.userId = payload.sub;

    // mark user online
    await User.findByIdAndUpdate(socket.userId, { isOnline: true, lastSeen: new Date() });

    // join user room and an HR room per company (if tenancy) - simple example:
    socket.join(`user:${socket.userId}`);
    socket.join('hr:global');

    // Create in-memory trackers:
    socket.data.lastHeartbeat = Date.now();
    socket.data.sessionId = null;

    socket.on('employee:start', async (meta = {}) => {
      // create session doc
      const session = await Session.create({ user: socket.userId, startAt: new Date(), events: [{ type: 'start', ts: new Date(), meta }]});
      socket.data.sessionId = session._id;
      io.to('hr:global').emit('user:started', { userId: socket.userId, sessionId: session._id, startAt: session.startAt });
    });

    socket.on('employee:heartbeat', async ({ ts = Date.now() } = {}) => {
      socket.data.lastHeartbeat = Date.now();
      await Activity.create({ user: socket.userId, type: 'heartbeat', ts: new Date(ts) });
      // update session quick summary (not exact activeMs calculation here)
      io.to('hr:global').emit('user:heartbeat', { userId: socket.userId, ts });
    });

    socket.on('employee:idle', async ({ idleSince } = {}) => {
      if (!socket.data.sessionId) return;
      await Session.findByIdAndUpdate(socket.data.sessionId, { $push: { events: { type: 'idle', ts: new Date(), meta: { idleSince } }}, $inc: { totalIdleMs:  (Date.now() - (idleSince||Date.now())) }});
      io.to('hr:global').emit('user:idle', { userId: socket.userId, idleSince });
    });

    socket.on('employee:active', async () => {
      if (!socket.data.sessionId) return;
      await Session.findByIdAndUpdate(socket.data.sessionId, { $push: { events: { type: 'active', ts: new Date() } }});
      io.to('hr:global').emit('user:active', { userId: socket.userId });
    });

    socket.on('employee:stop', async (meta={}) => {
      if (!socket.data.sessionId) return;
      const now = new Date();
      await Session.findByIdAndUpdate(socket.data.sessionId, { endAt: now, $push: { events: { type: 'stop', ts: now, meta } } });
      io.to('hr:global').emit('user:stopped', { userId: socket.userId, endAt: now });
      socket.data.sessionId = null;
    });

    socket.on('disconnect', async (reason) => {
      // mark offline after short delay (simple approach)
      await User.findByIdAndUpdate(socket.userId, { isOnline: false, lastSeen: new Date() });
      io.to('hr:global').emit('user:disconnected', { userId: socket.userId, reason });
      // Optionally end session if not resumed in X seconds (left as extension)
    });
  });
}

module.exports = { initPresenceSocket };
