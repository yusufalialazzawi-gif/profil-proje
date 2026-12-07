const prisma = require('../config/db');
const { sendEmail } = require('../services/emailService');
const { logActivity } = require('../utils/activityLogger');

/**
 * Get available time slots for a given date
 */
async function getAvailableSlots(req, res) {
  try {
    const { date } = req.query; // YYYY-MM-DD
    if (!date) return res.status(400).json({ message: 'Date is required.' });

    const selectedDate = new Date(date);
    const dayOfWeek = selectedDate.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat

    const availability = await prisma.availability.findFirst({ where: { dayOfWeek } });
    if (!availability || availability.isClosed) {
      return res.json({ available: false, reason: 'Closed on this day', slots: [] });
    }

    // Get existing accepted or pending appointments on this date
    const existingApps = await prisma.appointment.findMany({
      where: {
        date,
        status: { in: ['pending', 'accepted'] },
      },
    });

    const bookedTimes = existingApps.map((a) => a.time);

    // Generate slots
    const slots = [];
    const [startH, startM] = availability.startTime.split(':').map(Number);
    const [endH, endM] = availability.endTime.split(':').map(Number);
    const duration = availability.slotDurationMinutes || 30;

    let current = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    let breakStartMins = null;
    let breakEndMins = null;
    if (availability.breakStart && availability.breakEnd) {
      const [bsH, bsM] = availability.breakStart.split(':').map(Number);
      const [beH, beM] = availability.breakEnd.split(':').map(Number);
      breakStartMins = bsH * 60 + bsM;
      breakEndMins = beH * 60 + beM;
    }

    while (current + duration <= endMinutes) {
      const isDuringBreak = breakStartMins !== null && current >= breakStartMins && current < breakEndMins;
      const h = Math.floor(current / 60).toString().padStart(2, '0');
      const m = (current % 60).toString().padStart(2, '0');
      const timeStr = `${h}:${m}`;

      if (!isDuringBreak) {
        slots.push({
          time: timeStr,
          isBooked: bookedTimes.includes(timeStr),
        });
      }

      current += duration;
    }

    res.json({ available: true, date, slots });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching availability slots.', error: error.message });
  }
}

/**
 * Book an appointment
 */
async function bookAppointment(req, res) {
  try {
    const { clientName, clientEmail, type, date, time, durationMinutes, notes } = req.body;

    if (!clientName || !clientEmail || !date || !time) {
      return res.status(400).json({ message: 'Name, email, date, and time are required.' });
    }

    // Double booking check
    const existing = await prisma.appointment.findFirst({
      where: {
        date,
        time,
        status: { in: ['pending', 'accepted'] },
      },
    });

    if (existing) {
      return res.status(400).json({ message: 'This slot is already booked. Please choose another time.' });
    }

    const clientId = req.user ? req.user.id : null;

    const appointment = await prisma.appointment.create({
      data: {
        clientId,
        clientName,
        clientEmail: clientEmail.toLowerCase(),
        type: type || 'Consultation',
        date,
        time,
        durationMinutes: durationMinutes ? parseInt(durationMinutes) : 30,
        notes: notes || null,
        status: 'pending',
      },
    });

    // Email to client
    await sendEmail({
      to: clientEmail,
      subject: 'Appointment Booking Received - Sayif Portfolio',
      html: `
        <h2>Appointment Booking Received</h2>
        <p>Hi ${clientName},</p>
        <p>Your appointment request for <strong>${date} at ${time}</strong> has been received and is pending admin confirmation.</p>
        <p><strong>Topic/Type:</strong> ${type || 'Consultation'}</p>
        <br/>
        <p>Best regards,<br/>Sayif</p>
      `,
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: 'Error booking appointment.', error: error.message });
  }
}

/**
 * Get client's own appointments
 */
async function getMyAppointments(req, res) {
  try {
    const clientId = req.user.id;
    const appointments = await prisma.appointment.findMany({
      where: {
        OR: [{ clientId }, { clientEmail: req.user.email }],
      },
      orderBy: [{ date: 'desc' }, { time: 'asc' }],
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching appointments.', error: error.message });
  }
}

/**
 * Admin: Get all appointments
 */
async function getAllAppointmentsAdmin(req, res) {
  try {
    const appointments = await prisma.appointment.findMany({
      orderBy: [{ date: 'desc' }, { time: 'asc' }],
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin appointments.', error: error.message });
  }
}

/**
 * Admin: Update appointment status (Accept / Reject / Reschedule)
 */
async function updateAppointmentStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, adminNote, date, time } = req.body;

    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found.' });

    const updateData = { status, adminNote };
    if (date) updateData.date = date;
    if (time) updateData.time = time;

    const updated = await prisma.appointment.update({
      where: { id },
      data: updateData,
    });

    // Notify client by email
    await sendEmail({
      to: appointment.clientEmail,
      subject: `Appointment ${status.toUpperCase()} - Sayif Portfolio`,
      html: `
        <h3>Your Appointment Has Been ${status.toUpperCase()}</h3>
        <p>Hi ${appointment.clientName},</p>
        <p>Your appointment on <strong>${updated.date} at ${updated.time}</strong> status is now: <strong>${status}</strong>.</p>
        ${adminNote ? `<p><strong>Note from Sayif:</strong> ${adminNote}</p>` : ''}
        <br/>
        <p>Best regards,<br/>Sayif</p>
      `,
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPDATE_APPOINTMENT_STATUS',
      details: `Appointment #${id} set to ${status}`,
      req,
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating appointment.', error: error.message });
  }
}

/**
 * Admin: Manage Availability Settings
 */
async function getAvailabilitySettings(req, res) {
  try {
    const availability = await prisma.availability.findMany({ orderBy: { dayOfWeek: 'asc' } });
    res.json(availability);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching availability settings.' });
  }
}

async function updateAvailabilitySettings(req, res) {
  try {
    const { days } = req.body; // Array of day objects
    if (!Array.isArray(days)) return res.status(400).json({ message: 'Days array required.' });

    for (const day of days) {
      await prisma.availability.upsert({
        where: { id: day.id || 'non-existent' },
        update: {
          startTime: day.startTime,
          endTime: day.endTime,
          breakStart: day.breakStart,
          breakEnd: day.breakEnd,
          isClosed: day.isClosed,
          slotDurationMinutes: parseInt(day.slotDurationMinutes || 30),
        },
        create: {
          dayOfWeek: day.dayOfWeek,
          startTime: day.startTime,
          endTime: day.endTime,
          breakStart: day.breakStart,
          breakEnd: day.breakEnd,
          isClosed: day.isClosed,
          slotDurationMinutes: parseInt(day.slotDurationMinutes || 30),
        },
      });
    }

    res.json({ message: 'Availability updated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating availability.', error: error.message });
  }
}

module.exports = {
  getAvailableSlots,
  bookAppointment,
  getMyAppointments,
  getAllAppointmentsAdmin,
  updateAppointmentStatus,
  getAvailabilitySettings,
  updateAvailabilitySettings,
};
