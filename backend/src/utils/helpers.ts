import crypto from 'crypto';

// Generate secure random token (for email verification, password reset)
export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Parse JWT time string formats (e.g., "7d", "24h", "15m", "60s") to hours
export function parseTimeStringToHours(timeStr: string): number {
  const match = timeStr.match(/^(\d+)([smhd])$/);
  
  if (!match || !match[1] || !match[2]) {
    throw new Error(`Invalid time format: ${timeStr}. Use format like "7d", "24h", "15m", "60s"`);
  }
  
  const value = parseInt(match[1], 10);
  const unit = match[2];
  
  switch (unit) {
    case 's': return value / 3600;        // seconds to hours
    case 'm': return value / 60;          // minutes to hours
    case 'h': return value;               // hours
    case 'd': return value * 24;          // days to hours
    default: throw new Error(`Unknown time unit: ${unit}`);
  }
}

// Create expiry date X hours from now
export function getExpiryDate(hours: number): Date {
  const date = new Date();
  date.setHours(date.getHours() + hours);
  return date;
}

// 🆕 Create expiry date from time string (e.g., "7d", "24h", "15m")
export function getExpiryDateFromTimeString(timeStr?: string): Date {
  const hours = parseTimeStringToHours(timeStr || '7d');
  return getExpiryDate(hours);
}

// 🆕 Create expiry date X minutes from now
export function getExpiryDateFromMinutes(minutes: number): Date {
  const date = new Date();
  date.setMinutes(date.getMinutes() + minutes);
  return date;
}

// Check if a date is expired
export function isExpired(date: Date): boolean {
  return date < new Date();
}

// Simple email validation
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Basic password strength check
export function isStrongPassword(password: string): boolean {
  if (password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/\d/.test(password)) return false;
  return true;
}

// Clean input - remove extra spaces and trim
export function cleanInput(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

// Format phone number - keep only digits
export function formatPhone(phone: string): string {
  return phone.replace(/\D/g, '');
}

// Generate username from email
export function emailToUsername(email: string): string {
  return (email.split('@')[0] ?? '').replace(/[^a-zA-Z0-9]/g, '_');
}

// Delay function (for testing/rate limiting)
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}