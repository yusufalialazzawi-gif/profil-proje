const nodemailer = require('nodemailer');
const prisma = require('../config/db');

/**
 * Send email notification using Nodemailer SMTP settings from environment or DB configuration
 */
async function sendEmail({ to, subject, html, text }) {
  try {
    // 1. Check if SMTP configuration exists in SiteSettings database
    const smtpSetting = await prisma.siteSetting.findUnique({ where: { key: 'smtp_config' } });
    let config = {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
      senderName: 'Sayif Portfolio',
      senderEmail: process.env.SMTP_USER || 'notifications@sayif.dev',
      enabled: true,
    };

    if (smtpSetting && smtpSetting.value) {
      try {
        const parsed = JSON.parse(smtpSetting.value);
        config = { ...config, ...parsed };
      } catch (e) {}
    }

    if (!config.enabled) {
      console.log(`ℹ️ SMTP email sending is disabled in settings. Skipping email to: ${to}`);
      return { success: false, reason: 'SMTP disabled' };
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: {
        user: config.username || config.user,
        pass: config.password || config.pass,
      },
    });

    const mailOptions = {
      from: `"${config.senderName}" <${config.senderEmail}>`,
      to,
      subject,
      text: text || html.replace(/<[^>]*>?/gm, ''),
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✉️ Email sent successfully to ${to} (MessageId: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`⚠️ Failed to send email to ${to}:`, error.message);
    return { success: false, error: error.message };
  }
}

module.exports = { sendEmail };
