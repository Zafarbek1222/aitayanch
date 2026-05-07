import { Router } from 'express';
import { issueController } from '../controllers/issueController.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate, schemas } from '../middlewares/validation.js';
import { auditLog } from '../middlewares/auditLogger.js';

const router = Router();

// User routes
router.post('/', authenticate, authorize('user'), auditLog('CREATE_ISSUE', 'Issue'), validate(schemas.createIssue), issueController.createIssue);
router.get('/my', authenticate, authorize('user'), issueController.getUserIssues);
router.get('/:id', authenticate, issueController.getIssueById);
router.post('/:id/confirm-resolution', authenticate, authorize('user'), validate(schemas.confirmResolution), issueController.confirmResolution);

// Staff routes
router.get('/staff/assigned', authenticate, authorize('staff'), issueController.getStaffIssues);
router.put('/:id/status', authenticate, authorize('staff', 'super_admin'), auditLog('UPDATE_ISSUE_STATUS', 'Issue'), validate(schemas.updateIssueStatus), issueController.updateIssueStatus);
router.post('/:id/notes', authenticate, authorize('staff', 'super_admin'), validate(schemas.addNote), issueController.addNote);
router.get('/:id/notes', authenticate, issueController.getIssueNotes);

// Admin routes
router.get('/admin/all', authenticate, authorize('super_admin'), issueController.getAllIssues);
router.get('/admin/stats', authenticate, authorize('super_admin'), issueController.getStats);
router.post('/:id/assign', authenticate, authorize('super_admin'), auditLog('ASSIGN_ISSUE', 'Issue'), issueController.assignIssue);

export default router;
