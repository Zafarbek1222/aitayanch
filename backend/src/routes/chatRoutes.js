import { Router } from 'express';
import { chatController } from '../controllers/chatController.js';
import { authenticate } from '../middlewares/auth.js';
import { validate, schemas } from '../middlewares/validation.js';
import { auditLog } from '../middlewares/auditLogger.js';

const router = Router();

// All authenticated users can use chat
router.get('/conversations', authenticate, chatController.getConversations);
router.get('/messages/:otherUserId', authenticate, chatController.getMessages);
router.post('/messages', authenticate, auditLog('SEND_MESSAGE', 'ChatMessage'), validate(schemas.sendMessage), chatController.sendMessage);
router.put('/messages/:messageId/read', authenticate, chatController.markAsRead);
router.get('/unread-count', authenticate, chatController.getUnreadCount);
router.get('/issue/:issueId', authenticate, chatController.getMessagesByIssue);

export default router;
