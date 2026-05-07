import { chatService } from '../services/chatService.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const chatController = {
  async getConversations(req, res, next) {
    try {
      const { page, limit } = req.query;
      const result = await chatService.getConversations(req.user.id, page, limit);
      res.json(result);
    } catch (error) { next(error); }
  },

  async getMessages(req, res, next) {
    try {
      const { otherUserId } = req.params;
      const { page, limit } = req.query;
      const result = await chatService.getMessages(req.user.id, otherUserId, page, limit);
      res.json(result);
    } catch (error) { next(error); }
  },

  async sendMessage(req, res, next) {
    try {
      const { receiverId, message, issueId } = req.body;
      const chatMessage = await chatService.sendMessage(req.user.id, receiverId, message, issueId);
      res.status(201).json(ApiResponse.success(chatMessage, 'Message sent', 201));
    } catch (error) { next(error); }
  },

  async markAsRead(req, res, next) {
    try {
      const { messageId } = req.params;
      const message = await chatService.markAsRead(messageId, req.user.id);
      res.json(ApiResponse.success(message, 'Message marked as read'));
    } catch (error) { next(error); }
  },

  async getUnreadCount(req, res, next) {
    try {
      const result = await chatService.getUnreadCount(req.user.id);
      res.json(ApiResponse.success(result));
    } catch (error) { next(error); }
  },

  async getMessagesByIssue(req, res, next) {
    try {
      const { issueId } = req.params;
      const { page, limit } = req.query;
      const result = await chatService.getMessagesByIssue(issueId, page, limit);
      res.json(result);
    } catch (error) { next(error); }
  },
};
