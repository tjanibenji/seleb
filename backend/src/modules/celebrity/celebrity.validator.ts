import { z } from 'zod';

// Fan card tier schema (for JSON structure)
const fanCardTierSchema = z.object({
  name: z.string().min(1, 'Tier name is required'),
  price: z.number().min(0, 'Price must be positive'),
  duration: z.enum(['1_YEAR', 'LIFETIME']).default('1_YEAR'),
  benefits: z.array(z.string()).default([]),
  description: z.string().optional(),
  isRecommended: z.boolean().default(false)
});

// Celebrity creation schema (Admin only)
export const createCelebritySchema = z.object({
  name: z.string()
    .min(1, 'Celebrity name is required')
    .min(2, 'Name must be at least 2 characters'),
    
  slug: z.string()
    .min(1, 'Slug is required')
    .min(2, 'Slug must be at least 2 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
    
  description: z.string()
    .optional(),
    
  category: z.string()
    .min(1, 'Category is required')
    .min(2, 'Category must be at least 2 characters'),
    
  bookingFee: z.number()
    .min(0, 'Booking fee must be positive')
    .default(0),
    
  donationCharities: z.array(z.string())
    .default([]),
    
  fanCardTiers: z.array(fanCardTierSchema)
    .optional()
    .default([]),
    
  avatar: z.string()
    .url('Avatar must be a valid URL')
    .optional(),
    
  isActive: z.boolean()
    .default(true),
    
  isFeatured: z.boolean()
    .default(false)
});

// Celebrity update schema (Admin only)
export const updateCelebritySchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .optional(),
    
  slug: z.string()
    .min(2, 'Slug must be at least 2 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
    
  description: z.string()
    .optional()
    .nullable(),
    
  category: z.string()
    .min(2, 'Category must be at least 2 characters')
    .optional(),
    
  bookingFee: z.number()
    .min(0, 'Booking fee must be positive')
    .optional(),
    
  donationCharities: z.array(z.string())
    .optional(),
    
  fanCardTiers: z.array(fanCardTierSchema)
    .optional(),
    
  avatar: z.string()
    .url('Avatar must be a valid URL')
    .optional()
    .nullable(),
    
  isActive: z.boolean()
    .optional(),
    
  isFeatured: z.boolean()
    .optional()
});

// Type inference from schemas
export type CreateCelebrityInput = z.infer<typeof createCelebritySchema>;
export type UpdateCelebrityInput = z.infer<typeof updateCelebritySchema>;
export type FanCardTier = z.infer<typeof fanCardTierSchema>;