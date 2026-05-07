import { Router } from 'express';
import { userController } from '../controllers/userController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate, schemas } from '../middlewares/validation.js';
import { auditLog } from '../middlewares/auditLogger.js';

const router = Router();

router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, userController.updateProfile);

// Admin routes
router.get('/', authenticate, authorize('super_admin'), userController.getAllUsers);
router.get('/:id', authenticate, authorize('super_admin'), userController.getUserById);

// Staff management (admin only)
router.get('/staff/all', authenticate, authorize('super_admin'), userController.getStaffMembers);
router.post('/staff', authenticate, authorize('super_admin'), auditLog('CREATE_STAFF', 'User'), validate(schemas.createStaff), userController.createStaff);
router.put('/staff/:id', authenticate, authorize('super_admin'), auditLog('UPDATE_STAFF', 'User'), validate(schemas.updateStaff), userController.updateStaff);
router.delete('/staff/:id', authenticate, authorize('super_admin'), auditLog('DELETE_STAFF', 'User'), userController.deleteStaff);

export default router;
