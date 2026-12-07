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
        name: (name || 'مهارة جديدة').trim(),
        icon: icon || 'Code',
        proficiency: Math.min(100, Math.max(0, parseInt(proficiency ?? 80, 10) || 80)),
        category: category || 'Frontend',
        order: parseInt(order ?? 0, 10) || 0,
      },
    });
    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: 'Error creating skill.', error: error.message });
  }
}

async function updateSkill(req, res) {
  try {
    const { id } = req.params;
    const data = {};
    if (req.body.name !== undefined) data.name = String(req.body.name).trim();
    if (req.body.category !== undefined) data.category = req.body.category;
    if (req.body.icon !== undefined) data.icon = req.body.icon;
    if (req.body.proficiency !== undefined) {
      data.proficiency = Math.min(100, Math.max(0, parseInt(req.body.proficiency, 10) || 0));
    }
    if (req.body.order !== undefined) data.order = parseInt(req.body.order, 10) || 0;
    if (req.body.isVisible !== undefined) data.isVisible = Boolean(req.body.isVisible);

    const updated = await prisma.skill.update({ where: { id }, data });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating skill.', error: error.message });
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
    const title = req.body.jobTitleAr || req.body.jobTitleEn || req.body.jobTitleTr || 'خبرة عملية';
    const desc = req.body.descriptionAr || req.body.descriptionEn || req.body.descriptionTr || '';
    const exp = await prisma.experience.create({
      data: {
        company: req.body.company || '',
        jobTitleEn: req.body.jobTitleEn || title,
        jobTitleTr: req.body.jobTitleTr || title,
        startDate: req.body.startDate || '',
        endDate: req.body.endDate || null,
        isCurrent: Boolean(req.body.isCurrent),
        descriptionEn: req.body.descriptionEn || desc,
        descriptionTr: req.body.descriptionTr || desc,
        order: parseInt(req.body.order ?? 0, 10) || 0,
      },
    });
    res.status(201).json(exp);
  } catch (error) {
    res.status(500).json({ message: 'Error creating experience record.', error: error.message });
  }
}

async function updateExperience(req, res) {
  try {
    const { id } = req.params;
    const data = {};
    if (req.body.company !== undefined) data.company = req.body.company;
    if (req.body.jobTitleAr !== undefined || req.body.jobTitleEn !== undefined) {
      const title = req.body.jobTitleAr || req.body.jobTitleEn;
      data.jobTitleEn = req.body.jobTitleEn || title;
      data.jobTitleTr = req.body.jobTitleTr || title;
    }
    if (req.body.startDate !== undefined) data.startDate = req.body.startDate;
    if (req.body.endDate !== undefined) data.endDate = req.body.endDate || null;
    if (req.body.isCurrent !== undefined) data.isCurrent = Boolean(req.body.isCurrent);
    if (req.body.descriptionAr !== undefined || req.body.descriptionEn !== undefined) {
      const desc = req.body.descriptionAr ?? req.body.descriptionEn ?? '';
      data.descriptionEn = req.body.descriptionEn ?? desc;
      data.descriptionTr = req.body.descriptionTr ?? desc;
    }
    const updated = await prisma.experience.update({ where: { id }, data });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating experience.', error: error.message });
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
    const deg = req.body.degreeAr || req.body.degreeEn || req.body.degreeTr || 'مؤهل تعليمي';
    const desc = req.body.descriptionAr || req.body.descriptionEn || req.body.descriptionTr || '';
    const edu = await prisma.education.create({
      data: {
        institution: req.body.institution || '',
        degreeEn: req.body.degreeEn || deg,
        degreeTr: req.body.degreeTr || deg,
        startDate: req.body.startDate || '',
        endDate: req.body.endDate || null,
        descriptionEn: req.body.descriptionEn || desc,
        descriptionTr: req.body.descriptionTr || desc,
        order: parseInt(req.body.order ?? 0, 10) || 0,
      },
    });
    res.status(201).json(edu);
  } catch (error) {
    res.status(500).json({ message: 'Error creating education record.', error: error.message });
  }
}

async function updateEducation(req, res) {
  try {
    const { id } = req.params;
    const data = {};
    if (req.body.institution !== undefined) data.institution = req.body.institution;
    if (req.body.degreeAr !== undefined || req.body.degreeEn !== undefined) {
      const deg = req.body.degreeAr || req.body.degreeEn;
      data.degreeEn = req.body.degreeEn || deg;
      data.degreeTr = req.body.degreeTr || deg;
    }
    if (req.body.startDate !== undefined) data.startDate = req.body.startDate;
    if (req.body.endDate !== undefined) data.endDate = req.body.endDate || null;
    if (req.body.descriptionAr !== undefined || req.body.descriptionEn !== undefined) {
      const desc = req.body.descriptionAr ?? req.body.descriptionEn ?? '';
      data.descriptionEn = req.body.descriptionEn ?? desc;
      data.descriptionTr = req.body.descriptionTr ?? desc;
    }
    const updated = await prisma.education.update({ where: { id }, data });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating education.', error: error.message });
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
    const { titleAr, titleEn, titleTr, organization, issueDate, descriptionAr, descriptionEn, descriptionTr, verifyUrl } = req.body;
    const title = titleAr || titleEn || titleTr || 'شهادة';
    const desc = descriptionAr || descriptionEn || descriptionTr || '';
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
        titleEn: titleEn || title,
        titleTr: titleTr || title,
        organization: organization || '',
        issueDate: issueDate || '',
        descriptionEn: descriptionEn || desc,
        descriptionTr: descriptionTr || desc,
        verifyUrl: verifyUrl || null,
        imageUrl,
        pdfUrl,
      },
    });
    res.status(201).json(certificate);
  } catch (error) {
    res.status(500).json({ message: 'Error creating certificate.', error: error.message });
  }
}

async function updateCertificate(req, res) {
  try {
    const { id } = req.params;
    const data = {};
    if (req.body.titleAr !== undefined || req.body.titleEn !== undefined) {
      const title = req.body.titleAr || req.body.titleEn;
      data.titleEn = req.body.titleEn || title;
      data.titleTr = req.body.titleTr || title;
    }
    if (req.body.organization !== undefined) data.organization = req.body.organization;
    if (req.body.issueDate !== undefined) data.issueDate = req.body.issueDate;
    if (req.body.verifyUrl !== undefined) data.verifyUrl = req.body.verifyUrl || null;
    if (req.body.descriptionAr !== undefined || req.body.descriptionEn !== undefined) {
      const desc = req.body.descriptionAr ?? req.body.descriptionEn ?? '';
      data.descriptionEn = req.body.descriptionEn ?? desc;
      data.descriptionTr = req.body.descriptionTr ?? desc;
    }
    if (req.files) {
      if (req.files.imageFile && req.files.imageFile[0]) {
        data.imageUrl = `/uploads/images/${req.files.imageFile[0].filename}`;
      }
      if (req.files.pdfFile && req.files.pdfFile[0]) {
        data.pdfUrl = `/uploads/documents/${req.files.pdfFile[0].filename}`;
      }
    }
    const updated = await prisma.certificate.update({ where: { id }, data });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating certificate.', error: error.message });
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
  updateCertificate,
  deleteCertificate,
  getGalleryItems,
  createGalleryItem,
  deleteGalleryItem,
  submitContactMessage,
  getContactMessagesAdmin,
};
