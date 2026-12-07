const fs = require('fs');
const path = require('path');
const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');

const uploadsDir = path.join(__dirname, '../../uploads');

/**
 * List files in Central Admin File Manager
 */
async function getMediaFiles(req, res) {
  try {
    const { category, search } = req.query;

    const files = await prisma.mediaFile.findMany({
      where: {
        ...(category && category !== 'all' ? { category } : {}),
        ...(search ? { originalName: { contains: search } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(files);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching media files.', error: error.message });
  }
}

/**
 * Upload single/multiple files directly to File Manager
 */
async function uploadMediaFiles(req, res) {
  try {
    if (!req.files || req.files.length === 0) {
      if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });
      req.files = [req.file];
    }

    const uploadedRecords = [];

    for (const file of req.files) {
      let subfolder = 'documents';
      if (file.mimetype.startsWith('image/')) subfolder = 'images';
      else if (file.mimetype.startsWith('video/')) subfolder = 'videos';

      const publicPath = `/uploads/${subfolder}/${file.filename}`;

      const record = await prisma.mediaFile.create({
        data: {
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          path: publicPath,
          category: subfolder,
          uploadedByUserId: req.user.id,
        },
      });
      uploadedRecords.push(record);
    }

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPLOAD_FILE_MANAGER',
      details: `Uploaded ${uploadedRecords.length} files`,
      req,
    });

    res.status(201).json({ message: 'Files uploaded successfully.', files: uploadedRecords });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading files.', error: error.message });
  }
}

/**
 * Rename media file
 */
async function renameMediaFile(req, res) {
  try {
    const { id } = req.params;
    const { newName } = req.body;
    if (!newName) return res.status(400).json({ message: 'New name is required.' });

    const fileRecord = await prisma.mediaFile.update({
      where: { id },
      data: { originalName: newName },
    });

    res.json({ message: 'File renamed.', file: fileRecord });
  } catch (error) {
    res.status(500).json({ message: 'Error renaming file.' });
  }
}

/**
 * Delete media file
 */
async function deleteMediaFile(req, res) {
  try {
    const { id } = req.params;
    const fileRecord = await prisma.mediaFile.findUnique({ where: { id } });
    if (!fileRecord) return res.status(404).json({ message: 'File record not found.' });

    // Try deleting physical file
    const physicalPath = path.join(__dirname, '../../', fileRecord.path);
    if (fs.existsSync(physicalPath)) {
      try { fs.unlinkSync(physicalPath); } catch (e) {}
    }

    await prisma.mediaFile.delete({ where: { id } });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'DELETE_FILE_MANAGER',
      details: `Deleted file ${fileRecord.originalName}`,
      req,
    });

    res.json({ message: 'File deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting file.', error: error.message });
  }
}

module.exports = {
  getMediaFiles,
  uploadMediaFiles,
  renameMediaFile,
  deleteMediaFile,
};
