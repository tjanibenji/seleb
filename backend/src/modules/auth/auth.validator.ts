import { z } from 'zod';
import { isStrongPassword } from '../../utils/helpers.js';

// NOTE: Uniqueness validation removed from Zod schemas
// Database unique constraints handle this + error handling in services

// Register schema
export const registerSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
    // Uniqueness checked by database constraint
    
  password: z.string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .refine(isStrongPassword, {
      message: 'Password must contain uppercase, lowercase, and numbers'
    }),
    
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .optional(),
    
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .optional(),
    // Uniqueness checked by database constraint
    
  // Phone field with validation
  phone: z.string()
    .regex(/^\+?[\d\s-()]+$/, 'Invalid phone number format')
    .optional(),
    // Uniqueness checked by database constraint (if you add @unique)
    
  // Country field (optional)
  country: z.string()
    .min(2, 'Country must be at least 2 characters')
    .optional()
});

// Login schema
export const loginSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
    
  password: z.string()
    .min(1, 'Password is required')
});

// Refresh token schema
export const refreshTokenSchema = z.object({
  refreshToken: z.string()
    .min(1, 'Refresh token is required')
});

// Forgot password schema
export const forgotPasswordSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email format')
});

// Reset password schema
export const resetPasswordSchema = z.object({
  token: z.string()
    .min(1, 'Token is required'),
    
  password: z.string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .refine(isStrongPassword, {
      message: 'Password must contain uppercase, lowercase, and numbers'
    })
});

// Change password schema
export const changePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, 'Current password is required'),
    
  newPassword: z.string()
    .min(1, 'New password is required')
    .min(8, 'Password must be at least 8 characters')
    .refine(isStrongPassword, {
      message: 'Password must contain uppercase, lowercase, and numbers'
    })
});

// Update profile schema
export const updateProfileSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .optional(),
    
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .optional(),
    // Uniqueness checked in service layer
    
  phone: z.string()
    .regex(/^\+?[\d\s-()]+$/, 'Invalid phone number format')
    .optional(),
    // Uniqueness checked in service layer (if you add @unique to schema)
    
  country: z.string()
    .min(2, 'Country must be at least 2 characters')
    .optional(),
    
  avatar: z.string()
    .url('Invalid avatar URL')
    .optional()
});

// Type inference from schemas
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;