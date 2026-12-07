const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');
const { logSecurityEvent } = require('../utils/securityLogger');

async function getUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatar: true,
        role: true,
        isVerified: true,
        language: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users.' });
  }
}

async function createUserByAdmin(req, res) {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: role || 'ADMIN',
        isVerified: true,
      },
    });

    await logSecurityEvent({
      userId: req.user.id,
      email: req.user.email,
      eventType: 'admin_created_user',
      req,
      details: `Created user ${user.email} with role ${user.role}`,
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error creating user.', error: error.message });
  }
}

async function updateUserRole(req, res) {
  try {
    const { id } = req.params;
    const { role, isVerified } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(role && { role }),
        ...(isVerified !== undefined && { isVerified: isVerified === true || isVerified === 'true' }),
      },
    });

    await logSecurityEvent({
      userId: req.user.id,
      eventType: 'user_role_changed',
      req,
      details: `Changed role of user ${user.email} to ${user.role}`,
    });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating user role.' });
  }
}

async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    if (id === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    const deleted = await prisma.user.delete({ where: { id } });

    await logSecurityEvent({
      userId: req.user.id,
      eventType: 'user_deleted',
      req,
      details: `Deleted user ${deleted.email}`,
    });

    res.json({ message: 'User deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user.' });
  }
}

module.exports = {
  getUsers,
  createUserByAdmin,
  updateUserRole,
  deleteUser,
};
