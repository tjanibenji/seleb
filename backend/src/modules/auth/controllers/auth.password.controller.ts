import { Request, Response } from 'express';
import { forgotPassword, resetPassword } from '../services/auth.password.service.js';
import { success, error } from '../../../utils/apiResponse.js';
import { logError } from '../../../utils/logger.js';

// Forgot password
export async function forgotPasswordCtrl(req: Request, res: Response) {
  try {
    const { email } = req.body;
    await forgotPassword(email);
    
    res.json(success('Password reset email sent. Please check your inbox.'));
  } catch (err: any) {
    logError('AuthController', 'Forgot password failed', { email: req.body.email, error: err.message });
    res.status(400).json(error(err.message));
  }
}

// Reset password
export async function resetPasswordCtrl(req: Request, res: Response) {
  try {
    const { token, password } = req.body;
    await resetPassword(token, password);
    
    res.json(success('Password reset successful'));
  } catch (err: any) {
    logError('AuthController', 'Reset password failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}