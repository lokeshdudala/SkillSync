const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER || 'lokeshdudala996@gmail.com',
    pass: process.env.EMAIL_PASS || 'molj nzhp qron tcyh'
  }
});

// Verify connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Nodemailer configuration error:', error);
  } else {
    console.log('SkillSync Mail Server is configured and ready to dispatch notifications.');
  }
});

module.exports = transporter;
