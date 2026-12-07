const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../config/multer');

router.get('/settings', contentController.getAllSettings);

router.put(
  '/settings/:key',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  contentController.updateSettingByKey
);

router.post(
  '/cv',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  upload.single('cvFile'),
  contentController.uploadCv
);

router.post(
  '/smtp/test',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  contentController.sendTestEmail
);

module.exports = router;
