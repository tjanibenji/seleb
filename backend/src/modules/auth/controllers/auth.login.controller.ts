import { Request, Response } from 'express';
import { loginUser } from '../services/auth.login.service.js';
import { success, error } from '../../../utils/apiResponse.js';
import { logError, logInfo } from '../../../utils/logger.js';

// Login user
export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  
  try {
    // Basic validation
    if (!email || !password) {
      return res.status(400).json(error('Email and password are required'));
    }

    const result = await loginUser(email, password);
    
    // Set refresh token as HTTP-only cookie
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict', // or 'lax' for cross-site requests
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/api/auth/refresh-token' // Optional: restrict to refresh endpoint
    });
    
    // 🆕 Add some security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    
    logInfo('AuthController', 'Login successful', { email });
    
    res.json(success('Login successful', {
      accessToken: result.accessToken,
      user: result.user
    }));
  } catch (err: any) {
    logError('AuthController', 'Login failed', { 
      email: email || 'no email provided', 
      error: err.message 
    });
    
    // 🆕 Use appropriate status codes
    const statusCode = err.message.includes('credentials') ? 401 : 400;
    res.status(statusCode).json(error(err.message));
  }
}