import { notificationService } from '../services/notificationService.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const notificationController = {
  async getUserNotifications(req, res, next) {
    try {
      const { page, limit, unreadOnly } = req.query;
      const result = await notificationService.getUserNotifications(req.user.id, page, limit, unreadOnly);
      res.json(result);
    } catch (error) { next(error); }
  },

  async markAsRead(req, res, next) {
    try {
      const notification = await notificationService.markAsRead(req.params.id, req.user.id);
      res.json(ApiResponse.success(notification, 'Notification marked as read'));
    } catch (error) { next(error); }
  },

  async markAllAsRead(req, res, next) {
    try {
      const result = await notificationService.markAllAsRead(req.user.id);
      res.json(ApiResponse.success(result));
    } catch (error) { next(error); }
  },

  async getUnreadCount(req, res, next) {
    try {
      const result = await notificationService.getUnreadCount(req.user.id);
      res.json(ApiResponse.success(result));
    } catch (error) { next(error); }
  },
};
