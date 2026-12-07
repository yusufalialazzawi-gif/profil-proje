const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

/**
 * Get public projects list (visible only)
 */
async function getPublicProjects(req, res) {
  try {
    const { category, search } = req.query;

    const where = { isVisible: true };
    if (category && category !== 'All') {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { titleEn: { contains: search } },
        { titleTr: { contains: search } },
        { descriptionEn: { contains: search } },
        { descriptionTr: { contains: search } },
      ];
    }

    const projects = await prisma.project.findMany({
      where,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching projects.', error: error.message });
  }
}

/**
 * Get project details by ID
 */
async function getProjectById(req, res) {
  try {
    const { id } = req.params;
    const project = await prisma.project.findUnique({ where: { id } });
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    // Similar projects
    const similarProjects = await prisma.project.findMany({
      where: {
        category: project.category,
        id: { not: project.id },
        isVisible: true,
      },
      take: 3,
    });

    res.json({ project, similarProjects });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching project details.', error: error.message });
  }
}

/**
 * Admin: Get all projects (including hidden ones)
 */
async function getAllProjectsAdmin(req, res) {
  try {
    const projects = await prisma.project.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin projects.', error: error.message });
  }
}

/**
 * Admin: Create project
 */
async function createProject(req, res) {
  try {
    const {
      titleAr,
      titleEn,
      titleTr,
      descriptionAr,
      descriptionEn,
      descriptionTr,
      category,
      videoUrl,
      liveUrl,
      githubUrl,
      technologies,
      features,
      isFeatured,
      order,
      isVisible,
    } = req.body;

    const finalTitle = titleAr || titleEn || titleTr || 'مشروع جديد';
    const finalDesc = descriptionAr || descriptionEn || descriptionTr || '';

    let featuredImage = req.body.featuredImage || '/uploads/images/default-project.jpg';
    if (req.files && req.files.featuredImage && req.files.featuredImage[0]) {
      featuredImage = `/uploads/images/${req.files.featuredImage[0].filename}`;
    }

    let additionalImages = [];
    if (req.files && req.files.additionalImages) {
      additionalImages = req.files.additionalImages.map((f) => `/uploads/images/${f.filename}`);
    } else if (req.body.additionalImages) {
      try {
        additionalImages = typeof req.body.additionalImages === 'string' ? JSON.parse(req.body.additionalImages) : req.body.additionalImages;
      } catch (e) {}
    }

    let parsedTech = [];
    if (technologies) {
      try {
        parsedTech = typeof technologies === 'string' ? JSON.parse(technologies) : technologies;
      } catch (e) {
        parsedTech = technologies.split(',').map((t) => t.trim());
      }
    }

    let parsedFeatures = [];
    if (features) {
      try {
        parsedFeatures = typeof features === 'string' ? JSON.parse(features) : features;
      } catch (e) {
        parsedFeatures = features.split(',').map((f) => f.trim());
      }
    }

    const project = await prisma.project.create({
      data: {
        titleAr: titleAr || finalTitle,
        titleEn: titleEn || finalTitle,
        titleTr: titleTr || finalTitle,
        descriptionAr: descriptionAr || finalDesc,
        descriptionEn: descriptionEn || finalDesc,
        descriptionTr: descriptionTr || finalDesc,
        category: category || 'Full-Stack',
        featuredImage,
        additionalImages: JSON.stringify(additionalImages),
        videoUrl: videoUrl || null,
        liveUrl: liveUrl || null,
        githubUrl: githubUrl || null,
        technologies: JSON.stringify(parsedTech),
        features: JSON.stringify(parsedFeatures),
        isFeatured: isFeatured === 'true' || isFeatured === true,
        order: order ? parseInt(order) : 0,
        isVisible: isVisible === undefined ? true : isVisible === 'true' || isVisible === true,
      },
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'CREATE_PROJECT',
      details: `Created project: ${project.titleEn}`,
      req,
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error creating project.', error: error.message });
  }
}

/**
 * Admin: Update project
 */
async function updateProject(req, res) {
  try {
    const { id } = req.params;
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Project not found.' });

    const updateData = { ...req.body };

    if (req.files && req.files.featuredImage && req.files.featuredImage[0]) {
      updateData.featuredImage = `/uploads/images/${req.files.featuredImage[0].filename}`;
    }

    if (req.files && req.files.additionalImages) {
      const newImgs = req.files.additionalImages.map((f) => `/uploads/images/${f.filename}`);
      let existingImgs = [];
      try {
        existingImgs = JSON.parse(existing.additionalImages || '[]');
      } catch (e) {}
      updateData.additionalImages = JSON.stringify([...existingImgs, ...newImgs]);
    }

    if (updateData.technologies && typeof updateData.technologies !== 'string') {
      updateData.technologies = JSON.stringify(updateData.technologies);
    }
    if (updateData.features && typeof updateData.features !== 'string') {
      updateData.features = JSON.stringify(updateData.features);
    }
    if (updateData.isFeatured !== undefined) {
      updateData.isFeatured = updateData.isFeatured === 'true' || updateData.isFeatured === true;
    }
    if (updateData.isVisible !== undefined) {
      updateData.isVisible = updateData.isVisible === 'true' || updateData.isVisible === true;
    }
    if (updateData.order !== undefined) {
      updateData.order = parseInt(updateData.order);
    }

    const updated = await prisma.project.update({
      where: { id },
      data: updateData,
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPDATE_PROJECT',
      details: `Updated project: ${updated.titleEn}`,
      req,
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating project.', error: error.message });
  }
}

/**
 * Admin: Delete project
 */
async function deleteProject(req, res) {
  try {
    const { id } = req.params;
    const project = await prisma.project.delete({ where: { id } });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'DELETE_PROJECT',
      details: `Deleted project: ${project.titleEn}`,
      req,
    });

    res.json({ message: 'Project deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting project.', error: error.message });
  }
}

module.exports = {
  getPublicProjects,
  getProjectById,
  getAllProjectsAdmin,
  createProject,
  updateProject,
  deleteProject,
};
