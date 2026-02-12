// Email configuration from environment
export const EMAIL_CONFIG = {
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_SECURE === 'true',
  user: process.env.EMAIL_USER || '',
  pass: (process.env.EMAIL_PASS || '').replace(/\s/g, ''),
  from: process.env.EMAIL_FROM || `"Seleb" <${process.env.EMAIL_USER}>`
} as const;

// Email subjects
export const EMAIL_SUBJECTS = {
  // 🆕 Removed: VERIFICATION subject
  PASSWORD_RESET: 'Reset Your Password - Seleb',
  PASSWORD_CHANGED: 'Password Changed - Seleb',
  WELCOME: 'Welcome to Seleb! 🎉',
  ORDER_CONFIRMATION: 'Order Confirmed - Seleb',
  ORDER_SHIPPED: 'Your Order Has Shipped! - Seleb'
} as const;

// Frontend URLs for email links
export const FRONTEND_URLS = {
  // 🆕 Removed: VERIFICATION URL
  RESET_PASSWORD: (token: string) => `${process.env.FRONTEND_URL}/reset-password?token=${token}`,
  LOGIN: `${process.env.FRONTEND_URL}/login`,
  PRODUCTS: `${process.env.FRONTEND_URL}/products`
} as const;
