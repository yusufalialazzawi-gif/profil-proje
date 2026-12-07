const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');
const { sendEmail } = require('../services/emailService');
const { getIO } = require('../services/socketService');

/**
 * Submit a Service Request (Public or Client)
 */
async function submitServiceRequest(req, res) {
  try {
    const { clientName, clientEmail, serviceId, projectDetails, budget, desiredDeadline } = req.body;

    if (!clientName || !clientEmail || !projectDetails) {
      return res.status(400).json({ message: 'Name, email, and project details are required.' });
    }

    let attachmentUrl = null;
    if (req.file) {
      attachmentUrl = `/uploads/documents/${req.file.filename}`;
    }

    // Default status
    const defaultStatus = await prisma.serviceStatus.findFirst({
      where: { isDefault: true },
      orderBy: { order: 'asc' },
    });

    const statusId = defaultStatus ? defaultStatus.id : null;
    const clientId = req.user ? req.user.id : null;

    const initialHistory = [
      {
        statusName: defaultStatus ? defaultStatus.nameEn : 'New',
        updatedAt: new Date(),
        updatedBy: clientName,
        note: 'Service request submitted',
      },
    ];

    const request = await prisma.serviceRequest.create({
      data: {
        clientId,
        clientName,
        clientEmail: clientEmail.toLowerCase(),
        serviceId: serviceId || null,
        projectDetails,
        budget: budget || null,
        desiredDeadline: desiredDeadline || null,
        attachmentUrl,
        statusId,
        statusHistory: JSON.stringify(initialHistory),
      },
      include: { service: true, status: true },
    });

    // Notify Admins
    try {
      const io = getIO();
      if (io) {
        io.emit('admin_notification', {
          type: 'SERVICE_REQUEST',
          title: 'New Service Request',
          message: `${clientName} requested ${request.service ? request.service.titleEn : 'a service'}`,
        });
      }
    } catch (e) {}

    // Send confirmation email to client
    await sendEmail({
      to: clientEmail,
      subject: 'Service Request Received - Sayif Portfolio',
      html: `
        <h2>Thank You for Your Service Request!</h2>
        <p>Hi ${clientName},</p>
        <p>I have received your request regarding: <strong>${projectDetails.substring(0, 100)}...</strong></p>
        <p>I will review your requirements shortly and update your request status.</p>
        <br/>
        <p>Best regards,<br/>Sayif</p>
      `,
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Error submitting service request.', error: error.message });
  }
}

/**
 * Get Client's own Service Requests
 */
async function getMyServiceRequests(req, res) {
  try {
    const clientId = req.user.id;
    const requests = await prisma.serviceRequest.findMany({
      where: {
        OR: [{ clientId }, { clientEmail: req.user.email }],
      },
      include: { service: true, status: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching service requests.', error: error.message });
  }
}

/**
 * Admin: Get all Service Requests
 */
async function getAllRequestsAdmin(req, res) {
  try {
    const requests = await prisma.serviceRequest.findMany({
      include: { service: true, status: true, client: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching requests for admin.', error: error.message });
  }
}

/**
 * Admin: Update Service Request Status
 */
async function updateRequestStatus(req, res) {
  try {
    const { id } = req.params;
    const { statusId, note } = req.body;

    const request = await prisma.serviceRequest.findUnique({
      where: { id },
      include: { status: true, client: true },
    });
    if (!request) return res.status(404).json({ message: 'Request not found.' });

    const newStatus = await prisma.serviceStatus.findUnique({ where: { id: statusId } });
    if (!newStatus) return res.status(400).json({ message: 'Invalid status ID.' });

    let history = [];
    try {
      history = JSON.parse(request.statusHistory || '[]');
    } catch (e) {}

    history.push({
      statusName: newStatus.nameEn,
      updatedAt: new Date(),
      updatedBy: req.user.name,
      note: note || `Status updated to ${newStatus.nameEn}`,
    });

    const updatedRequest = await prisma.serviceRequest.update({
      where: { id },
      data: {
        statusId: newStatus.id,
        statusHistory: JSON.stringify(history),
      },
      include: { service: true, status: true },
    });

    // In-app Notification to client if client account exists
    if (request.clientId) {
      await prisma.notification.create({
        data: {
          userId: request.clientId,
          title: 'Service Request Status Updated',
          message: `Your request status is now '${newStatus.nameEn}'.`,
          link: `/client/requests/${request.id}`,
        },
      });
    }

    // Email notification
    await sendEmail({
      to: request.clientEmail,
      subject: `Service Request Status Update: ${newStatus.nameEn}`,
      html: `
        <h3>Your Service Request Status Has Changed</h3>
        <p>Hi ${request.clientName},</p>
        <p>The status of your service request has been updated to: <strong style="color:${newStatus.color}">${newStatus.nameEn}</strong></p>
        ${note ? `<p><strong>Note:</strong> ${note}</p>` : ''}
        <br/>
        <p>Best regards,<br/>Sayif</p>
      `,
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPDATE_SERVICE_REQUEST_STATUS',
      details: `Updated request #${request.id} status to ${newStatus.nameEn}`,
      req,
    });

    res.json(updatedRequest);
  } catch (error) {
    res.status(500).json({ message: 'Error updating request status.', error: error.message });
  }
}

/**
 * Service Status Pipeline Management (CRUD for statuses)
 */
async function getStatuses(req, res) {
  try {
    const statuses = await prisma.serviceStatus.findMany({ orderBy: { order: 'asc' } });
    res.json(statuses);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching statuses.' });
  }
}

async function createStatus(req, res) {
  try {
    const { nameEn, nameTr, color, order } = req.body;
    const status = await prisma.serviceStatus.create({
      data: {
        nameEn,
        nameTr,
        color: color || '#3b82f6',
        order: order ? parseInt(order) : 0,
      },
    });
    res.status(201).json(status);
  } catch (error) {
    res.status(500).json({ message: 'Error creating status.' });
  }
}

async function updateStatus(req, res) {
  try {
    const { id } = req.params;
    const updated = await prisma.serviceStatus.update({
      where: { id },
      data: req.body,
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating status.' });
  }
}

async function deleteStatus(req, res) {
  try {
    const { id } = req.params;
    await prisma.serviceStatus.delete({ where: { id } });
    res.json({ message: 'Status deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting status.' });
  }
}

module.exports = {
  submitServiceRequest,
  getMyServiceRequests,
  getAllRequestsAdmin,
  updateRequestStatus,
  getStatuses,
  createStatus,
  updateStatus,
  deleteStatus,
};
