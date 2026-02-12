import { z } from 'zod';

// Payment method creation schema
export const createPaymentMethodSchema = z.object({
  name: z.string().min(1, 'Payment method name is required').min(2, 'Name must be at least 2 characters'),

  walletAddress: z.string().min(1, 'Wallet address is required').min(10, 'Wallet address must be at least 10 characters'),

  qrCodeImage: z.string().url('QR code must be a valid URL').optional(),

  isActive: z.boolean().default(true),

  sortOrder: z.number().int().min(0).default(0)
});

// Payment method update schema
export const updatePaymentMethodSchema = z.object({
  name: z.string().min(2).optional(),

  walletAddress: z.string().min(10, 'Wallet address must be at least 10 characters').optional(),

  qrCodeImage: z.string().url().optional().nullable(),

  isActive: z.boolean().optional(),

  sortOrder: z.number().int().min(0).optional()
});

// Reorder schema
export const reorderPaymentMethodsSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      sortOrder: z.number().int().min(0)
    })
  )
});

// Types
export type CreatePaymentMethodInput = z.infer<typeof createPaymentMethodSchema>;
export type UpdatePaymentMethodInput = z.infer<typeof updatePaymentMethodSchema>;
export type ReorderPaymentMethodsInput = z.infer<typeof reorderPaymentMethodsSchema>;