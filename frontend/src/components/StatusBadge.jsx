import clsx from 'clsx';

const statusConfig = {
  pending: { label: 'Kutilmoqda', class: 'bg-amber-100 text-amber-700' },
  in_progress: { label: 'Jarayonda', class: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Tugatildi', class: 'bg-emerald-100 text-emerald-700' },
  reopened: { label: 'Qayta ochilgan', class: 'bg-red-100 text-red-700' },
  redirected: { label: 'Yoʻnaltirildi', class: 'bg-purple-100 text-purple-700' },
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || statusConfig.pending;
  return (
    <span className={clsx('px-2.5 py-1 rounded-full text-xs font-semibold', config.class)}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
