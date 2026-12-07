const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../config/multer');

router.get('/public', projectController.getPublicProjects);
router.get('/public/:id', projectController.getProjectById);

router.get(
  '/admin',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  projectController.getAllProjectsAdmin
);

router.post(
  '/admin',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  upload.fields([
    { name: 'featuredImage', maxCount: 1 },
    { name: 'additionalImages', maxCount: 10 },
  ]),
  projectController.createProject
);

router.put(
  '/admin/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  upload.fields([
    { name: 'featuredImage', maxCount: 1 },
    { name: 'additionalImages', maxCount: 10 },
  ]),
  projectController.updateProject
);

router.delete(
  '/admin/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  projectController.deleteProject
);

module.exports = router;
