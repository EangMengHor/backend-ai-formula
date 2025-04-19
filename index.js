import { Server as SocketIOServer } from 'socket.io';
import express from 'express';
import http from 'http';
import handleSocketService from './src/services/socket/main.js';
import cors from 'cors';
import { getSupabaseClient } from './src/db/connectdb.db.js';

// Initialize Express application
const app = express();
const PORT = parseInt(process.env.PORT, 10) || 8080;

// Middleware: Enable CORS for all origins and HTTP methods
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  })
);

// Health-check route to verify server status
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// Initialize Supabase client (database connection)
getSupabaseClient();

// Create an HTTP server using Express
const server = http.createServer(app);

// Initialize Socket.IO server with CORS configuration
const io = new SocketIOServer(server, {
  cors: {
    origin: true, // Allow all origins
    credentials: true, // Allow credentials (cookies, etc.)
  },
  allowEIO3: true, // Enable support for older Socket.IO clients
});

// Handle Socket.IO connections
io.on('connection', (socket) => {
  handleSocketService(socket); // Delegate socket handling to a separate service
});

// Start the server and listen on the specified port
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
