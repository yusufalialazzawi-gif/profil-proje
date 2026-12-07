const express = require('express');
const router = express.Router();
const securityLogController = require('../controllers/securityLogController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get(
  '/security',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  securityLogController.getSecurityLogs
);

router.get(
  '/activity',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  securityLogController.getActivityLogs
);

module.exports = router;
