import { Op } from 'sequelize';
import { Issue, IssueNote, User, Location, Notification, Category } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';
import { getPagination, buildSearchQuery, buildFilterQuery } from '../utils/pagination.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { notifyIssueStatusChange, notifyResolutionConfirmation, notifyStaffAssignment } from '../utils/notificationHelper.js';

export const issueService = {
  async createIssue(userId, data) {
    const user = await User.findByPk(userId);
    if (!user) throw new AppError('Foydalanuvchi topilmadi', 404);

    const issue = await Issue.create({
      ...data,
      userId,
      locationId: user.locationId,
      status: 'pending',
    });

    return issue;
  },

  async getUserIssues(userId, page, limit, status) {
    const { limit: l, offset, page: p } = getPagination(page, limit);
    const filterQuery = status ? { status } : {};

    const { rows, count } = await Issue.findAndCountAll({
      where: { userId, ...filterQuery },
      include: [
        { model: User, as: 'assignedStaff', attributes: ['id', 'name'] },
        { model: Location, as: 'location', attributes: ['id', 'name'] },
        { model: Category, as: 'category', attributes: ['id', 'name', 'nameUz', 'color', 'icon'] },
      ],
      limit: l,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return ApiResponse.paginated(rows, p, l, count);
  },

  async getIssueById(issueId, userId, role) {
    const where = { id: issueId };
    if (role === 'user') where.userId = userId;

    const issue = await Issue.findOne({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'phone'] },
        { model: User, as: 'assignedStaff', attributes: ['id', 'name'] },
        { model: User, as: 'reassignedFromStaff', attributes: ['id', 'name'] },
        { model: Location, as: 'location', attributes: ['id', 'name'] },
        { model: Category, as: 'category', attributes: ['id', 'name', 'nameUz', 'color', 'icon'] },
        {
          model: IssueNote,
          as: 'notes',
          include: [{ model: User, as: 'staff', attributes: ['id', 'name'] }],
          where: role === 'user' ? { isInternal: false } : {},
          required: false,
          order: [['createdAt', 'DESC']],
        },
      ],
    });

    if (!issue) throw new AppError('Muammo topilmadi', 404);
    return issue;
  },

  async getStaffIssues(staffId, page, limit, status) {
    const { limit: l, offset, page: p } = getPagination(page, limit);
    const filterQuery = status ? { status } : {};

    const { rows, count } = await Issue.findAndCountAll({
      where: { assignedStaffId: staffId, ...filterQuery },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'phone'] },
        { model: Location, as: 'location', attributes: ['id', 'name'] },
        { model: User, as: 'reassignedFromStaff', attributes: ['id', 'name'] },
        { model: Category, as: 'category', attributes: ['id', 'name', 'nameUz', 'color', 'icon'] },
      ],
      limit: l,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return ApiResponse.paginated(rows, p, l, count);
  },

  async getAllIssues(page, limit, status, locationId, categoryId, search, startDate, endDate) {
    const { limit: l, offset, page: p } = getPagination(page, limit);
    const filterQuery = buildFilterQuery({ status, locationId, categoryId });
    const searchQuery = buildSearchQuery(['description'], search);

    const dateQuery = {};
    if (startDate) dateQuery[Op.gte] = new Date(startDate);
    if (endDate) dateQuery[Op.lte] = new Date(endDate);
    const dateFilter = (startDate || endDate) ? { createdAt: dateQuery } : {};

    const { rows, count } = await Issue.findAndCountAll({
      where: { ...searchQuery, ...filterQuery, ...dateFilter },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'phone'] },
        { model: User, as: 'assignedStaff', attributes: ['id', 'name'] },
        { model: Location, as: 'location', attributes: ['id', 'name'] },
        { model: Category, as: 'category', attributes: ['id', 'name', 'nameUz', 'color', 'icon'] },
      ],
      limit: l,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return ApiResponse.paginated(rows, p, l, count);
  },

  async updateIssueStatus(issueId, staffId, data) {
    const issue = await Issue.findByPk(issueId);
    if (!issue) throw new AppError('Muammo topilmadi', 404);

    const { status, assignedStaffId } = data;

    // Validate transitions
    const validTransitions = {
      pending: ['in_progress', 'redirected'],
      in_progress: ['completed', 'redirected'],
      redirected: ['in_progress', 'redirected'],
      reopened: ['in_progress', 'redirected'],
      completed: [],
    };

    if (!validTransitions[issue.status]?.includes(status)) {
      throw new AppError(`Holatni ${issue.status} dan ${status} ga oʻzgartirib boʻlmaydi`, 400);
    }

    const updateData = { status };

    if (status === 'redirected') {
      if (!assignedStaffId) throw new AppError('Yoʻnaltirishda yangi xodimni koʻrsatish shart', 400);
      const newStaff = await User.findByPk(assignedStaffId);
      if (!newStaff || newStaff.role !== 'staff') throw new AppError('Notoʻgʻri xodim', 400);
      updateData.assignedStaffId = assignedStaffId;
      updateData.reassignedFromStaffId = issue.assignedStaffId || staffId;
      await notifyStaffAssignment(issueId, assignedStaffId);
    }

    if (status === 'in_progress') {
      if (!issue.assignedStaffId) {
        updateData.assignedStaffId = staffId;
      }
    }

    if (status === 'completed') {
      updateData.completedAt = new Date();
      updateData.userConfirmedResolved = null;
    }

    await issue.update(updateData);
    await notifyIssueStatusChange(issueId, status, issue.userId);

    if (status === 'completed') {
      await notifyResolutionConfirmation(issueId, issue.userId);
    }

    return issue;
  },

  async confirmResolution(issueId, userId, resolved) {
    const issue = await Issue.findOne({ where: { id: issueId, userId } });
    if (!issue) throw new AppError('Muammo topilmadi', 404);
    if (issue.status !== 'completed') throw new AppError('Muammo tugatilgan holatda emas', 400);

    if (resolved) {
      await issue.update({ userConfirmedResolved: true });
    } else {
      await issue.update({
        status: 'reopened',
        userConfirmedResolved: false,
        reopenedCount: issue.reopenedCount + 1,
        completedAt: null,
      });
      await notifyIssueStatusChange(issueId, 'reopened', userId);
    }

    return issue;
  },

  async addNote(issueId, staffId, data) {
    const issue = await Issue.findByPk(issueId);
    if (!issue) throw new AppError('Muammo topilmadi', 404);

    const note = await IssueNote.create({
      ...data,
      issueId,
      staffId,
    });

    if (!data.isInternal) {
      await Notification.create({
        userId: issue.userId,
        title: 'New Note on Your Issue',
        message: data.content,
        type: 'issue_status',
        relatedIssueId: issueId,
      });
    }

    return note;
  },

  async getIssueNotes(issueId, role) {
    const where = { issueId };
    if (role === 'user') where.isInternal = false;

    return await IssueNote.findAll({
      where,
      include: [{ model: User, as: 'staff', attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']],
    });
  },

  async getStats() {
    const totalIssues = await Issue.count();
    const pendingIssues = await Issue.count({ where: { status: 'pending' } });
    const inProgressIssues = await Issue.count({ where: { status: 'in_progress' } });
    const completedIssues = await Issue.count({ where: { status: 'completed' } });
    const reopenedIssues = await Issue.count({ where: { status: 'reopened' } });
    const redirectedIssues = await Issue.count({ where: { status: 'redirected' } });

    const totalUsers = await User.count({ where: { role: 'user' } });
    const totalStaff = await User.count({ where: { role: 'staff' } });

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const activeUsers = await User.count({ where: { role: 'user', lastLogin: { [Op.gte]: sevenDaysAgo } } });

    const resolutionRate = totalIssues > 0 ? ((completedIssues / totalIssues) * 100).toFixed(1) : 0;

    const staffActivity = await User.findAll({
      where: { role: 'staff', isActive: true },
      attributes: ['id', 'name', 'lastLogin', [Issue.sequelize.fn('COUNT', Issue.sequelize.col('assignedIssues.id')), 'assignedCount']],
      include: [{ model: Issue, as: 'assignedIssues', attributes: [] }],
      group: ['User.id'],
      raw: true,
      nest: true,
    });

    return {
      totalIssues,
      pendingIssues,
      inProgressIssues,
      completedIssues,
      reopenedIssues,
      redirectedIssues,
      totalUsers,
      totalStaff,
      activeUsers,
      resolutionRate: parseFloat(resolutionRate),
      staffActivity,
    };
  },

  async assignIssue(issueId, staffId) {
    const issue = await Issue.findByPk(issueId);
    if (!issue) throw new AppError('Muammo topilmadi', 404);

    const staff = await User.findByPk(staffId);
    if (!staff || staff.role !== 'staff') throw new AppError('Notoʻgʻri xodim', 400);

    await issue.update({ assignedStaffId: staffId, status: 'in_progress' });
    await notifyStaffAssignment(issueId, staffId);
    await notifyIssueStatusChange(issueId, 'in_progress', issue.userId);
    return issue;
  },
};
