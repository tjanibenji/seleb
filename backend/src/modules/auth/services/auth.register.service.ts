import { hashPassword } from '../../../utils/auth.js';
import { emailToUsername } from '../../../utils/helpers.js';
import { logInfo, logError } from '../../../utils/logger.js';
import { prisma } from '../../../lib/prisma.js';
import { sendWelcomeEmail } from '../../../utils/email/index.js';

export async function registerUser(email: string, password: string, name?: string, username?: string, phone?: string, country?: string) {
  try {
    // Basic validation
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Prepare user data
    const userData: any = {
      email,
      password: hashedPassword,
      username: username || emailToUsername(email),
      emailVerified: true
    };

    // Only add fields if they have a non-empty value
    if (name !== undefined && name !== '') userData.name = name;
    if (phone !== undefined && phone !== '') userData.phone = phone;
    if (country !== undefined && country !== '') userData.country = country;

    // Create user
    const user = await prisma.user.create({
      data: userData
    });

    // 🆕 Send welcome email immediately (no verification needed)
    await sendWelcomeEmail(email, name || undefined);

    logInfo('AuthRegister', 'User registered', { userId: user.id, email });

    // Return user without sensitive data
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.username,
      phone: user.phone,
      country: user.country,
      role: user.role,
      emailVerified: user.emailVerified
    };
  } catch (error: any) {
    // Handle unique constraint errors
    if (error.code === 'P2002') {
      const message = error.message.toLowerCase();

      if (message.includes('email')) {
        throw new Error('Email already registered');
      }
      if (message.includes('username')) {
        throw new Error('Username already taken');
      }
      throw new Error('A user with these details already exists');
    }

    // Log and rethrow
    logError('AuthRegister', 'Registration failed', {
      email,
      error: error.message
    });

    throw error;
  }
}
