import { AuditLog, User } from '../models/index.js';
import { getPagination, buildSearchQuery } from '../utils/pagination.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const auditLogService = {
  async getAuditLogs(page, limit, search, action, resource) {
    const { limit: l, offset, page: p } = getPagination(page, limit);
    const searchQuery = buildSearchQuery(['action', 'resource'], search);
    const filterQuery = {};
    if (action) filterQuery.action = action;
    if (resource) filterQuery.resource = resource;

    const { rows, count } = await AuditLog.findAndCountAll({
      where: { ...searchQuery, ...filterQuery },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'role'] }],
      limit: l,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return ApiResponse.paginated(rows, p, l, count);
  },
};
