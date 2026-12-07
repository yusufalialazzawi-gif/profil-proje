const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../config/multer');

router.get('/conversation', authenticateToken, chatController.getOrCreateConversation);
router.get('/messages/:conversationId', authenticateToken, chatController.getConversationMessages);
router.post('/send', authenticateToken, upload.single('attachment'), chatController.sendMessageHttp);

// Admin routes
router.get(
  '/admin/conversations',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  chatController.getAllConversationsAdmin
);

router.put(
  '/admin/archive/:conversationId',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  chatController.archiveConversation
);

router.delete(
  '/admin/:conversationId',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  chatController.deleteConversation
);

module.exports = router;
