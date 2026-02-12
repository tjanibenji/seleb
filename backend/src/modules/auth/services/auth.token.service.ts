import { prisma } from '../../../lib/prisma.js';
import { verifyToken, generateAccessToken, generateRefreshToken } from '../../../utils/auth.js';
import { getExpiryDate } from '../../../utils/helpers.js';
import { logInfo, logError } from '../../../utils/logger.js';

export async function refreshAccessToken(refreshToken: string) {
  try {
    // Verify refresh token
    const decoded = verifyToken(refreshToken, true); // true = refresh token
    if (!decoded || typeof decoded !== 'object' || !('userId' in decoded)) {
      throw new Error('Invalid refresh token');
    }

    // Check if token exists in database and is not revoked
    const tokenRecord = await prisma.refreshToken.findFirst({
      where: {
        token: refreshToken,
        userId: String(decoded.userId),
        revokedAt: null,
        expiresAt: {
          gt: new Date() // Not expired
        }
      },
      include: { user: true }
    });

    if (!tokenRecord) {
      throw new Error('Invalid or expired refresh token');
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(
      tokenRecord.user.id,
      tokenRecord.user.email,
      tokenRecord.user.role
    );

    // 🆕 TOKEN ROTATION: Generate new refresh token
    const newRefreshToken = generateRefreshToken(tokenRecord.user.id);
    const newRefreshTokenExpiry = getExpiryDate(24 * 7); // 7 days

    // 🆕 Revoke old refresh token
    await prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() }
    });

    // 🆕 Create new refresh token record
    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: tokenRecord.user.id,
        expiresAt: newRefreshTokenExpiry
      }
    });

    logInfo('AuthToken', 'Token refreshed and rotated', { userId: tokenRecord.user.id });

    return { 
      accessToken: newAccessToken,
      refreshToken: newRefreshToken // 🆕 Return new refresh token!
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logError('AuthToken', 'Token refresh failed', { error: errorMessage });
    throw error;
  }
}

export async function logoutUser(refreshToken: string) {
  try {
    // Revoke the refresh token
    await prisma.refreshToken.updateMany({
      where: { token: refreshToken },
      data: { revokedAt: new Date() }
    });

    logInfo('AuthToken', 'User logged out');
    return true;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logError('AuthToken', 'Logout failed', { error: errorMessage });
    throw error;
  }
}