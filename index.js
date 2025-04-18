import { Server as SocketIOServer } from 'socket.io';
import express from 'express';
import http from 'http';
import handleSocketSerivce from './src/services/socket/main.js';
import cors from 'cors';
import { getSupabaseClient } from './src/db/connectdb.db.js';

const app = express();
const PORT = 5000;

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  })
);

/* ---------- simple health‑check route ---------- */
app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});
/* ---------------------------------------------- */

// supabase database
getSupabaseClient();

const server = http.createServer(app);

// Create a Socket.IO server
const io = new SocketIOServer(server, {
  cors: {
    origin: true,
    credentials: true,
  },
  allowEIO3: true,
});

// Handle Socket.IO connections
io.on('connection', (socket) => handleSocketSerivce(socket));

// Start the server
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
