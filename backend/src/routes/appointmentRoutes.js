const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/slots', appointmentController.getAvailableSlots);
router.post('/book', optionalAuth, appointmentController.bookAppointment);
router.get('/my', authenticateToken, appointmentController.getMyAppointments);

// Admin routes
router.get(
  '/admin',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  appointmentController.getAllAppointmentsAdmin
);

router.put(
  '/admin/:id/status',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT'),
  appointmentController.updateAppointmentStatus
);

router.get(
  '/admin/availability',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  appointmentController.getAvailabilitySettings
);

router.put(
  '/admin/availability',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  appointmentController.updateAvailabilitySettings
);

module.exports = router;
