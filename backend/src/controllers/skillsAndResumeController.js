const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');
const { sendEmail } = require('../services/emailService');

// --- SKILLS ---
async function getSkills(req, res) {
  try {
    const skills = await prisma.skill.findMany({
      where: { isVisible: true },
      orderBy: [{ order: 'asc' }],
    });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching skills.' });
  }
}

async function getAllSkillsAdmin(req, res) {
  try {
    const skills = await prisma.skill.findMany({ orderBy: { order: 'asc' } });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin skills.' });
  }
}

async function createSkill(req, res) {
  try {
    const { name, icon, proficiency, category, order } = req.body;
    const skill = await prisma.skill.create({
      data: {
        name,
        icon: icon || 'Code',
        proficiency: parseInt(proficiency || 80),
        category: category || 'Frontend',
        order: parseInt(order || 0),
      },
    });
    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: 'Error creating skill.' });
  }
}

async function updateSkill(req, res) {
  try {
    const { id } = req.params;
    const updated = await prisma.skill.update({ where: { id }, data: req.body });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating skill.' });
  }
}

async function deleteSkill(req, res) {
  try {
    const { id } = req.params;
    await prisma.skill.delete({ where: { id } });
    res.json({ message: 'Skill deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting skill.' });
  }
}

// --- EXPERIENCE & EDUCATION ---
async function getResumeData(req, res) {
  try {
    const experiences = await prisma.experience.findMany({ orderBy: { order: 'asc' } });
    const education = await prisma.education.findMany({ orderBy: { order: 'asc' } });
    res.json({ experiences, education });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching resume data.' });
  }
}

async function createExperience(req, res) {
  try {
    const exp = await prisma.experience.create({ data: req.body });
    res.status(201).json(exp);
  } catch (error) {
    res.status(500).json({ message: 'Error creating experience record.' });
  }
}

async function updateExperience(req, res) {
  try {
    const { id } = req.params;
    const updated = await prisma.experience.update({ where: { id }, data: req.body });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating experience.' });
  }
}

async function deleteExperience(req, res) {
  try {
    const { id } = req.params;
    await prisma.experience.delete({ where: { id } });
    res.json({ message: 'Experience record deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting experience.' });
  }
}

async function createEducation(req, res) {
  try {
    const edu = await prisma.education.create({ data: req.body });
    res.status(201).json(edu);
  } catch (error) {
    res.status(500).json({ message: 'Error creating education record.' });
  }
}

async function updateEducation(req, res) {
  try {
    const { id } = req.params;
    const updated = await prisma.education.update({ where: { id }, data: req.body });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating education.' });
  }
}

async function deleteEducation(req, res) {
  try {
    const { id } = req.params;
    await prisma.education.delete({ where: { id } });
    res.json({ message: 'Education record deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting education.' });
  }
}

// --- CERTIFICATES ---
async function getCertificates(req, res) {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { isVisible: true },
      orderBy: { order: 'asc' },
    });
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching certificates.' });
  }
}

async function getAllCertificatesAdmin(req, res) {
  try {
    const certs = await prisma.certificate.findMany({ orderBy: { order: 'asc' } });
    res.json(certs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching certificates.' });
  }
}

async function createCertificate(req, res) {
  try {
    const { titleEn, titleTr, organization, issueDate, descriptionEn, descriptionTr, verifyUrl } = req.body;
    let imageUrl = null;
    let pdfUrl = null;

    if (req.files) {
      if (req.files.imageFile && req.files.imageFile[0]) {
        imageUrl = `/uploads/images/${req.files.imageFile[0].filename}`;
      }
      if (req.files.pdfFile && req.files.pdfFile[0]) {
        pdfUrl = `/uploads/documents/${req.files.pdfFile[0].filename}`;
      }
    }

    const certificate = await prisma.certificate.create({
      data: {
        titleEn,
        titleTr,
        organization,
        issueDate,
        descriptionEn,
        descriptionTr,
        verifyUrl,
        imageUrl,
        pdfUrl,
      },
    });
    res.status(201).json(certificate);
  } catch (error) {
    res.status(500).json({ message: 'Error creating certificate.', error: error.message });
  }
}

async function deleteCertificate(req, res) {
  try {
    const { id } = req.params;
    await prisma.certificate.delete({ where: { id } });
    res.json({ message: 'Certificate deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting certificate.' });
  }
}

// --- GALLERY ---
async function getGalleryItems(req, res) {
  try {
    const items = await prisma.galleryItem.findMany({
      where: { isVisible: true },
      orderBy: { order: 'asc' },
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching gallery items.' });
  }
}

async function createGalleryItem(req, res) {
  try {
    const { title, category, mediaType } = req.body;
    let mediaUrl = req.body.mediaUrl || '';
    if (req.file) {
      const sub = mediaType === 'video' ? 'videos' : 'images';
      mediaUrl = `/uploads/${sub}/${req.file.filename}`;
    }

    const item = await prisma.galleryItem.create({
      data: {
        title,
        category: category || 'Work',
        mediaType: mediaType || 'image',
        mediaUrl,
      },
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error creating gallery item.' });
  }
}

async function deleteGalleryItem(req, res) {
  try {
    const { id } = req.params;
    await prisma.galleryItem.delete({ where: { id } });
    res.json({ message: 'Gallery item deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting gallery item.' });
  }
}

// --- CONTACT MESSAGES ---
async function submitContactMessage(req, res) {
  try {
    const { name, email, phone, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }

    const contactMsg = await prisma.contactMessage.create({
      data: { name, email: email.toLowerCase(), phone, message },
    });

    // Notify Sayif by email
    await sendEmail({
      to: process.env.SMTP_USER || 'sayif.dev.notifications@gmail.com',
      subject: `New Contact Form Message from ${name}`,
      html: `
        <h3>New Contact Message Received</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
    });

    res.status(201).json({ message: 'Message sent successfully!', contactMsg });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting message.', error: error.message });
  }
}

async function getContactMessagesAdmin(req, res) {
  try {
    const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching contact messages.' });
  }
}

module.exports = {
  getSkills,
  getAllSkillsAdmin,
  createSkill,
  updateSkill,
  deleteSkill,
  getResumeData,
  createExperience,
  updateExperience,
  deleteExperience,
  createEducation,
  updateEducation,
  deleteEducation,
  getCertificates,
  getAllCertificatesAdmin,
  createCertificate,
  deleteCertificate,
  getGalleryItems,
  createGalleryItem,
  deleteGalleryItem,
  submitContactMessage,
  getContactMessagesAdmin,
};
