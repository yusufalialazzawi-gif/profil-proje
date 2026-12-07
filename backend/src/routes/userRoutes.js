const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get(
  '/',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  userController.getUsers
);

router.post(
  '/',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  userController.createUserByAdmin
);

router.put(
  '/:id/role',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  userController.updateUserRole
);

router.delete(
  '/:id',
  authenticateToken,
  authorizeRoles('SUPER_ADMIN'),
  userController.deleteUser
);

module.exports = router;
