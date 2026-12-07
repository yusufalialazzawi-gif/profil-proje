const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

/**
 * Get public videos (visible only)
 */
async function getPublicVideos(req, res) {
  try {
    const { classification } = req.query;
    const where = { isVisible: true };
    if (classification && classification !== 'All') {
      where.classification = classification;
    }

    const videos = await prisma.video.findMany({
      where,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });

    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching videos.', error: error.message });
  }
}

/**
 * Admin: Get all videos
 */
async function getAllVideosAdmin(req, res) {
  try {
    const videos = await prisma.video.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin videos.', error: error.message });
  }
}

/**
 * Admin: Create Video
 */
async function createVideo(req, res) {
  try {
    const { titleEn, titleTr, descriptionEn, descriptionTr, classification, externalUrl, order, isVisible } = req.body;

    let videoUrl = req.body.videoUrl || '';
    let thumbnailUrl = req.body.thumbnailUrl || '';

    if (req.files) {
      if (req.files.videoFile && req.files.videoFile[0]) {
        videoUrl = `/uploads/videos/${req.files.videoFile[0].filename}`;
      }
      if (req.files.thumbnailFile && req.files.thumbnailFile[0]) {
        thumbnailUrl = `/uploads/images/${req.files.thumbnailFile[0].filename}`;
      }
    }

    if (!videoUrl && !externalUrl) {
      return res.status(400).json({ message: 'Please provide either a video file upload or an external video URL.' });
    }

    const video = await prisma.video.create({
      data: {
        titleEn,
        titleTr,
        descriptionEn,
        descriptionTr,
        classification: classification || 'short',
        videoUrl: videoUrl || externalUrl,
        thumbnailUrl: thumbnailUrl || null,
        externalUrl: externalUrl || null,
        order: order ? parseInt(order) : 0,
        isVisible: isVisible === undefined ? true : isVisible === 'true' || isVisible === true,
      },
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'CREATE_VIDEO',
      details: `Added video: ${video.titleEn}`,
      req,
    });

    res.status(201).json(video);
  } catch (error) {
    res.status(500).json({ message: 'Error creating video.', error: error.message });
  }
}

/**
 * Admin: Update Video
 */
async function updateVideo(req, res) {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (req.files) {
      if (req.files.videoFile && req.files.videoFile[0]) {
        updateData.videoUrl = `/uploads/videos/${req.files.videoFile[0].filename}`;
      }
      if (req.files.thumbnailFile && req.files.thumbnailFile[0]) {
        updateData.thumbnailUrl = `/uploads/images/${req.files.thumbnailFile[0].filename}`;
      }
    }

    if (updateData.order !== undefined) updateData.order = parseInt(updateData.order);
    if (updateData.isVisible !== undefined) updateData.isVisible = updateData.isVisible === 'true' || updateData.isVisible === true;

    const updated = await prisma.video.update({
      where: { id },
      data: updateData,
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPDATE_VIDEO',
      details: `Updated video: ${updated.titleEn}`,
      req,
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating video.', error: error.message });
  }
}

/**
 * Admin: Delete Video
 */
async function deleteVideo(req, res) {
  try {
    const { id } = req.params;
    const video = await prisma.video.delete({ where: { id } });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'DELETE_VIDEO',
      details: `Deleted video: ${video.titleEn}`,
      req,
    });

    res.json({ message: 'Video deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting video.', error: error.message });
  }
}

module.exports = {
  getPublicVideos,
  getAllVideosAdmin,
  createVideo,
  updateVideo,
  deleteVideo,
};
