import { AuditLog } from '../models/index.js';

export const auditLog = (action, resource) => {
  return async (req, res, next) => {
    const originalEnd = res.end;
    res.end = function (...args) {
      if (res.statusCode < 400 && req.user) {
        AuditLog.create({
          userId: req.user.id,
          action,
          resource,
          resourceId: req.params?.id || null,
          details: { body: req.body, params: req.params, query: req.query },
          ipAddress: req.ip || req.connection?.remoteAddress,
        }).catch(() => {});
      }
      originalEnd.apply(res, args);
    };
    next();
  };
};
