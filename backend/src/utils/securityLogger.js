const prisma = require('../config/db');

/**
 * Log security-critical events to SecurityLog database table
 * @param {Object} params - { userId, email, eventType, ipAddress, userAgent, details }
 */
async function logSecurityEvent({ userId = null, email = null, eventType, req = null, details = null }) {
  try {
    let ipAddress = null;
    let userAgent = null;

    if (req) {
      ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      userAgent = req.headers['user-agent'];
    }

    await prisma.securityLog.create({
      data: {
        userId,
        email,
        eventType,
        ipAddress,
        userAgent,
        details: typeof details === 'object' ? JSON.stringify(details) : details,
      },
    });
  } catch (error) {
    console.error('⚠️ Failed to write security log:', error.message);
  }
}

module.exports = { logSecurityEvent };
