const prisma = require('../config/db');

let ioInstance = null;
const activeUsers = new Map(); // userId -> socketId

function initSocketIO(io) {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join user room
    socket.on('register_user', async (data) => {
      if (data && data.userId) {
        socket.userId = data.userId;
        socket.role = data.role || 'CLIENT';
        activeUsers.set(data.userId, socket.id);
        socket.join(`user_${data.userId}`);
        console.log(`👤 User registered on socket: ${data.userId} (${data.role})`);

        // Notify admins of online status
        io.emit('user_status_change', { userId: data.userId, status: 'online' });
      }
    });

    // Join conversation room
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conversation_${conversationId}`);
      console.log(`💬 Socket ${socket.id} joined conversation_${conversationId}`);
    });

    // Send Message Event
    socket.on('send_message', async (data) => {
      try {
        const { conversationId, senderId, senderRole, text, attachmentUrl } = data;
        if (!conversationId || !senderId || !text) return;

        // Save message to database
        const message = await prisma.chatMessage.create({
          data: {
            conversationId,
            senderId,
            senderRole: senderRole || 'CLIENT',
            text,
            attachmentUrl: attachmentUrl || null,
          },
        });

        // Update conversation lastMessageAt timestamp
        await prisma.conversation.update({
          where: { id: conversationId },
          data: { lastMessageAt: new Date() },
        });

        // Emit to room
        io.to(`conversation_${conversationId}`).emit('new_message', message);

        // Notify all admins if sent by client, or notify client if sent by admin
        const conv = await prisma.conversation.findUnique({
          where: { id: conversationId },
          select: { clientId: true },
        });

        if (senderRole === 'CLIENT') {
          // Notify admins
          io.emit('admin_new_message', { conversationId, message });
        } else if (conv && conv.clientId) {
          // Notify client user room
          io.to(`user_${conv.clientId}`).emit('client_new_message', { conversationId, message });
        }
      } catch (err) {
        console.error('❌ Socket send_message error:', err.message);
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      if (data && data.conversationId) {
        socket.to(`conversation_${data.conversationId}`).emit('user_typing', {
          conversationId: data.conversationId,
          userId: socket.userId,
          isTyping: data.isTyping,
        });
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        activeUsers.delete(socket.userId);
        io.emit('user_status_change', { userId: socket.userId, status: 'offline' });
        console.log(`🔌 User disconnected: ${socket.userId}`);
      }
    });
  });
}

function getIO() {
  return ioInstance;
}

module.exports = { initSocketIO, getIO };
