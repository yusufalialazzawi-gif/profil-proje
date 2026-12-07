const useragent = require('useragent');
const prisma = require('../config/db');

/**
 * Record a visitor page view silently
 */
async function trackVisit(req, res) {
  try {
    const { path } = req.body;
    if (!path) return res.status(400).json({ message: 'Path required' });

    const agent = useragent.parse(req.headers['user-agent']);
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    let deviceType = 'Desktop';
    const uaStr = (req.headers['user-agent'] || '').toLowerCase();
    if (uaStr.includes('mobi') || uaStr.includes('android')) deviceType = 'Mobile';
    else if (uaStr.includes('ipad') || uaStr.includes('tablet')) deviceType = 'Tablet';

    await prisma.analyticsVisit.create({
      data: {
        ipAddress: String(ipAddress),
        userAgent: req.headers['user-agent'],
        path,
        deviceType,
        browser: agent.family || 'Browser',
        referer: req.headers['referer'] || null,
      },
    });

    res.json({ tracked: true });
  } catch (error) {
    // Ignore error so visitor UX isn't impacted
    res.json({ tracked: false });
  }
}

/**
 * Admin: Get Visitor & System Analytics
 */
async function getAnalyticsData(req, res) {
  try {
    const totalVisits = await prisma.analyticsVisit.count();
    const totalProjects = await prisma.project.count();
    const totalVideos = await prisma.video.count();
    const totalRequests = await prisma.serviceRequest.count();
    const totalAppointments = await prisma.appointment.count();
    const totalClients = await prisma.user.count({ where: { role: 'CLIENT' } });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const visitsToday = await prisma.analyticsVisit.count({
      where: { createdAt: { gte: today } },
    });

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const visitsThisWeek = await prisma.analyticsVisit.count({
      where: { createdAt: { gte: sevenDaysAgo } },
    });

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const visitsThisMonth = await prisma.analyticsVisit.count({
      where: { createdAt: { gte: thirtyDaysAgo } },
    });

    // Device breakdown
    const devices = await prisma.analyticsVisit.groupBy({
      by: ['deviceType'],
      _count: { deviceType: true },
    });

    // Recent visits
    const recentVisits = await prisma.analyticsVisit.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    res.json({
      metrics: {
        totalVisits,
        visitsToday,
        visitsThisWeek,
        visitsThisMonth,
        totalProjects,
        totalVideos,
        totalRequests,
        totalAppointments,
        totalClients,
      },
      devices,
      recentVisits,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics data.', error: error.message });
  }
}

module.exports = { trackVisit, getAnalyticsData };
