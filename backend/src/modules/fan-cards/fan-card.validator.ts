import { z } from 'zod';

// Transaction status enum
export const TransactionStatusEnum = z.enum([
  'PENDING',
  'CONFIRMED',
  'COMPLETED',
  'REJECTED',
  'CANCELLED'
]);

// Fan card tier enum
export const FanCardTierEnum = z.enum([
  'SILVER',
  'GOLD',
  'PLATINUM'
]);

// Create fan card schema
export const createFanCardSchema = z.object({
  // References
  celebrityId: z.string().min(1, 'Celebrity is required'),
  paymentMethodId: z.string().min(1, 'Payment method is required'),

  // Membership Details
  tier: FanCardTierEnum,
  tierPrice: z.number()
    .min(1, 'Tier price must be at least $1'),

  // Member Info
  fullName: z.string()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name cannot exceed 100 characters'),
  
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
  
  phone: z.string()
    .min(1, 'Phone is required')
    .regex(/^\+?[\d\s-()]+$/, 'Invalid phone number format'),
  
  dateOfBirth: z.string()
    .optional()
    .nullable(),

  // Shipping
  shippingAddress: z.string()
    .min(5, 'Shipping address must be at least 5 characters')
    .optional()
    .nullable(),

  // Payment Proof
  paymentProofImage: z.string()
    .url('Payment proof must be a valid URL')
    .min(1, 'Payment proof is required'),
  
  transactionHash: z.string()
    .min(1, 'Transaction hash is required')
});

// Update fan card schema (admin only)
export const updateFanCardSchema = z.object({
  tier: FanCardTierEnum.optional(),
  tierPrice: z.number().min(1).optional(),
  fullName: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().regex(/^\+?[\d\s-()]+$/).optional(),
  dateOfBirth: z.string().optional().nullable(),
  shippingAddress: z.string().min(5).optional().nullable(),
  paymentProofImage: z.string().url().optional().nullable(),
  transactionHash: z.string().optional().nullable(),
  adminNotes: z.string().optional().nullable()
});

// Update fan card status schema (admin only)
export const updateFanCardStatusSchema = z.object({
  status: TransactionStatusEnum,
  adminNotes: z.string().optional()
});

// Update shipping status schema (admin only)
export const updateShippingStatusSchema = z.object({
  trackingNumber: z.string()
    .min(1, 'Tracking number is required')
    .max(50, 'Tracking number too long'),
  adminNotes: z.string().optional(),
  shippedAt: z.string().optional().default(() => new Date().toISOString())
});

// Type inference from schemas
export type CreateFanCardInput = z.infer<typeof createFanCardSchema>;
export type UpdateFanCardInput = z.infer<typeof updateFanCardSchema>;
export type UpdateFanCardStatusInput = z.infer<typeof updateFanCardStatusSchema>;
export type UpdateShippingStatusInput = z.infer<typeof updateShippingStatusSchema>;
export type FanCardTier = z.infer<typeof FanCardTierEnum>;
export type TransactionStatus = z.infer<typeof TransactionStatusEnum>;