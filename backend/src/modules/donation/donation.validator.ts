import { z } from 'zod';

// Transaction status enum
export const TransactionStatusEnum = z.enum([
  'PENDING',
  'CONFIRMED',
  'COMPLETED',
  'REJECTED',
  'CANCELLED'
]);

// Create donation schema (public - can be anonymous)
export const createDonationSchema = z.object({
  // References
  celebrityId: z.string().min(1, 'Celebrity is required'),
  paymentMethodId: z.string().min(1, 'Payment method is required'),

  // Anonymous option
  isAnonymous: z.boolean().default(false),
  anonymousName: z.string()
    .min(2, 'Anonymous name must be at least 2 characters')
    .optional()
    .nullable(),

  // Donation details
  amount: z.number()
    .min(1, 'Amount must be at least $1'),
  
  charity: z.string()
    .min(1, 'Charity is required')
    .min(2, 'Charity must be at least 2 characters'),
  
  message: z.string()
    .max(500, 'Message cannot exceed 500 characters')
    .optional()
    .nullable(),

  // Contact info (required if not anonymous, optional if anonymous)
  fullName: z.string()
    .min(2, 'Full name must be at least 2 characters')
    .optional()
    .nullable(),
  
  email: z.string()
    .email('Invalid email format')
    .optional()
    .nullable(),

  // Payment proof (required for crypto payments)
  paymentProofImage: z.string()
    .url('Payment proof must be a valid URL')
    .min(1, 'Payment proof is required'),
  
  transactionHash: z.string()
    .min(1, 'Transaction hash is required')
}).refine((data) => {
  // If not anonymous, contact info is required
  if (!data.isAnonymous) {
    return data.fullName && data.email;
  }
  return true;
}, {
  message: 'Full name and email are required for non-anonymous donations',
  path: ['fullName']
});

// Update donation schema (admin only)
export const updateDonationSchema = z.object({
  charity: z.string().min(2).optional().nullable(),
  message: z.string().max(500).optional().nullable(),
  fullName: z.string().min(2).optional().nullable(),
  email: z.string().email().optional().nullable(),
  paymentProofImage: z.string().url().optional().nullable(),
  transactionHash: z.string().optional().nullable(),
  adminNotes: z.string().optional().nullable()
});

// Update donation status schema (admin only)
export const updateDonationStatusSchema = z.object({
  status: TransactionStatusEnum,
  adminNotes: z.string().optional()
});

// Type inference from schemas
export type CreateDonationInput = z.infer<typeof createDonationSchema>;
export type UpdateDonationInput = z.infer<typeof updateDonationSchema>;
export type UpdateDonationStatusInput = z.infer<typeof updateDonationStatusSchema>;
export type TransactionStatus = z.infer<typeof TransactionStatusEnum>;