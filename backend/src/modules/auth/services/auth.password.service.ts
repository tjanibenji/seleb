import { prisma } from '../../../lib/prisma.js';
import { hashPassword, generateResetToken } from '../../../utils/auth.js';
import { sendPasswordResetEmail, sendPasswordChangedEmail } from '../../../utils/email/index.js';
import { getExpiryDateFromMinutes } from '../../../utils/helpers.js';
import { logInfo, logError } from '../../../utils/logger.js';

export async function forgotPassword(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      // Don't reveal if user exists for security
      return true;
    }

    // Generate reset token
    const resetToken = generateResetToken();
    const resetExpiry = getExpiryDateFromMinutes(Number(process.env.RESET_TOKEN_EXPIRY_MINUTES) || 5);

    // Update user with reset token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry: resetExpiry
      }
    });

    // Send reset email
    await sendPasswordResetEmail(email, resetToken, user.name || undefined);

    logInfo('AuthPassword', 'Password reset requested', { userId: user.id });
    return true;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logError('AuthPassword', 'Forgot password failed', { email, error: errorMessage });
    throw error;
  }
}

export async function resetPassword(token: string, newPassword: string) {
  try {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date() // Token not expired
        }
      }
    });

    if (!user) {
      throw new Error('Invalid or expired reset token');
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update user
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null
      }
    });

    // Revoke all refresh tokens for security
    await prisma.refreshToken.updateMany({
      where: { userId: user.id },
      data: { revokedAt: new Date() }
    });

    // Send notification email
    await sendPasswordChangedEmail(user.email, user.name || undefined);

    logInfo('AuthPassword', 'Password reset successful', { userId: user.id });
    return true;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logError('AuthPassword', 'Password reset failed', { token, error: errorMessage });
    throw error;
  }
}
