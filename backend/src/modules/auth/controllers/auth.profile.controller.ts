import { Request, Response } from 'express';
import { getCurrentUser, updateUserProfile, changeUserPassword } from '../services/auth.verify.service.js';
import { success, error } from '../../../utils/apiResponse.js';
import { logError } from '../../../utils/logger.js';

// Get current user profile
export async function getProfile(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json(error('Not authenticated'));
    }

    const user = await getCurrentUser(req.user.id);
    res.json(success('Profile retrieved', user));
  } catch (err: any) {
    logError('AuthController', 'Get profile failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Update user profile
export async function updateProfile(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json(error('Not authenticated'));
    }

    const updatedUser = await updateUserProfile(req.user.id, req.body);
    res.json(success('Profile updated successfully', updatedUser));
  } catch (err: any) {
    logError('AuthController', 'Update profile failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Change password
export async function changePassword(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json(error('Not authenticated'));
    }

    await changeUserPassword(req.user.id, req.body);
    res.json(success('Password changed successfully'));
  } catch (err: any) {
    logError('AuthController', 'Change password failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}
