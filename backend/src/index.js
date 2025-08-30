// backend/src/index.js
require('dotenv').config();
const http = require('http');
const app = require('./app');
const { connectDB } = require('./config/db');
const { initPresenceSocket } = require('./sockets/presence');

const PORT = process.env.PORT || 4000;

(async () => {
  await connectDB();

  const server = http.createServer(app);
  const { Server } = require('socket.io');
  const io = new Server(server, {
    cors: { origin: process.env.CLIENT_ORIGIN || '*' }
  });

  // Initialize socket handlers
  initPresenceSocket(io);

  server.listen(PORT, () => {
    console.log(`Server listening on ${PORT}`);
  });
})();
