import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware.js';
import { optionalAuth, requireAuth, requireRole } from '../../middleware/auth.middleware.js';
import { apiLimiter } from '../../middleware/rateLimit.middleware.js';
import * as donationController from './controllers/donation.controller.js';
import * as donationValidator from './donation.validator.js';

const router = Router();

// ============== PUBLIC ROUTES ==============
// Create donation (can be anonymous - no authentication required)
router.post('/', optionalAuth, apiLimiter, validate(donationValidator.createDonationSchema), donationController.create);

// ============== USER ROUTES (Authenticated) ==============
// Get user's donations
router.get('/my-donations', requireAuth, apiLimiter, donationController.getMyDonations);

// Get donation by ID (users can only access their own, admins can access all)
router.get('/:id', requireAuth, apiLimiter, donationController.getById);

// ============== ADMIN ROUTES ==============
// Get all donations with optional filters
router.get('/admin/all', requireAuth, requireRole(['ADMIN']), apiLimiter, donationController.getAll);

// Update donation
router.put('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(donationValidator.updateDonationSchema), donationController.update);

// Update donation status
router.put('/admin/:id/status', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(donationValidator.updateDonationStatusSchema), donationController.updateStatus);

// Delete donation (hard delete)
router.delete('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, donationController.remove);

export default router;