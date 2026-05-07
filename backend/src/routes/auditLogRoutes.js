import { Router } from 'express';
import { auditLogController } from '../controllers/auditLogController.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', authenticate, authorize('super_admin'), auditLogController.getAuditLogs);

export default router;
