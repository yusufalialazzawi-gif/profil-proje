const prisma = require('../config/db');

async function getSecurityLogs(req, res) {
  try {
    const logs = await prisma.securityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching security logs.' });
  }
}

async function getActivityLogs(req, res) {
  try {
    const logs = await prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching activity logs.' });
  }
}

module.exports = { getSecurityLogs, getActivityLogs };
