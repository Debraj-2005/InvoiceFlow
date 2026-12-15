const nodemailer = require('nodemailer');

function createSmtpTransport() {
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = (process.env.SMTP_USER || '').trim();
  // Google displays App Passwords in groups separated by spaces; SMTP expects
  // the contiguous passcode, so normalize whitespace when reading the env var.
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');

  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !pass) {
    throw new Error('SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS must be configured');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

async function sendAuthEmail({ to, subject, text, html }) {
  const transporter = createSmtpTransport();
  return transporter.sendMail({
    from: process.env.SMTP_USER.trim(),
    to,
    subject,
    text,
    html,
  });
}

module.exports = { sendAuthEmail };
