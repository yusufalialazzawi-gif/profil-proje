const express = require('express');
const router = express.Router();
const backupController = require('../controllers/backupController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get(
  '/',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  backupController.getBackupsList
);

router.post(
  '/create',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  backupController.triggerBackup
);

router.get(
  '/download/:filename',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  backupController.downloadBackupFile
);

router.delete(
  '/:filename',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  backupController.removeBackup
);

module.exports = router;
