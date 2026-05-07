import { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { notificationAPI } from '../../api/endpoints.js';
import useNotificationStore from '../../store/notificationStore.js';
import Pagination from '../../components/Pagination.jsx';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const UserNotifications = () => {
  const { notifications, fetchNotifications } = useNotificationStore();
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      fetchNotifications();
    } catch {}
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      fetchNotifications();
    } catch {}
  };

  const loadNotifications = async (page = 1) => {
    setLoading(true);
    try {
      const data = await fetchNotifications({ page, limit: 10 });
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadNotifications(); }, []);

  const typeIcons = {
    issue_status: '📋',
    issue_assigned: '👤',
    unmoderated_alert: '⚠️',
    system: '🔔',
    resolution_confirm: '✅',
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Bildirishnomalar</h1>
        {notifications.some((n) => !n.isRead) && (
          <button onClick={handleMarkAllAsRead} className="btn-secondary text-sm">Barchasini oʻqilgan deb belgilash</button>
        )}
      </div>

      <div className="space-y-2">
        {notifications.length === 0 ? (
          <div className="card text-center py-12">
            <Bell size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Hali bildirishnomalar yoʻq</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`card !p-4 cursor-pointer transition-all ${!n.isRead ? 'border-l-4 border-l-primary-500 bg-primary-50/30' : ''}`}
              onClick={() => !n.isRead && handleMarkAsRead(n.id)}
            >
              <div className="flex items-start gap-3">
                <span className="text-lg">{typeIcons[n.type] || '🔔'}</span>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{n.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-2">{format(new Date(n.createdAt), 'MMM d, h:mm a')}</p>
                  </div>
                  {!n.isRead && (
                    <button onClick={() => handleMarkAsRead(n.id)} className="text-primary-600 text-sm font-medium hover:text-primary-700">Oʻqilgan deb belgilash</button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={loadNotifications} />
    </div>
  );
};

export default UserNotifications;
