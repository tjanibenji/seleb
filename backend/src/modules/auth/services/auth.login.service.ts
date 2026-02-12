import { prisma } from '../../../lib/prisma.js';
import { verifyPassword, generateAccessToken, generateRefreshToken } from '../../../utils/auth.js';
import { getExpiryDate } from '../../../utils/helpers.js';
import { logInfo, logError } from '../../../utils/logger.js';

export async function loginUser(email: string, password: string) {
  try {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check password
    const isValidPassword = await verifyPassword(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // Generate tokens
    const accessToken = generateAccessToken(user.id, user.email, user.role);
    const refreshToken = generateRefreshToken(user.id);

    // Store refresh token in database
    const refreshTokenExpiry = getExpiryDate(24 * 7); // 7 days
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: refreshTokenExpiry
      }
    });

    logInfo('AuthLogin', 'User logged in', { userId: user.id });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        role: user.role,
        emailVerified: user.emailVerified
      }
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logError('AuthLogin', 'Login failed', { email, error: errorMessage });
    throw error;
  }
}