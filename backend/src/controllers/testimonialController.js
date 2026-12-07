const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

async function getPublicTestimonials(req, res) {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { isApproved: true },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    });
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching testimonials.' });
  }
}

async function submitTestimonial(req, res) {
  try {
    const { clientName, clientTitle, rating, reviewEn, reviewTr, serviceName } = req.body;

    if (!clientName || !rating || (!reviewEn && !reviewTr)) {
      return res.status(400).json({ message: 'Name, rating (1-5), and review text are required.' });
    }

    let avatarUrl = req.user ? req.user.avatar : null;
    if (req.file) {
      avatarUrl = `/uploads/avatars/${req.file.filename}`;
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        clientId: req.user ? req.user.id : null,
        clientName,
        clientTitle: clientTitle || null,
        avatarUrl,
        rating: Math.min(5, Math.max(1, parseInt(rating))),
        reviewEn: reviewEn || reviewTr,
        reviewTr: reviewTr || reviewEn,
        serviceName: serviceName || null,
        isApproved: false, // Requires admin approval
      },
    });

    res.status(201).json({ message: 'Testimonial submitted! It will appear publicly after admin review.', testimonial });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting testimonial.', error: error.message });
  }
}

async function getAllTestimonialsAdmin(req, res) {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching testimonials for admin.' });
  }
}

async function updateTestimonialStatus(req, res) {
  try {
    const { id } = req.params;
    const { isApproved, isFeatured } = req.body;

    const updated = await prisma.testimonial.update({
      where: { id },
      data: {
        ...(isApproved !== undefined && { isApproved: isApproved === true || isApproved === 'true' }),
        ...(isFeatured !== undefined && { isFeatured: isFeatured === true || isFeatured === 'true' }),
      },
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPDATE_TESTIMONIAL',
      details: `Updated approval state for testimonial #${id}`,
      req,
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating testimonial status.' });
  }
}

async function deleteTestimonial(req, res) {
  try {
    const { id } = req.params;
    await prisma.testimonial.delete({ where: { id } });
    res.json({ message: 'Testimonial deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting testimonial.' });
  }
}

module.exports = {
  getPublicTestimonials,
  submitTestimonial,
  getAllTestimonialsAdmin,
  updateTestimonialStatus,
  deleteTestimonial,
};
