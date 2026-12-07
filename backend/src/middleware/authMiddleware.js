const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

/**
 * Middleware to authenticate requests via JWT Bearer token or HttpOnly cookie
 */
async function authenticateToken(req, res, next) {
  try {
    let token = null;

    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }

    const secret = process.env.JWT_SECRET || 'sayif_portfolio_jwt_secret_key_2025_prod_secure_99';
    const decoded = jwt.verify(token, secret);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, name: true, role: true, avatar: true, language: true, isVerified: true },
    });

    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired.', code: 'TOKEN_EXPIRED' });
    }
    return res.status(403).json({ message: 'Invalid token.' });
  }
}

/**
 * Optional authentication middleware (populates req.user if token is present, but doesn't block unauthenticated users)
 */
async function optionalAuth(req, res, next) {
  try {
    let token = null;
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const secret = process.env.JWT_SECRET || 'sayif_portfolio_jwt_secret_key_2025_prod_secure_99';
      const decoded = jwt.verify(token, secret);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, email: true, name: true, role: true, avatar: true, language: true },
      });
      if (user) {
        req.user = user;
      }
    }
  } catch (e) {
    // Ignore error for optional auth
  }
  next();
}

module.exports = { authenticateToken, optionalAuth };
