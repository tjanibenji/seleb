import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware.js';
import { requireAuth } from '../../middleware/auth.middleware.js';
import * as authController from './auth.controller.js';
import * as authValidator from './auth.validator.js';
import { authLimiter, emailLimiter, apiLimiter } from '../../middleware/rateLimit.middleware.js';

const router = Router();

// Public routes
router.post('/register', authLimiter, validate(authValidator.registerSchema), authController.register);
router.post('/login', authLimiter, validate(authValidator.loginSchema), authController.login);
router.post('/forgot-password', emailLimiter, validate(authValidator.forgotPasswordSchema), authController.forgotPassword);
router.post('/refresh-token', apiLimiter, validate(authValidator.refreshTokenSchema), authController.refreshToken);
router.post('/reset-password', apiLimiter, validate(authValidator.resetPasswordSchema), authController.resetPassword);

// Protected routes (require authentication)
router.post('/logout', requireAuth, apiLimiter, validate(authValidator.refreshTokenSchema), authController.logout);
router.get('/me', requireAuth, apiLimiter, authController.getProfile);
router.put('/me', requireAuth, apiLimiter, validate(authValidator.updateProfileSchema), authController.updateProfile);
router.put('/change-password', requireAuth, apiLimiter, validate(authValidator.changePasswordSchema), authController.changePassword);

// Protected routes

export default router;