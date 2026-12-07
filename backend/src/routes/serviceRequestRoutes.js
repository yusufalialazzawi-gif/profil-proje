const express = require('express');
const router = express.Router();
const serviceRequestController = require('../controllers/serviceRequestController');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../config/multer');

// Public or client submit
router.post('/', optionalAuth, upload.single('attachment'), serviceRequestController.submitServiceRequest);

// Client own requests
router.get('/my', authenticateToken, serviceRequestController.getMyServiceRequests);

// Status pipeline management
router.get('/statuses', serviceRequestController.getStatuses);

router.post(
  '/statuses',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  serviceRequestController.createStatus
);

router.put(
  '/statuses/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  serviceRequestController.updateStatus
);

router.delete(
  '/statuses/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  serviceRequestController.deleteStatus
);

// Admin requests overview & status change
router.get(
  '/admin',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  serviceRequestController.getAllRequestsAdmin
);

router.put(
  '/admin/:id/status',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  serviceRequestController.updateRequestStatus
);

module.exports = router;
