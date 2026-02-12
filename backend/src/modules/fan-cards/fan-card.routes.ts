import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware.js';
import { requireAuth, requireRole } from '../../middleware/auth.middleware.js';
import { apiLimiter } from '../../middleware/rateLimit.middleware.js';
import * as fanCardController from './controllers/fan-card.controller.js';
import * as fanCardValidator from './fan-card.validator.js';

const router = Router();

// ============== USER ROUTES (Authenticated) ==============

// Get current user's fan cards
router.get('/my-fan-cards', requireAuth, apiLimiter, fanCardController.getMyFanCards);

// Get fan card by ID (users can only access their own, admins can access all)
router.get('/:id', requireAuth, apiLimiter, fanCardController.getById);

// Create fan card
router.post('/', requireAuth, apiLimiter, validate(fanCardValidator.createFanCardSchema), fanCardController.create);

// ============== ADMIN ROUTES ==============

// Get all fan cards with optional filters
router.get('/admin/all', requireAuth, requireRole(['ADMIN']), apiLimiter, fanCardController.getAll);

// Update fan card
router.put('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(fanCardValidator.updateFanCardSchema), fanCardController.update);

// Update fan card status
router.put('/admin/:id/status', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(fanCardValidator.updateFanCardStatusSchema), fanCardController.updateStatus);

// Mark fan card as shipped (with tracking number)
router.put('/admin/:id/ship', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(fanCardValidator.updateShippingStatusSchema), fanCardController.markAsShipped);

// Delete fan card (hard delete)
router.delete('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, fanCardController.remove);

export default router;
