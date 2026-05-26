const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp-mail.outlook.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: 'automation@maishabank.com',
    pass: 'test.test800'
  }
});

async function sendEmail(to, subject, text, html, replyTo) {
  try {
    const mailOptions = {
      from: '"Leave Management System" <automation@maishabank.com>',
      to,
      subject,
      text,
      html
    };
    if (replyTo) {
      mailOptions.replyTo = replyTo;
    }
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
  } catch (error) {
    console.error('Email send error:', error.message);
    // For development: log the email content to console instead of failing
    console.log('\n========== EMAIL WOULD BE SENT ==========');
    console.log('TO:', to);
    console.log('SUBJECT:', subject);
    console.log('BODY:\n', text);
    if (replyTo) console.log('REPLY-TO:', replyTo);
    console.log('========================================\n');
  }
}

module.exports = { sendEmail };