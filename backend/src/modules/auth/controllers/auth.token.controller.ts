import { Request, Response } from 'express';
import { refreshAccessToken, logoutUser } from '../services/auth.token.service.js';
import { success, error } from '../../../utils/apiResponse.js';
import { logError } from '../../../utils/logger.js';

// Refresh access token
export async function refreshToken(req: Request, res: Response) {
  try {
    // 🎯 Get refresh token from COOKIE (not body)
    const refreshToken = req.cookies.refreshToken;
    
    if (!refreshToken) {
      return res.status(401).json(error('No refresh token provided'));
    }
    
    const result = await refreshAccessToken(refreshToken);
    
    // Update cookie with NEW refresh token
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/api/auth/refresh-token' // Optional: same as login
    });
    
    // Return only new access token (frontend doesn't need to handle refresh token)
    res.json(success('Token refreshed', {
      accessToken: result.accessToken
    }));
  } catch (err: any) {
    logError('AuthController', 'Refresh token failed', { error: err.message });
    
    // Clear invalid cookie
    res.clearCookie('refreshToken');
    
    res.status(401).json(error(err.message));
  }
}

// Logout user
export async function logout(req: Request, res: Response) {
  try {
    // Get refresh token from COOKIE
    const refreshToken = req.cookies.refreshToken;
    
    if (refreshToken) {
      await logoutUser(refreshToken);
    }
    
    // Clear refresh token cookie
    res.clearCookie('refreshToken', {
      path: '/api/auth/refresh-token' // Must match cookie path
    });
    
    res.json(success('Logged out successfully'));
  } catch (err: any) {
    logError('AuthController', 'Logout failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}