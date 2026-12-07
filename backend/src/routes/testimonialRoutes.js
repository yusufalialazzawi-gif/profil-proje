const express = require('express');
const router = express.Router();
const testimonialController = require('../controllers/testimonialController');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../config/multer');

router.get('/public', testimonialController.getPublicTestimonials);
router.post('/', optionalAuth, upload.single('avatar'), testimonialController.submitTestimonial);

router.get(
  '/admin',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  testimonialController.getAllTestimonialsAdmin
);

router.put(
  '/admin/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  testimonialController.updateTestimonialStatus
);

router.delete(
  '/admin/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN'),
  testimonialController.deleteTestimonial
);

module.exports = router;
