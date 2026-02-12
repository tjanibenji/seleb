import { z } from 'zod';

// Transaction status enum
export const TransactionStatusEnum = z.enum([
  'PENDING',
  'CONFIRMED',
  'COMPLETED',
  'REJECTED',
  'CANCELLED'
]);

// Create booking schema (User creates booking)
export const createBookingSchema = z.object({
  // References
  celebrityId: z.string().min(1, 'Celebrity is required'),
  paymentMethodId: z.string().min(1, 'Payment method is required'),

  // Event Details
  eventType: z.string().min(1, 'Event type is required').min(2, 'Event type must be at least 2 characters'),
  eventName: z.string().optional(),
  location: z.string().min(1, 'Location is required').min(3, 'Location must be at least 3 characters'),
  eventDate: z.string().min(1, 'Event date is required'), // Will be converted to DateTime
  eventTime: z.string().min(1, 'Event time is required'),
  duration: z.number().int().min(1, 'Duration must be at least 1 hour'),

  // User Contact
  fullName: z.string().min(1, 'Full name is required').min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  phone: z.string().min(1, 'Phone is required').regex(/^\+?[\d\s-()]+$/, 'Invalid phone number format'),
  gender: z.string().optional(),

  // Requirements
  specialRequests: z.string().optional(),

  // Payment Proof
  paymentProofImage: z.string().url('Payment proof must be a valid URL').optional(),
  transactionHash: z.string().optional()
});

// Update booking schema (Admin can update)
export const updateBookingSchema = z.object({
  // Event Details
  eventType: z.string().min(2, 'Event type must be at least 2 characters').optional(),
  eventName: z.string().optional().nullable(),
  location: z.string().min(3, 'Location must be at least 3 characters').optional(),
  eventDate: z.string().optional(), // Will be converted to DateTime
  eventTime: z.string().optional(),
  duration: z.number().int().min(1, 'Duration must be at least 1 hour').optional(),

  // User Contact
  fullName: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email format').optional(),
  phone: z.string().regex(/^\+?[\d\s-()]+$/, 'Invalid phone number format').optional(),
  gender: z.string().optional().nullable(),

  // Requirements
  specialRequests: z.string().optional().nullable(),

  // Payment Proof
  paymentProofImage: z.string().url('Payment proof must be a valid URL').optional().nullable(),
  transactionHash: z.string().optional().nullable(),

  // Admin fields
  adminNotes: z.string().optional().nullable()
});

// Update booking status schema (Admin only)
export const updateBookingStatusSchema = z.object({
  status: TransactionStatusEnum,
  adminNotes: z.string().optional()
});

// Type inference from schemas
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingInput = z.infer<typeof updateBookingSchema>;
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;
export type TransactionStatus = z.infer<typeof TransactionStatusEnum>;