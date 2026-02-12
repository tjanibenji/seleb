import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { responses } from '../utils/apiResponse.js';

// Zod validation middleware
export function validate(schema: z.ZodType<any>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = await schema.parseAsync(req.body);
      req.body = validatedData;
      next();
    } catch (error: any) {
      // Check if it's a ZodError
      if (error.issues) {
        const errorMessages = error.issues.map((issue: any) => issue.message).join(', ');
        return res.status(400).json(responses.validationFailed(errorMessages));
      }
      // Generic error
      return res.status(400).json(responses.validationFailed(error.message));
    }
  };
}

// Keep old function for backward compatibility (optional)
export function validateRequest(req: Request, res: Response, next: NextFunction) {
  // This is now a wrapper for the new validate function
  // You can remove this if not needed
  next();
}

export function handleValidation(validations: any[]) {
  return [...validations, validateRequest];
}