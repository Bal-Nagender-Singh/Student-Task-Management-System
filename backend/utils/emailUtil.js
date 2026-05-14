const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOTP = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your ITMS Verification Code',
    text: `Your OTP for ITMS is: ${otp}. It will expire in 10 minutes.`,
  };
  await transporter.sendMail(mailOptions);
};

const sendRegistrationEmail = async (email, name) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Registration Successful - ITMS',
    text: `Hi ${name},\n\nYou have successfully registered for the Internship & Task Management System. Your account is currently pending admin approval. We will notify you once it is approved.\n\nBest regards,\nITMS Team`,
  };
  await transporter.sendMail(mailOptions);
};

const sendApprovalEmail = async (email, name) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Account Approved - ITMS',
    text: `Hi ${name},\n\nGreat news! Your account has been approved by the admin. You can now login to the portal and access your dashboard.\n\nLogin here: http://localhost:5173/login\n\nBest regards,\nITMS Team`,
  };
  await transporter.sendMail(mailOptions);
};

module.exports = { sendOTP, sendRegistrationEmail, sendApprovalEmail };
