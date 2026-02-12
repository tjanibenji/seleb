import { FRONTEND_URLS } from './email.constants.js';
import type { ResetTemplateData, WelcomeTemplateData } from './email.types.js';

// Common HTML template parts
const COMMON_STYLES = `
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { padding: 30px; background: #f9f9f9; border-radius: 0 0 10px 10px; }
    .button { display: inline-block; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; }
    .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666; }
    .code-block { background: #f0f0f0; padding: 10px; border-radius: 5px; word-break: break-all; }
  </style>
`;

const COMMON_FOOTER = `
  <div class="footer">
    <p>© ${new Date().getFullYear()} Seleb. All rights reserved.</p>
    <p>This is an automated message, please do not reply to this email.</p>
  </div>
`;

// Helper to handle undefined names
const getName = (name?: string | undefined): string => name || '';

// Template functions
export const emailTemplates = {
  // 🆕 Removed: verification template

  // Password reset email
  passwordReset: (data: ResetTemplateData): string => {
    const name = getName(data.name);
    const url = FRONTEND_URLS.RESET_PASSWORD(data.token);

    return `
      <!DOCTYPE html>
      <html>
      <head>${COMMON_STYLES}</head>
      <body>
        <div class="header" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
          <h1>Password Reset 🔒</h1>
        </div>
        <div class="content">
          <h2>Reset Your Password</h2>
          <p>Hello${name ? ` ${name}` : ''},</p>
          <p>We received a request to reset your password.</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${url}" class="button" style="background: #f5576c;">Reset Password</a>
          </p>
          <p>Or copy this link:</p>
          <p class="code-block">${url}</p>
          <p><em>This link expires in 5 minutes.</em></p>
          <p style="color: #666; font-size: 14px;">
            If you didn't request this, please ignore this email.
          </p>
        </div>
        ${COMMON_FOOTER}
      </body>
      </html>
    `;
  },

  // Welcome email
  welcome: (data: WelcomeTemplateData): string => {
    const name = getName(data.name);

    return `
      <!DOCTYPE html>
      <html>
      <head>${COMMON_STYLES}</head>
      <body>
        <div class="header" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
          <h1>Welcome to Seleb! 🎉</h1>
          <p>Your beauty journey starts here</p>
        </div>
        <div class="content">
          <h2>Hello${name ? ` ${name}` : ''}!</h2>
          <p>Thank you for joining our community of beauty enthusiasts!</p>
          
          <div style="margin: 25px 0;">
            <h3>🎁 Get Started:</h3>
            <ul>
              <li>✨ Browse our curated beauty collection</li>
              <li>⭐ Save your favorite products</li>
              <li>🚚 Enjoy fast, reliable delivery</li>
              <li>🔒 Shop with secure payment</li>
            </ul>
          </div>
          
          <p style="text-align: center; margin: 30px 0;">
            <a href="${FRONTEND_URLS.PRODUCTS}" class="button" style="background: #43e97b;">Start Shopping</a>
          </p>
          
          <p>Have questions? Visit our <a href="${FRONTEND_URLS.LOGIN}">Help Center</a>.</p>
        </div>
        ${COMMON_FOOTER}
      </body>
      </html>
    `;
  },

  // Password changed notification
  passwordChanged: (data: WelcomeTemplateData): string => {
    const name = getName(data.name);

    return `
      <!DOCTYPE html>
      <html>
      <head>${COMMON_STYLES}</head>
      <body>
        <div class="header" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
          <h1>Password Updated ✅</h1>
        </div>
        <div class="content">
          <h2>Security Notification</h2>
          <p>Hello${name ? ` ${name}` : ''},</p>
          
          <div style="background: #d4edda; border-left: 4px solid #28a745; padding: 15px; margin: 20px 0;">
            <p><strong>✅ Your password was changed successfully.</strong></p>
          </div>
          
          <p><strong>Was this you?</strong></p>
          <p>If yes, no further action is needed.</p>
          <p>If not, please reset your password immediately:</p>
          <p style="text-align: center; margin: 20px 0;">
            <a href="${FRONTEND_URLS.RESET_PASSWORD('')}" class="button" style="background: #4facfe;">Reset Password</a>
          </p>
        </div>
        ${COMMON_FOOTER}
      </body>
      </html>
    `;
  }
};
