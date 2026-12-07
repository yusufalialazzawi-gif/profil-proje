const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

async function getServices(req, res) {
  try {
    const services = await prisma.service.findMany({
      where: { isVisible: true },
      orderBy: { order: 'asc' },
    });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching services.', error: error.message });
  }
}

async function getAllServicesAdmin(req, res) {
  try {
    const services = await prisma.service.findMany({
      orderBy: { order: 'asc' },
    });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching services for admin.', error: error.message });
  }
}

async function createService(req, res) {
  try {
    const { titleAr, titleEn, titleTr, descriptionAr, descriptionEn, descriptionTr, icon, order, isVisible } = req.body;
    const finalTitle = titleAr || titleEn || titleTr || 'خدمة جديدة';
    const finalDesc = descriptionAr || descriptionEn || descriptionTr || '';

    let image = req.body.image || null;
    if (req.file) {
      image = `/uploads/images/${req.file.filename}`;
    }

    const service = await prisma.service.create({
      data: {
        titleAr: titleAr || finalTitle,
        titleEn: titleEn || finalTitle,
        titleTr: titleTr || finalTitle,
        descriptionAr: descriptionAr || finalDesc,
        descriptionEn: descriptionEn || finalDesc,
        descriptionTr: descriptionTr || finalDesc,
        icon: icon || 'Code',
        image,
        order: order ? parseInt(order, 10) : 0,
        isVisible: isVisible === undefined ? true : isVisible === 'true' || isVisible === true,
      },
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'CREATE_SERVICE',
      details: `Created service: ${service.titleEn}`,
      req,
    });

    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: 'Error creating service.', error: error.message });
  }
}

async function updateService(req, res) {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (req.file) {
      updateData.image = `/uploads/images/${req.file.filename}`;
    }

    if (updateData.order !== undefined) updateData.order = parseInt(updateData.order);
    if (updateData.isVisible !== undefined) updateData.isVisible = updateData.isVisible === 'true' || updateData.isVisible === true;

    const updated = await prisma.service.update({
      where: { id },
      data: updateData,
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPDATE_SERVICE',
      details: `Updated service: ${updated.titleEn}`,
      req,
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating service.', error: error.message });
  }
}

async function deleteService(req, res) {
  try {
    const { id } = req.params;
    const service = await prisma.service.delete({ where: { id } });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'DELETE_SERVICE',
      details: `Deleted service: ${service.titleEn}`,
      req,
    });

    res.json({ message: 'Service deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting service.', error: error.message });
  }
}

module.exports = {
  getServices,
  getAllServicesAdmin,
  createService,
  updateService,
  deleteService,
};
