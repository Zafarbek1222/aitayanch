import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, UserCheck, MapPin, Bell, Shield, ScrollText, LogOut, Menu, X, Tag, MessageSquare } from 'lucide-react';
import useAuthStore from '../../store/authStore.js';
import useNotificationStore from '../../store/notificationStore.js';
import { useEffect, useState } from 'react';

const AdminLayout = () => {
  const { user, logout } = useAuthStore();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm ${
      isActive ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'
    }`;

  const navItems = [
    { to: '/admin', icon: LayoutDashboard, label: 'Bosh sahifa', end: true },
    { to: '/admin/issues', icon: FileText, label: 'Barcha muammolar' },
    { to: '/admin/categories', icon: Tag, label: 'Kategoriyalar' },
    { to: '/admin/chat', icon: MessageSquare, label: 'Suhbatlar' },
    { to: '/admin/users', icon: Users, label: 'Foydalanuvchilar' },
    { to: '/admin/staff', icon: UserCheck, label: 'Xodimlar' },
    { to: '/admin/locations', icon: MapPin, label: 'Manzillar' },
    { to: '/admin/notifications', icon: Bell, label: 'Bildirishnomalar' },
    { to: '/admin/audit-logs', icon: ScrollText, label: 'Audit jurnali' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-2 rounded-xl hover:bg-gray-50">
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
                  <Shield size={18} className="text-white" />
                </div>
                <span className="font-bold text-lg text-gray-900">AI Tayanch Admin</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => navigate('/admin/notifications')} className="relative p-2 rounded-xl hover:bg-gray-50 transition-colors">
                <Bell size={20} className="text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{unreadCount}</span>
                )}
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Shield size={16} className="text-indigo-600" />
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`fixed md:static inset-y-0 left-0 z-40 w-60 bg-white border-r border-gray-100 pt-16 md:pt-6 px-3 transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <nav className="space-y-1 pb-20 md:pb-0">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={navLinkClass}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon size={18} />
                {item.label}
                {item.label === 'Bildirishnomalar' && unreadCount > 0 && (
                  <span className="ml-auto bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full font-semibold">{unreadCount}</span>
                )}
              </NavLink>
            ))}
            <div className="pt-4 border-t border-gray-100 mt-4">
              <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all duration-200 w-full text-left text-sm">
                <LogOut size={18} /> Chiqish
              </button>
            </div>
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/30 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        <main className="flex-1 min-w-0 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
