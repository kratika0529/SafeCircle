const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Wires up all Socket.io real-time behaviour:
// - auth via JWT sent in the connection handshake
// - joining a "group room" so location/SOS events only go to that group
// - live location broadcast
module.exports = function initSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} (user ${socket.userId})`);

    // Join a group's room so this socket receives that group's events
    socket.on('group:join', (groupId) => {
      socket.join(groupId);
    });

    socket.on('group:leave', (groupId) => {
      socket.leave(groupId);
    });

    // Live location update: { groupId, lat, lng }
    socket.on('location:update', async ({ groupId, lat, lng }) => {
      try {
        await User.findByIdAndUpdate(socket.userId, {
          lastLocation: { lat, lng, updatedAt: new Date() },
        });
        if (groupId) {
          // io.to (not socket.to) so the sender's own map also gets the update
          io.to(groupId).emit('location:update', {
            userId: socket.userId,
            lat,
            lng,
            updatedAt: new Date(),
          });
        }
      } catch (err) {
        console.error('Failed to update location:', err.message);
      }
    });

    // Low battery auto-alert (good-to-have feature)
    socket.on('battery:low', ({ groupId, level }) => {
      if (groupId) {
        socket.to(groupId).emit('battery:low', { userId: socket.userId, level });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};
