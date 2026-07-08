const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465, // true for port 465, false for 587/others
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
};

/**
 * Sends an email. Fails silently (logs a warning) so that email issues
 * never break the core HR workflow (registration, leave approval, etc).
 * Set EMAIL_DEV_MODE=true in .env to just log emails instead of sending them.
 */
const sendEmail = async ({ to, subject, html }) => {
  if (process.env.EMAIL_DEV_MODE === 'true') {
    console.log('\n--- EMAIL (dev mode, not actually sent) ---');
    console.log(`To: ${to}\nSubject: ${subject}\n${html}\n--------------------------------------------\n`);
    return { simulated: true };
  }

  try {
    const info = await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
    return info;
  } catch (err) {
    // Log and swallow the error — a failed notification email should not
    // fail the underlying request (e.g. leave approval should still succeed).
    console.error(`Failed to send email to ${to}:`, err.message);
    return null;
  }
};

module.exports = sendEmail;
