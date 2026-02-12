import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware.js';
import { requireAuth, requireRole } from '../../middleware/auth.middleware.js';
import { apiLimiter } from '../../middleware/rateLimit.middleware.js';
import * as celebrityController from './controllers/celebrity.method.controller.js';
import * as celebrityValidator from './celebrity.validator.js';

const router = Router();

// Public routes
router.get('/', apiLimiter, celebrityController.getActive);

// Admin routes (require authentication + admin role)
router.get('/admin', requireAuth, requireRole(['ADMIN']), apiLimiter, celebrityController.getAll);
router.get('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, celebrityController.getById);
router.get('/:slug', apiLimiter, celebrityController.getBySlug); // Public routes
router.post('/admin', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(celebrityValidator.createCelebritySchema), celebrityController.create);
router.put('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, validate(celebrityValidator.updateCelebritySchema), celebrityController.update);
router.delete('/admin/:id', requireAuth, requireRole(['ADMIN']), apiLimiter, celebrityController.remove); // Safe delete
router.delete('/admin/:id/force', requireAuth, requireRole(['ADMIN']), celebrityController.forceDelete); // Nuclear delete
router.put('/admin/:id/toggle-status', requireAuth, requireRole(['ADMIN']), apiLimiter, celebrityController.toggleStatus);
router.put('/admin/:id/toggle-featured', requireAuth, requireRole(['ADMIN']), apiLimiter, celebrityController.toggleFeatured);

export default router;