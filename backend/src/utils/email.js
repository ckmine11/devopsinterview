const nodemailer = require("nodemailer");

const createTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("[Email] SMTP credentials not set. Emails will not be sent.");
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "465", 10),
    secure: parseInt(process.env.SMTP_PORT || "465", 10) === 465, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html, attachments }) => {
  const transporter = createTransporter();
  if (!transporter) return false;

  const mailOptions = {
    from: process.env.EMAIL_FROM || '"DevOps Mastery" <noreply@devopsmastery.in>',
    to,
    subject,
    html,
    attachments,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email] Sent to ${to}: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`[Email] Failed to send email to ${to}:`, error.message);
    return false;
  }
};

const getWelcomeTemplate = (name) => `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaec; border-radius: 10px;">
  <h2 style="color: #6366f1; text-align: center;">Welcome to DevOps Mastery, ${name}! 🚀</h2>
  <p>Hi ${name},</p>
  <p>Thank you for registering. We are thrilled to have you on board!</p>
  <p>You can now proceed to purchase the Ultimate DevOps Interview Mastery Bundle and start your journey towards cracking top DevOps interviews.</p>
  <div style="text-align: center; margin: 30px 0;">
    <a href="${process.env.FRONTEND_URL}/dashboard" style="background-color: #6366f1; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Go to Dashboard</a>
  </div>
  <p>If you have any questions, feel free to reply to this email.</p>
  <p>Best regards,<br>The DevOps Mastery Team</p>
</div>
`;

const getReceiptTemplate = (name) => `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaec; border-radius: 10px;">
  <h2 style="color: #10b981; text-align: center;">Payment Approved! 🎉</h2>
  <p>Hi ${name},</p>
  <p>Great news! Your payment for the <strong>Ultimate DevOps Interview Mastery Bundle</strong> has been successfully verified and approved.</p>
  <p>You now have full access to download the bundle from your dashboard.</p>
  <div style="text-align: center; margin: 30px 0;">
    <a href="${process.env.FRONTEND_URL}/dashboard" style="background-color: #10b981; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Download Your Bundle</a>
  </div>
  <p>Happy learning and good luck with your interviews!</p>
  <p>Best regards,<br>The DevOps Mastery Team</p>
</div>
`;

const getPasswordResetTemplate = (name, resetUrl) => `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaec; border-radius: 10px;">
  <h2 style="color: #f43f5e; text-align: center;">Password Reset Request</h2>
  <p>Hi ${name},</p>
  <p>We received a request to reset your password. Click the button below to set a new password. This link is valid for 1 hour.</p>
  <div style="text-align: center; margin: 30px 0;">
    <a href="${resetUrl}" style="background-color: #f43f5e; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
  </div>
  <p>If you did not request this, please ignore this email.</p>
  <p>Best regards,<br>The DevOps Mastery Team</p>
</div>
`;

module.exports = {
  sendEmail,
  getWelcomeTemplate,
  getReceiptTemplate,
  getPasswordResetTemplate,
};
