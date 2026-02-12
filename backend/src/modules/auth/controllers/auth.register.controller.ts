import { Request, Response } from 'express';
import { success, error } from '../../../utils/apiResponse.js';
import { logError } from '../../../utils/logger.js';
import { registerUser } from '../services/auth.register.service.js';

// Register new user
export async function register(req: Request, res: Response) {
  try {
    const { email, password, name, username, phone, country } = req.body;
    const user = await registerUser(email, password, name, username, phone, country);
    
    res.status(201).json(success('Registration successful. Please check your email to verify.', user));
  } catch (err: any) {
    logError('AuthController', 'Register failed', { error: err.message });
    res.status(400).json(error(err.message));
  }
}