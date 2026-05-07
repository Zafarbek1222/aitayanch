import { Router } from 'express';
import { locationController } from '../controllers/locationController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate, schemas } from '../middlewares/validation.js';
import { auditLog } from '../middlewares/auditLogger.js';

const router = Router();

router.get('/', locationController.getActiveLocations);
router.get('/all', authenticate, authorize('super_admin'), locationController.getAllLocations);
router.post('/', authenticate, authorize('super_admin'), auditLog('CREATE_LOCATION', 'Location'), validate(schemas.createLocation), locationController.createLocation);
router.put('/:id', authenticate, authorize('super_admin'), auditLog('UPDATE_LOCATION', 'Location'), locationController.updateLocation);
router.delete('/:id', authenticate, authorize('super_admin'), auditLog('DELETE_LOCATION', 'Location'), locationController.deleteLocation);

export default router;
