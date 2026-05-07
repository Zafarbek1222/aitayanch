import { Op } from 'sequelize';
import { ChatMessage, User, Issue } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getPagination } from '../utils/pagination.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const chatService = {
  async getConversations(userId, page, limit) {
    const { limit: l, offset, page: p } = getPagination(page, limit);

    // Get all unique users this user has chatted with
    const conversations = await ChatMessage.findAll({
      where: {
        [Op.or]: [{ senderId: userId }, { receiverId: userId }],
      },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'phone', 'role'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'phone', 'role'] },
        { model: Issue, as: 'issue', attributes: ['id', 'description', 'status'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: l,
      offset,
    });

    // Group by other user and get latest message
    const grouped = {};
    conversations.forEach(msg => {
      const otherUserId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      if (!grouped[otherUserId]) {
        grouped[otherUserId] = {
          user: msg.senderId === userId ? msg.receiver : msg.sender,
          lastMessage: msg,
          unreadCount: 0,
        };
      }
      if (msg.receiverId === userId && !msg.isRead) {
        grouped[otherUserId].unreadCount++;
      }
    });

    const result = Object.values(grouped);
    return ApiResponse.paginated(result, p, l, result.length);
  },

  async getMessages(userId, otherUserId, page, limit) {
    const { limit: l, offset, page: p } = getPagination(page, limit);

    const { rows, count } = await ChatMessage.findAndCountAll({
      where: {
        [Op.or]: [
          { senderId: userId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: userId },
        ],
      },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'role'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'role'] },
        { model: Issue, as: 'issue', attributes: ['id', 'description', 'status'] },
      ],
      order: [['createdAt', 'ASC']],
      limit: l,
      offset,
    });

    // Mark messages as read
    await ChatMessage.update(
      { isRead: true },
      {
        where: {
          senderId: otherUserId,
          receiverId: userId,
          isRead: false,
        },
      }
    );

    return ApiResponse.paginated(rows, p, l, count);
  },

  async sendMessage(senderId, receiverId, message, issueId = null) {
    const receiver = await User.findByPk(receiverId);
    if (!receiver) throw new AppError('Qabul qiluvchi topilmadi', 404);

    const chatMessage = await ChatMessage.create({
      senderId,
      receiverId,
      message,
      issueId,
    });

    // Include relations in response
    const messageWithRelations = await ChatMessage.findByPk(chatMessage.id, {
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'role'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'role'] },
        { model: Issue, as: 'issue', attributes: ['id', 'description', 'status'] },
      ],
    });

    return messageWithRelations;
  },

  async markAsRead(messageId, userId) {
    const message = await ChatMessage.findByPk(messageId);
    if (!message) throw new AppError('Xabar topilmadi', 404);
    if (message.receiverId !== userId) throw new AppError('Siz faqat oʻzingizga yuborilgan xabalarni oʻqilgan deb belgilashingiz mumkin', 403);

    await message.update({ isRead: true });
    return message;
  },

  async getUnreadCount(userId) {
    const count = await ChatMessage.count({
      where: {
        receiverId: userId,
        isRead: false,
      },
    });
    return { unreadCount: count };
  },

  async getMessagesByIssue(issueId, page, limit) {
    const { limit: l, offset, page: p } = getPagination(page, limit);

    const { rows, count } = await ChatMessage.findAndCountAll({
      where: { issueId },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'role'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'role'] },
        { model: Issue, as: 'issue', attributes: ['id', 'description', 'status'] },
      ],
      order: [['createdAt', 'ASC']],
      limit: l,
      offset,
    });

    return ApiResponse.paginated(rows, p, l, count);
  },
};
