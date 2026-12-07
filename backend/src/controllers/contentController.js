const prisma = require('../config/db');
const { logActivity } = require('../utils/activityLogger');
const { sendEmail } = require('../services/emailService');

/**
 * Get all site settings & content configuration
 */
async function getAllSettings(req, res) {
  try {
    const settingsList = await prisma.siteSetting.findMany();
    const settingsMap = {};

    settingsList.forEach((s) => {
      try {
        settingsMap[s.key] = JSON.parse(s.value);
      } catch (e) {
        settingsMap[s.key] = s.value;
      }
    });

    res.json(settingsMap);
  } catch (error) {
    res.status(500).json({ message: 'Error loading settings.', error: error.message });
  }
}

/**
 * Save / Update a setting by key
 */
async function updateSettingByKey(req, res) {
  try {
    const { key } = req.params;
    const { value } = req.body;

    const stringifiedValue = typeof value === 'object' ? JSON.stringify(value) : String(value);

    const setting = await prisma.siteSetting.upsert({
      where: { key },
      update: { value: stringifiedValue },
      create: { key, value: stringifiedValue },
    });

    await logActivity({
      userId: req.user.id,
      userName: req.user.name,
      action: 'UPDATE_SITE_SETTING',
      details: `Updated setting key: ${key}`,
      req,
    });

    res.json({ message: `Setting '${key}' updated successfully.`, setting: JSON.parse(setting.value) });
  } catch (error) {
    res.status(500).json({ message: 'Error updating setting.', error: error.message });
  }
}

/**
 * Upload English / Turkish CV file directly from device
 */
async function uploadCv(req, res) {
  try {
    const { lang } = req.body; // 'en' or 'tr'
    if (!req.file) return res.status(400).json({ message: 'CV PDF file is required.' });

    const cvPath = `/uploads/cv/${req.file.filename}`;

    const existingSetting = await prisma.siteSetting.findUnique({ where: { key: 'cv_files' } });
    let cvConfig = { cvEnUrl: '', cvTrUrl: '', isVisible: true, buttonTextEn: 'Download Resume / CV', buttonTextTr: 'Özgeçmiş / CV İndir' };

    if (existingSetting && existingSetting.value) {
      try { cvConfig = JSON.parse(existingSetting.value); } catch (e) {}
    }

    if (lang === 'tr') {
      cvConfig.cvTrUrl = cvPath;
      if (!cvConfig.cvEnUrl) cvConfig.cvEnUrl = cvPath;
    } else {
      cvConfig.cvEnUrl = cvPath;
      if (!cvConfig.cvTrUrl) cvConfig.cvTrUrl = cvPath;
    }

    await prisma.siteSetting.upsert({
      where: { key: 'cv_files' },
      update: { value: JSON.stringify(cvConfig) },
      create: { key: 'cv_files', value: JSON.stringify(cvConfig) },
    });

    res.json({ message: 'CV uploaded successfully.', cvFiles: cvConfig });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading CV.', error: error.message });
  }
}

/**
 * Send Test Email using configured SMTP settings
 */
async function sendTestEmail(req, res) {
  try {
    const { targetEmail } = req.body;
    if (!targetEmail) return res.status(400).json({ message: 'Target email address is required.' });

    const result = await sendEmail({
      to: targetEmail,
      subject: 'SMTP Configuration Test - Sayif Portfolio',
      html: `
        <h2>SMTP Email Test Successful!</h2>
        <p>This is a test notification sent from your <strong>Sayif Portfolio Admin Panel</strong>.</p>
        <p>Your SMTP mail settings are working properly.</p>
      `,
    });

    if (result.success) {
      res.json({ message: `Test email sent successfully to ${targetEmail}!` });
    } else {
      res.status(400).json({ message: 'Failed to send test email.', error: result.error });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error testing SMTP.', error: error.message });
  }
}

module.exports = {
  getAllSettings,
  updateSettingByKey,
  uploadCv,
  sendTestEmail,
};
