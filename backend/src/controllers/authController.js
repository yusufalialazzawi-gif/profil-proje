const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { logSecurityEvent } = require('../utils/securityLogger');
const { logActivity } = require('../utils/activityLogger');
const { sendEmail } = require('../services/emailService');

const JWT_SECRET = process.env.JWT_SECRET || 'sayif_portfolio_jwt_secret_key_2025_prod_secure_99';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'sayif_portfolio_jwt_refresh_secret_key_2025_prod_secure_99';

function generateTokens(user) {
  const accessToken = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId: user.id }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}

/**
 * Register a new Client account
 */
async function register(req, res) {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        phone: phone || null,
        role: 'CLIENT',
        isVerified: true,
      },
    });

    const { accessToken, refreshToken } = generateTokens(user);

    // Save refresh token to DB
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await logSecurityEvent({
      userId: user.id,
      email: user.email,
      eventType: 'account_created',
      req,
      details: 'Client account registered',
    });

    res.status(201).json({
      message: 'Account created successfully.',
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, language: user.language },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Error registering account.', error: error.message });
  }
}

/**
 * User Login
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      await logSecurityEvent({
        email,
        eventType: 'login_failed',
        req,
        details: 'Invalid email attempt',
      });
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await logSecurityEvent({
        userId: user.id,
        email: user.email,
        eventType: 'login_failed',
        req,
        details: 'Incorrect password',
      });
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const { accessToken, refreshToken } = generateTokens(user);

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await logSecurityEvent({
      userId: user.id,
      email: user.email,
      eventType: 'login_success',
      req,
      details: `User logged in as ${user.role}`,
    });

    res.json({
      message: 'Login successful.',
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, language: user.language },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login error.', error: error.message });
  }
}

/**
 * Refresh Access Token
 */
async function refreshToken(req, res) {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      return res.status(400).json({ message: 'Refresh token is required.' });
    }

    const storedToken = await prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      return res.status(401).json({ message: 'Invalid or expired refresh token.' });
    }

    const decoded = jwt.verify(token, JWT_REFRESH_SECRET);
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(storedToken.user);

    // Replace old refresh token
    await prisma.refreshToken.delete({ where: { id: storedToken.id } });
    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: storedToken.user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    res.json({
      accessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    res.status(401).json({ message: 'Invalid refresh token.' });
  }
}

/**
 * Get current logged in profile
 */
async function getProfile(req, res) {
  res.json({ user: req.user });
}

/**
 * Update Profile
 */
async function updateProfile(req, res) {
  try {
    const { name, phone, language } = req.body;
    const userId = req.user.id;

    const dataToUpdate = {};
    if (name) dataToUpdate.name = name;
    if (phone !== undefined) dataToUpdate.phone = phone;
    if (language) dataToUpdate.language = language;

    if (req.file) {
      dataToUpdate.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
      select: { id: true, email: true, name: true, phone: true, avatar: true, role: true, language: true },
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPDATE_PROFILE',
      details: 'User updated profile information',
      req,
    });

    res.json({ message: 'Profile updated successfully.', user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile.', error: error.message });
  }
}

/**
 * Change Password
 */
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    await logSecurityEvent({
      userId: user.id,
      email: user.email,
      eventType: 'password_change',
      req,
      details: 'User changed password',
    });

    res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error changing password.', error: error.message });
  }
}

/**
 * Request Password Reset (Forgot Password)
 */
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      // Don't disclose whether email exists
      return res.json({ message: 'If an account exists with this email, a reset code/link has been sent.' });
    }

    const resetToken = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1h' });

    // Send reset email via SMTP
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request - Sayif Portfolio',
      html: `
        <h2>Password Reset Request</h2>
        <p>Hello ${user.name},</p>
        <p>You requested a password reset. Click the link below to reset your password:</p>
        <p><a href="${resetUrl}" style="padding:10px 20px; background:#2563eb; color:#fff; text-decoration:none; border-radius:6px;">Reset Password</a></p>
        <p>Or copy this URL: ${resetUrl}</p>
        <p>This link expires in 1 hour.</p>
      `,
    });

    res.json({ message: 'If an account exists with this email, a reset code/link has been sent.' });
  } catch (error) {
    res.status(500).json({ message: 'Error processing forgot password request.', error: error.message });
  }
}

/**
 * Reset Password with token
 */
async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: decoded.userId },
      data: { password: hashedPassword },
    });

    await logSecurityEvent({
      userId: decoded.userId,
      eventType: 'password_reset_completed',
      req,
      details: 'Password reset via email token completed',
    });

    res.json({ message: 'Password has been reset successfully. You can now login.' });
  } catch (error) {
    res.status(400).json({ message: 'Invalid or expired reset token.' });
  }
}

/**
 * Logout
 */
async function logout(req, res) {
  try {
    const { refreshToken: token } = req.body;
    if (token) {
      await prisma.refreshToken.deleteMany({ where: { token } });
    }
    res.json({ message: 'Logged out successfully.' });
  } catch (error) {
    res.json({ message: 'Logged out.' });
  }
}

module.exports = {
  register,
  login,
  refreshToken,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  logout,
};
