const path = require('path');
const fs = require('fs');
const { createBackup, listBackups, deleteBackup, backupDir } = require('../services/backupService');
const { logActivity } = require('../utils/activityLogger');

async function getBackupsList(req, res) {
  try {
    const list = listBackups();
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error listing backups.' });
  }
}

async function triggerBackup(req, res) {
  try {
    const backupInfo = await createBackup();

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'CREATE_BACKUP',
      details: `Created backup archive: ${backupInfo.filename}`,
      req,
    });

    res.status(201).json({ message: 'System backup created successfully.', backup: backupInfo });
  } catch (error) {
    res.status(500).json({ message: 'Error creating system backup.', error: error.message });
  }
}

async function downloadBackupFile(req, res) {
  try {
    const { filename } = req.params;
    const filePath = path.join(backupDir, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Backup file not found.' });
    }
    res.download(filePath, filename);
  } catch (error) {
    res.status(500).json({ message: 'Error downloading backup file.' });
  }
}

async function removeBackup(req, res) {
  try {
    const { filename } = req.params;
    const success = deleteBackup(filename);
    if (success) {
      await logActivity({
        userId: req.user.id,
        userName: req.user.name,
        action: 'DELETE_BACKUP',
        details: `Deleted backup file ${filename}`,
        req,
      });
      res.json({ message: 'Backup deleted.' });
    } else {
      res.status(404).json({ message: 'Backup file not found.' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error deleting backup.' });
  }
}

module.exports = {
  getBackupsList,
  triggerBackup,
  downloadBackupFile,
  removeBackup,
};
