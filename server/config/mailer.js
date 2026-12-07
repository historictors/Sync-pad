const nodemailer = require('nodemailer');

async function sendMail({ to, subject, html }) {
  if (!process.env.EMAIL_USER) {
    console.log('=== SYNCPAD DEV EMAIL (EMAIL_USER not set) ===');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(html);
    console.log('==============================================');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error('Email send failed:', err.message);
    const error = new Error('Could not send email');
    error.statusCode = 500;
    throw error;
  }
}

module.exports = { sendMail };
