const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const backupDir = path.join(__dirname, '../../backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

/**
 * Create a full ZIP backup of database and uploaded media files
 */
async function createBackup() {
  return new Promise((resolve, reject) => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `backup-${timestamp}.zip`;
    const outputPath = path.join(backupDir, filename);

    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      const stats = fs.statSync(outputPath);
      resolve({
        filename,
        path: outputPath,
        size: stats.size,
        createdAt: new Date(),
      });
    });

    archive.on('error', (err) => reject(err));

    archive.pipe(output);

    // 1. Append database file if exists
    const dbPath = path.join(__dirname, '../../prisma/dev.db');
    if (fs.existsSync(dbPath)) {
      archive.file(dbPath, { name: 'dev.db' });
    }

    // 2. Append uploads folder if exists
    const uploadsPath = path.join(__dirname, '../../uploads');
    if (fs.existsSync(uploadsPath)) {
      archive.directory(uploadsPath, 'uploads');
    }

    archive.finalize();
  });
}

/**
 * List all existing backups
 */
function listBackups() {
  if (!fs.existsSync(backupDir)) return [];
  const files = fs.readdirSync(backupDir);
  return files
    .filter((f) => f.endsWith('.zip'))
    .map((filename) => {
      const filePath = path.join(backupDir, filename);
      const stats = fs.statSync(filePath);
      return {
        filename,
        size: stats.size,
        createdAt: stats.birthtime,
      };
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

/**
 * Delete backup file
 */
function deleteBackup(filename) {
  const filePath = path.join(backupDir, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    return true;
  }
  return false;
}

module.exports = { createBackup, listBackups, deleteBackup, backupDir };
