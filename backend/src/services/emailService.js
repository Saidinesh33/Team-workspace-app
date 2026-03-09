import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    auth: {
      user: config.email.user,
      pass: config.email.pass,
    },
  });
};

export const sendVerificationEmail = async (to, token) => {
  const transporter = createTransporter();
  const verifyUrl = `${config.clientUrl}/verify-email?token=${token}`;

  await transporter.sendMail({
    from: config.email.from,
    to,
    subject: 'Verify your email — Team Workspace',
    html: `
      <h2>Welcome to Team Workspace!</h2>
      <p>Click the link below to verify your email address:</p>
      <a href="${verifyUrl}" style="background:#4F46E5;color:#fff;padding:10px 20px;border-radius:5px;text-decoration:none;">
        Verify Email
      </a>
      <p>This link expires in 24 hours.</p>
      <p>If you didn't create an account, you can ignore this email.</p>
    `,
  });
};

export const sendPasswordResetEmail = async (to, token) => {
  const transporter = createTransporter();
  const resetUrl = `${config.clientUrl}/reset-password?token=${token}`;

  await transporter.sendMail({
    from: config.email.from,
    to,
    subject: 'Password Reset — Team Workspace',
    html: `
      <h2>Reset your password</h2>
      <p>Click the link below to reset your password:</p>
      <a href="${resetUrl}" style="background:#EF4444;color:#fff;padding:10px 20px;border-radius:5px;text-decoration:none;">
        Reset Password
      </a>
      <p>This link expires in 10 minutes.</p>
      <p>If you didn't request this, you can ignore this email.</p>
    `,
  });
};

export const sendNotificationEmail = async (to, subject, body) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: config.email.from,
    to,
    subject,
    html: `<p>${body}</p>`,
  });
};
