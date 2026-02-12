import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
}

// Password verification
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Generate JWT access token
export function generateAccessToken(userId: string, email: string, role: string): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not configured');
  
  return jwt.sign(
    { userId, email, role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' } as jwt.SignOptions
  );
}

// Generate JWT refresh token
export function generateRefreshToken(userId: string): string {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new Error('JWT_REFRESH_SECRET not configured');
  
  return jwt.sign(
    { userId },
    secret,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' } as jwt.SignOptions
  );
}

// Verify JWT token
export function verifyToken(token: string, isRefresh = false): any {
  try {
    const secret = isRefresh ? process.env.JWT_REFRESH_SECRET : process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT secret not configured');
    
    return jwt.verify(token, secret);
  } catch {
    return null;
  }
}

// Generate email verification token
export function generateEmailToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Generate password reset token
export function generateResetToken(): string {
  return crypto.randomBytes(32).toString('hex');
}