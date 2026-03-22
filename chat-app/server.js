const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── MongoDB Connection ────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// ── REST API Routes ───────────────────────────────────────────────────────────

// Get last 50 messages for a room
app.get('/api/messages/:room', async (req, res) => {
  try {
    const messages = await Message.find({ room: req.params.room })
      .sort({ timestamp: -1 })
      .limit(50);
    res.json(messages.reverse());
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// ── Track online users ────────────────────────────────────────────────────────
const onlineUsers = {};

// ── Socket.io Events ──────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  // User joins a room
  socket.on('joinRoom', async ({ username, room }) => {
    socket.join(room);
    socket.username = username;
    socket.room = room;

    // Track online users
    if (!onlineUsers[room]) onlineUsers[room] = {};
    onlineUsers[room][socket.id] = username;

    // Send chat history to the newly joined user
    try {
      const history = await Message.find({ room })
        .sort({ timestamp: -1 })
        .limit(50);
      socket.emit('chatHistory', history.reverse());
    } catch (err) {
      console.error('Error fetching chat history:', err);
    }

    // Notify room that a new user joined
    socket.to(room).emit('userJoined', {
      message: `${username} joined the chat`,
      timestamp: new Date()
    });

    // Send updated online users list to room
    io.to(room).emit('onlineUsers', Object.values(onlineUsers[room]));

    console.log(`👤 ${username} joined room: ${room}`);
  });

  // Handle incoming message
  socket.on('sendMessage', async ({ username, message, room }) => {
    try {
      // Save message to MongoDB
      const newMessage = new Message({ username, message, room });
      await newMessage.save();

      // Broadcast message to all users in the room
      io.to(room).emit('receiveMessage', {
        username,
        message,
        room,
        timestamp: newMessage.timestamp
      });
    } catch (err) {
      console.error('Error saving message:', err);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Handle typing indicator
  socket.on('typing', ({ username, room }) => {
    socket.to(room).emit('userTyping', { username });
  });

  socket.on('stopTyping', ({ room }) => {
    socket.to(room).emit('userStopTyping');
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    const { username, room } = socket;
    if (room && onlineUsers[room]) {
      delete onlineUsers[room][socket.id];
      io.to(room).emit('onlineUsers', Object.values(onlineUsers[room]));
      io.to(room).emit('userLeft', {
        message: `${username} left the chat`,
        timestamp: new Date()
      });
    }
    console.log(`❌ User disconnected: ${socket.id}`);
  });
});

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
