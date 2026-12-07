const prisma = require('../config/db');

/**
 * Get or Create conversation for Client
 */
async function getOrCreateConversation(req, res) {
  try {
    const clientId = req.user.id;

    let conversation = await prisma.conversation.findFirst({
      where: { clientId, isArchived: false },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: { clientId },
        include: {
          messages: true,
        },
      });
    }

    res.json(conversation);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving conversation.', error: error.message });
  }
}

/**
 * Admin: Get all conversations
 */
async function getAllConversationsAdmin(req, res) {
  try {
    const conversations = await prisma.conversation.findMany({
      include: {
        client: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { lastMessageAt: 'desc' },
    });
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching conversations for admin.', error: error.message });
  }
}

/**
 * Get messages for a specific conversation
 */
async function getConversationMessages(req, res) {
  try {
    const { conversationId } = req.params;

    const messages = await prisma.chatMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
    });

    // Mark messages as read
    if (req.user) {
      await prisma.chatMessage.updateMany({
        where: {
          conversationId,
          senderId: { not: req.user.id },
          isRead: false,
        },
        data: { isRead: true },
      });
    }

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching messages.', error: error.message });
  }
}

/**
 * Post message via HTTP endpoint (fallback if socket not connected)
 */
async function sendMessageHttp(req, res) {
  try {
    const { conversationId, text } = req.body;
    const senderId = req.user.id;
    const senderRole = req.user.role;

    let attachmentUrl = null;
    if (req.file) {
      attachmentUrl = `/uploads/documents/${req.file.filename}`;
    }

    const message = await prisma.chatMessage.create({
      data: {
        conversationId,
        senderId,
        senderRole,
        text,
        attachmentUrl,
      },
    });

    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Error sending message.', error: error.message });
  }
}

/**
 * Admin: Archive conversation
 */
async function archiveConversation(req, res) {
  try {
    const { conversationId } = req.params;
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { isArchived: true },
    });
    res.json({ message: 'Conversation archived.' });
  } catch (error) {
    res.status(500).json({ message: 'Error archiving conversation.' });
  }
}

/**
 * Admin: Delete conversation
 */
async function deleteConversation(req, res) {
  try {
    const { conversationId } = req.params;
    await prisma.conversation.delete({ where: { id: conversationId } });
    res.json({ message: 'Conversation deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting conversation.' });
  }
}

module.exports = {
  getOrCreateConversation,
  getAllConversationsAdmin,
  getConversationMessages,
  sendMessageHttp,
  archiveConversation,
  deleteConversation,
};
