import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware.js';
import { requireAuth, requireRole } from '../../middleware/auth.middleware.js';
import { apiLimiter } from '../../middleware/rateLimit.middleware.js';
import * as bookingController from './controllers/booking.controller.js';
import * as bookingValidator from './booking.validator.js';

const router = Router();

// ============== USER ROUTES (Authenticated) ==============

// Get current user's bookings
router.get('/my-bookings', requireAuth, apiLimiter, bookingController.getMyBookings);

// Get booking by ID (users can only access their own, admins can access all)
router.get('/:id', requireAuth, apiLimiter, bookingController.getById);

// Create booking
router.post('/', requireAuth, apiLimiter, validate(bookingValidator.createBookingSchema), bookingController.create);

// Cancel booking (user can only cancel their own PENDING bookings)
router.put('/:id/cancel', requireAuth, apiLimiter, bookingController.cancel);

// ============== ADMIN ROUTES ==============

// Get all bookings with optional filters
router.get('/admin/all', requireAuth, requireRole(['ADMIN']), apiLimiter, bookingController.getAll);

// Update booking
router.put('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(bookingValidator.updateBookingSchema), bookingController.update);

// Update booking status
router.put('/admin/:id/status', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(bookingValidator.updateBookingStatusSchema), bookingController.updateStatus);

// Delete booking (hard delete)
router.delete('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, bookingController.remove);

export default router;