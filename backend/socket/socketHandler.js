const User = require('../models/User');

// Map userId → socketId for direct messaging
const userSockets = {};

const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Volunteer joins their own room and registers socket
    socket.on('join', (userId) => {
      socket.join(userId);
      userSockets[userId] = socket.id;
      console.log(`User ${userId} joined room`);
    });

    // HQ joins hq room
    socket.on('join_hq', (userId) => {
      socket.join('hq');
      if (userId) {
        socket.join(userId);
        userSockets[userId] = socket.id;
      }
      console.log('HQ joined');
    });

    // Volunteer sends live location
    socket.on('update_location', async ({ userId, lat, lng }) => {
      try {
        await User.findByIdAndUpdate(userId, {
          location: { lat, lng, updatedAt: new Date() }
        });
        io.to('hq').emit('volunteer_location_update', { userId, lat, lng, updatedAt: new Date() });
      } catch (err) {
        console.error('Location update error:', err);
      }
    });

    // HQ broadcasts to all volunteers
    socket.on('broadcast_message', ({ message, senderId, senderName }) => {
      io.emit('broadcast_received', {
        message,
        senderId,
        senderName,
        sentAt: new Date()
      });
    });

    // Volunteer team group chat (volunteer ↔ volunteer)
    socket.on('team_message', ({ fromUserId, fromName, message }) => {
      const msg = { fromUserId, fromName, message, sentAt: new Date() };
      io.emit('team_message_received', msg);
    });

    // Volunteer SOS alert to ALL (team + HQ)
    socket.on('team_sos_alert', ({ fromUserId, fromName, lat, lng, message }) => {
      io.emit('team_sos_received', { fromUserId, fromName, lat, lng, message, sentAt: new Date() });
    });

    // Direct message: HQ → volunteer or volunteer → HQ
    socket.on('direct_message', ({ toUserId, fromUserId, fromName, message }) => {
      const msg = { fromUserId, fromName, message, sentAt: new Date() };
      // Send to recipient's room
      io.to(toUserId).emit('direct_message_received', msg);
      // Echo back to sender so they see it in their own chat
      socket.emit('direct_message_sent', { toUserId, ...msg });
    });

    socket.on('disconnect', () => {
      // Clean up userSockets map
      for (const [uid, sid] of Object.entries(userSockets)) {
        if (sid === socket.id) {
          delete userSockets[uid];
          break;
        }
      }
      console.log('Client disconnected:', socket.id);
    });
  });
};

module.exports = initSocket;
