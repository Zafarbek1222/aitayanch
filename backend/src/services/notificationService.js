import { Notification } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getPagination } from '../utils/pagination.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const notificationService = {
  async getUserNotifications(userId, page, limit, unreadOnly) {
    const { limit: l, offset, page: p } = getPagination(page, limit);
    const where = { userId };
    if (unreadOnly === 'true') where.isRead = false;

    const { rows, count } = await Notification.findAndCountAll({
      where,
      limit: l,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return ApiResponse.paginated(rows, p, l, count);
  },

  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOne({ where: { id: notificationId, userId } });
    if (!notification) throw new AppError('Bildirishnoma topilmadi', 404);
    await notification.update({ isRead: true });
    return notification;
  },

  async markAllAsRead(userId) {
    await Notification.update({ isRead: true }, { where: { userId, isRead: false } });
    return { message: 'All notifications marked as read' };
  },

  async getUnreadCount(userId) {
    const count = await Notification.count({ where: { userId, isRead: false } });
    return { unreadCount: count };
  },
};
