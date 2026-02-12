import nodemailer from 'nodemailer';
import { EMAIL_CONFIG, EMAIL_SUBJECTS } from './email.constants.js';
import { emailTemplates } from './email.templates.js';
import type { EmailOptions } from './email.types.js';

// Create transporter once
const transporter = nodemailer.createTransport({
  host: EMAIL_CONFIG.host,
  port: EMAIL_CONFIG.port,
  secure: EMAIL_CONFIG.secure,
  auth: {
    user: EMAIL_CONFIG.user,
    pass: EMAIL_CONFIG.pass
  },
  pool: true,
  maxConnections: 3,
  maxMessages: 50
});

// Verify connection on startup
transporter.verify()
  .then(() => console.log('✅ Email service connected'))
  .catch(err => console.error('❌ Email connection failed:', err.message));

// Core email sending function
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    const mailOptions = {
      from: EMAIL_CONFIG.from,
      ...options
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to ${options.to}: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to send email to ${options.to}:`, error);
    return false;
  }
}

// Helper to convert empty string to undefined (for strict TypeScript)
const prepareName = (name?: string): string | undefined => {
  return name === '' ? undefined : name;
};

// 🆕 Removed: sendVerificationEmail function

// Send password reset email
export async function sendPasswordResetEmail(
  email: string, 
  token: string, 
  name?: string
): Promise<boolean> {
  const html = emailTemplates.passwordReset({ 
    name: prepareName(name), 
    token 
  });
  
  return sendEmail({
    to: email,
    subject: EMAIL_SUBJECTS.PASSWORD_RESET,
    html
  });
}

// Send welcome email
export async function sendWelcomeEmail(
  email: string, 
  name?: string
): Promise<boolean> {
  const html = emailTemplates.welcome({ 
    name: prepareName(name) 
  });
  
  return sendEmail({
    to: email,
    subject: EMAIL_SUBJECTS.WELCOME,
    html
  });
}

// Send password changed notification
export async function sendPasswordChangedEmail(
  email: string, 
  name?: string
): Promise<boolean> {
  const html = emailTemplates.passwordChanged({ 
    name: prepareName(name) 
  });
  
  return sendEmail({
    to: email,
    subject: EMAIL_SUBJECTS.PASSWORD_CHANGED,
    html
  });
}

// Test connection
export async function testEmailConnection(): Promise<boolean> {
  try {
    await transporter.verify();
    return true;
  } catch (error) {
    return false;
  }
}