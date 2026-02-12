import { prisma } from '../../../lib/prisma.js';
import { verifyPassword, hashPassword } from '../../../utils/auth.js';
import { logInfo, logError } from '../../../utils/logger.js';
import { Prisma } from '../../../generated/prism/client.js';

export async function getCurrentUser(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        username: true,
        phone: true,
        country: true,
        role: true,
        emailVerified: true,
        avatar: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logError('AuthVerify', 'Get user failed', { userId, error: errorMessage });
    throw error;
  }
}

// Type for update profile data
export interface UpdateProfileData {
  name?: string | null;
  username?: string | null;
  phone?: string | null;
  country?: string | null;
  avatar?: string | null;
}

// Update user profile with proper uniqueness checking
export async function updateUserProfile(userId: string, updateData: UpdateProfileData) {
  try {
    // Get current user to check what we're updating
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { username: true, phone: true }
    });

    if (!currentUser) {
      throw new Error('User not found');
    }

    // Build update object with only provided fields
    const updateObj: Partial<UpdateProfileData> = {};

    // Simple fields that don't need uniqueness checks
    if (updateData.name !== undefined) {
      updateObj.name = updateData.name || null;
    }

    if (updateData.country !== undefined) {
      updateObj.country = updateData.country || null;
    }

    if (updateData.avatar !== undefined) {
      updateObj.avatar = updateData.avatar || null;
    }

    // 🆕 Username - check uniqueness if changing
    if (updateData.username !== undefined) {
      // Allow empty string to clear username
      if (updateData.username === '' || updateData.username === null) {
        updateObj.username = null;
      } else if (updateData.username !== currentUser.username) {
        // Check if new username is available
        const existingUser = await prisma.user.findUnique({
          where: { username: updateData.username }
        });

        if (existingUser && existingUser.id !== userId) {
          throw new Error('Username already taken');
        }

        updateObj.username = updateData.username;
      }
    }

    // 🆕 Phone - NO uniqueness check (phone is not unique in schema)
    if (updateData.phone !== undefined) {
      if (updateData.phone === '' || updateData.phone === null) {
        updateObj.phone = null;
      } else {
        // Simply update the phone without checking uniqueness
        updateObj.phone = updateData.phone;
      }
    }

    // If no fields to update, return current user
    if (Object.keys(updateObj).length === 0) {
      return await getCurrentUser(userId);
    }

    // Perform the update
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateObj as Prisma.UserUpdateInput,
      select: {
        id: true,
        email: true,
        name: true,
        username: true,
        phone: true,
        country: true,
        role: true,
        emailVerified: true,
        avatar: true,
        createdAt: true,
        updatedAt: true
      }
    });

    logInfo('AuthVerify', 'Profile updated', {
      userId,
      updatedFields: Object.keys(updateObj)
    });

    return updatedUser;
  } catch (error) {
    // 🆕 Handle Prisma unique constraint violations
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        const target = error.meta?.target as string[] | undefined;

        if (target?.includes('username')) {
          throw new Error('Username already taken');
        }
        // Phone is NOT unique, so no check needed

        throw new Error('Update failed: duplicate value detected');
      }
    }

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logError('AuthVerify', 'Update profile failed', { userId, error: errorMessage });
    throw error;
  }
}

// Type for change password data
export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

// Change user password
export async function changeUserPassword(userId: string, passwordData: ChangePasswordData) {
  try {
    const { currentPassword, newPassword } = passwordData;

    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true }
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isValidPassword = await verifyPassword(currentPassword, user.password);
    if (!isValidPassword) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    // Revoke all refresh tokens for security (force re-login on all devices)
    await prisma.refreshToken.updateMany({
      where: { userId },
      data: { revokedAt: new Date() }
    });

    logInfo('AuthVerify', 'Password changed', { userId });
    return true;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logError('AuthVerify', 'Change password failed', { userId, error: errorMessage });
    throw error;
  }
}
