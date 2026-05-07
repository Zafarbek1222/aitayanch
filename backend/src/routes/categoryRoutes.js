import { Router } from 'express';
import { categoryController } from '../controllers/categoryController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate, schemas } from '../middlewares/validation.js';
import { auditLog } from '../middlewares/auditLogger.js';

const router = Router();

// Public: get active categories (for issue creation form)
router.get('/active', categoryController.getActiveCategories);
router.get('/stats', authenticate, authorize('super_admin'), categoryController.getCategoryStats);
router.get('/:id', authenticate, authorize('super_admin'), categoryController.getCategoryById);

// Admin-only: full CRUD
router.get('/', authenticate, authorize('super_admin'), categoryController.getAllCategories);
router.post('/', authenticate, authorize('super_admin'), auditLog('CREATE_CATEGORY', 'Category'), validate(schemas.createCategory), categoryController.createCategory);
router.put('/:id', authenticate, authorize('super_admin'), auditLog('UPDATE_CATEGORY', 'Category'), validate(schemas.updateCategory), categoryController.updateCategory);
router.delete('/:id', authenticate, authorize('super_admin'), auditLog('DELETE_CATEGORY', 'Category'), categoryController.deleteCategory);

export default router;
