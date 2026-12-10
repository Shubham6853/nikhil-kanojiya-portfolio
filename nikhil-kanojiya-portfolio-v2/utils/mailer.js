const nodemailer = require('nodemailer');

function isMailerConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.NOTIFY_EMAIL);
}

function createTransporter() {
  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function sendInquiryAlert(inquiry) {
  if (!isMailerConfigured()) return { sent: false, reason: 'SMTP not configured in .env' };
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"Portfolio Inquiry" <${process.env.SMTP_USER}>`,
    to: process.env.NOTIFY_EMAIL,
    replyTo: inquiry.email,
    subject: `New Inquiry: ${inquiry.service} — from ${inquiry.name}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e5e5;border-radius:16px;">
        <h2 style="margin:0 0 12px;color:#111;">New Portfolio Inquiry</h2>
        <p style="margin:4px 0;"><strong>Client:</strong> ${inquiry.name} (${inquiry.email})</p>
        <p style="margin:4px 0;"><strong>Service:</strong> ${inquiry.service}</p>
        <p style="margin:4px 0;"><strong>Budget:</strong> ${inquiry.budget}</p>
        <p style="margin:4px 0;"><strong>Received:</strong> ${new Date(inquiry.date).toLocaleString('en-IN')}</p>
        <hr style="border:none;border-top:1px solid #eee;margin:16px 0;" />
        <p style="white-space:pre-wrap;color:#333;line-height:1.6;">${inquiry.message}</p>
      </div>
    `
  });
  return { sent: true };
}

module.exports = { sendInquiryAlert, isMailerConfigured };
