const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../config/multer');

router.get('/public', blogController.getPublicBlogPosts);
router.get('/public/:slug', blogController.getBlogPostBySlug);

router.get(
  '/admin',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  blogController.getAllBlogPostsAdmin
);

router.post(
  '/admin',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  upload.single('featuredImage'),
  blogController.createBlogPost
);

router.put(
  '/admin/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  upload.single('featuredImage'),
  blogController.updateBlogPost
);

router.delete(
  '/admin/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  blogController.deleteBlogPost
);

module.exports = router;
