const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../config/multer');

router.get(
  '/',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  fileController.getMediaFiles
);

router.post(
  '/upload',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  upload.array('files', 10),
  fileController.uploadMediaFiles
);

router.put(
  '/:id/rename',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  fileController.renameMediaFile
);

router.delete(
  '/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR'),
  fileController.deleteMediaFile
);

module.exports = router;
