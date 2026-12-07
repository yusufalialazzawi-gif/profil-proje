const prisma = require('../config/db');

/**
 * Log admin/user action to ActivityLog database table
 * @param {Object} params - { userId, userName, action, details, req }
 */
async function logActivity({ userId = null, userName = null, action, details = null, req = null }) {
  try {
    let ipAddress = null;
    if (req) {
      ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    }

    await prisma.activityLog.create({
      data: {
        userId,
        userName,
        action,
        details: typeof details === 'object' ? JSON.stringify(details) : details,
        ipAddress,
      },
    });
  } catch (error) {
    console.error('⚠️ Failed to write activity log:', error.message);
  }
}

module.exports = { logActivity };
