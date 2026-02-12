import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware.js';
import { requireAuth, requireRole } from '../../middleware/auth.middleware.js';
import { apiLimiter } from '../../middleware/rateLimit.middleware.js';
import * as paymentMethodController from './controllers/payment.method.controller.js';
import * as paymentMethodValidator from './payment.method.validator.js';

const router = Router();

// Public routes
router.get('/', apiLimiter, paymentMethodController.getActive);

// Admin routes (require authentication + admin role)
router.get('/admin', requireAuth, requireRole(['ADMIN']), apiLimiter, paymentMethodController.getAll);
router.get('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, paymentMethodController.getById);
router.post('/admin', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(paymentMethodValidator.createPaymentMethodSchema), paymentMethodController.create);
router.put('/admin/reorder', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(paymentMethodValidator.reorderPaymentMethodsSchema), paymentMethodController.reorder);
router.put('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(paymentMethodValidator.updatePaymentMethodSchema), paymentMethodController.update);
router.delete('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, paymentMethodController.remove);
router.delete('/admin/:id/force', requireAuth, requireRole(['ADMIN']), apiLimiter, paymentMethodController.forceDelete);
router.put('/admin/:id/toggle', requireAuth, requireRole(['ADMIN']), apiLimiter, paymentMethodController.toggleStatus);

export default router;