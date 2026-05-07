import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Bell, LogOut, User } from 'lucide-react';
import useAuthStore from '../../store/authStore.js';
import useNotificationStore from '../../store/notificationStore.js';
import { useEffect } from 'react';

const StaffLayout = () => {
  const { user, logout } = useAuthStore();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      isActive ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'
    }`;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
                <LayoutDashboard size={18} className="text-white" />
              </div>
              <span className="font-bold text-lg text-gray-900">AI Tayanch Staff</span>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/staff/notifications')} className="relative p-2 rounded-xl hover:bg-gray-50 transition-colors">
                <Bell size={20} className="text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{unreadCount}</span>
                )}
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <User size={16} className="text-blue-600" />
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          <nav className="hidden md:flex flex-col w-56 shrink-0">
            <div className="card !p-3 space-y-1">
              <NavLink to="/staff" end className={navLinkClass}>
                <LayoutDashboard size={18} /> Bosh sahifa
              </NavLink>
              <NavLink to="/staff/issues" className={navLinkClass}>
                <FileText size={18} /> Biriktirilgan muammolar
              </NavLink>
              <NavLink to="/staff/notifications" className={navLinkClass}>
                <Bell size={18} /> Bildirishnomalar
                {unreadCount > 0 && <span className="ml-auto bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full font-semibold">{unreadCount}</span>}
              </NavLink>
              <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-200 w-full text-left">
                <LogOut size={18} /> Chiqish
              </button>
            </div>
          </nav>

          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50">
        <div className="flex items-center justify-around py-2">
          <NavLink to="/staff" end className={({ isActive }) => `flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-colors ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
            <LayoutDashboard size={20} />
            <span className="text-xs font-medium">Bosh sahifa</span>
          </NavLink>
          <NavLink to="/staff/issues" className={({ isActive }) => `flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-colors ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
            <FileText size={20} />
            <span className="text-xs font-medium">Muammolar</span>
          </NavLink>
          <button onClick={handleLogout} className="flex flex-col items-center gap-1 px-3 py-2 text-red-500">
            <LogOut size={20} />
            <span className="text-xs font-medium">Chiqish</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default StaffLayout;
