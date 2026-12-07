const express = require('express');
const router = express.Router();
const controller = require('../controllers/skillsAndResumeController');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../config/multer');

// Skills
router.get('/skills/public', controller.getSkills);
router.get('/skills/admin', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.getAllSkillsAdmin);
router.post('/skills/admin', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.createSkill);
router.put('/skills/admin/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.updateSkill);
router.delete('/skills/admin/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.deleteSkill);

// Resume (Experience & Education)
router.get('/resume/public', controller.getResumeData);
router.post('/experience/admin', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.createExperience);
router.put('/experience/admin/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.updateExperience);
router.delete('/experience/admin/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.deleteExperience);

router.post('/education/admin', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.createEducation);
router.put('/education/admin/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.updateEducation);
router.delete('/education/admin/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.deleteEducation);

// Certificates
router.get('/certificates/public', controller.getCertificates);
router.get('/certificates/admin', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.getAllCertificatesAdmin);
router.post(
  '/certificates/admin',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  upload.fields([{ name: 'imageFile', maxCount: 1 }, { name: 'pdfFile', maxCount: 1 }]),
  controller.createCertificate
);
router.put(
  '/certificates/admin/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  upload.fields([{ name: 'imageFile', maxCount: 1 }, { name: 'pdfFile', maxCount: 1 }]),
  controller.updateCertificate
);
router.delete('/certificates/admin/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.deleteCertificate);

// Gallery
router.get('/gallery/public', controller.getGalleryItems);
router.post(
  '/gallery/admin',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  upload.single('mediaFile'),
  controller.createGalleryItem
);
router.delete('/gallery/admin/:id', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'), controller.deleteGalleryItem);

// Contact Messages
router.post('/contact', optionalAuth, controller.submitContactMessage);
router.get('/contact/admin', authenticateToken, authorizeRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT'), controller.getContactMessagesAdmin);

module.exports = router;
