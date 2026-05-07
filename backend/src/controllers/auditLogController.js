import { auditLogService } from '../services/auditLogService.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const auditLogController = {
  async getAuditLogs(req, res, next) {
    try {
      const { page, limit, search, action, resource } = req.query;
      const result = await auditLogService.getAuditLogs(page, limit, search, action, resource);
      res.json(result);
    } catch (error) { next(error); }
  },
};
