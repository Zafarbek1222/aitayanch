import { Notification, Issue, User } from '../models/index.js';
import config from '../config/index.js';
import { Op } from 'sequelize';

export const sendNotification = async (userId, title, message, type, relatedIssueId = null) => {
  try {
    return await Notification.create({ userId, title, message, type, relatedIssueId });
  } catch (error) {
    console.error('Notification error:', error.message);
    return null;
  }
};

export const notifyIssueStatusChange = async (issueId, newStatus, userId) => {
  const statusMessages = {
    pending: 'Sizning muammosi yuborildi va koʻrib chiqilmoqda.',
    in_progress: 'Sizning muammosi bizning jamoamiz tomonidan hal qilinmoqda.',
    redirected: 'Sizning muammosi boshqa xodimga yoʻnaltirildi.',
    completed: 'Sizning muammosi tugatildi deb belgilandi. Iltimos, hal qilinganligini tasdiqlang.',
    reopened: 'Sizning muammosi qayta ochildi va ish jarayoniga qaytdi.',
  };

  await sendNotification(
    userId,
    `Muammo holati yangilandi: ${newStatus.replace('_', ' ').toUpperCase()}`,
    statusMessages[newStatus] || 'Sizning muammosi holati yangilandi.',
    'issue_status',
    issueId
  );
};

export const notifyResolutionConfirmation = async (issueId, userId) => {
  await sendNotification(
    userId,
    'Hal qilinishini tasdiqlang',
    'Sizning muammosi tugatildi deb belgilandi. Iltimos, hal qilinganligini tasdiqlang.',
    'resolution_confirm',
    issueId
  );
};

export const notifyStaffAssignment = async (issueId, staffId) => {
  await sendNotification(
    staffId,
    'Yangi muammo biriktirildi',
    'Sizga yangi muammo biriktirildi. Iltimos, koʻrib chiqing va harakat qiling.',
    'issue_assigned',
    issueId
  );
};

export const checkUnmoderatedIssues = async () => {
  const threshold = new Date(Date.now() - config.unmoderatedAlertHours * 60 * 60 * 1000);
  const unmoderated = await Issue.findAll({
    where: {
      status: 'pending',
      assignedStaffId: null,
      createdAt: { [Op.lt]: threshold },
    },
  });

  const admins = await User.findAll({ where: { role: 'super_admin', isActive: true } });

  for (const issue of unmoderated) {
    for (const admin of admins) {
      await sendNotification(
        admin.id,
        'Koʻrib chiqilmagan muammo haqida ogohlantirish',
        `Muammo ${issue.id} ${config.unmoderatedAlertHours} soatdan koʻp vaqt davomida kutilmoqda va biriktirilmagan.`,
        'unmoderated_alert',
        issue.id
      );
    }
  }

  return unmoderated.length;
};
