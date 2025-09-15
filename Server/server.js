const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const admin = require('firebase-admin');
require('dotenv').config();

const User = require('./models/User');
const userRoutes = require('./routes/users');
const messageRoutes = require('./routes/messages');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] }
});

// Initialize Firebase Admin (commented out for development)
// Uncomment when you have service account key
// admin.initializeApp({
//   credential: admin.credential.cert(require('./firebase-service-account.json')),
//   projectId: process.env.FIREBASE_PROJECT_ID
// });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);

// Socket.IO
const connectedUsers = new Map();

io.on('connection', (socket) => {
  socket.on('user_connected', async (userId) => {
    connectedUsers.set(userId, socket.id);
    const user = await User.findOneAndUpdate({ uid: userId }, { isOnline: true }, { new: true });
    socket.broadcast.emit('user_online', userId);
    
    // Notify all clients about new user if this is their first connection
    if (user && user.createdAt && new Date() - new Date(user.createdAt) < 60000) {
      socket.broadcast.emit('new_user_joined', user);
    }
  });

  socket.on('send_message', (messageData) => {
    const receiverSocketId = connectedUsers.get(messageData.receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('receive_message', messageData);
    }
  });

  socket.on('disconnect', async () => {
    for (const [userId, socketId] of connectedUsers.entries()) {
      if (socketId === socket.id) {
        connectedUsers.delete(userId);
        await User.findOneAndUpdate({ uid: userId }, { 
          isOnline: false, 
          lastSeen: new Date() 
        });
        socket.broadcast.emit('user_offline', userId);
        break;
      }
    }
  });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});