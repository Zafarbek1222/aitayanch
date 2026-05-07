import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { FileText, Bell, LogOut, User, Home } from 'lucide-react';
import useAuthStore from '../../store/authStore.js';
import useNotificationStore from '../../store/notificationStore.js';
import { useEffect } from 'react';

const UserLayout = () => {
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
      isActive ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center">
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative pb-20 flex flex-col">
        {/* Header matching Figma */}
        <header className="bg-white px-5 py-4 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-600 rounded-[14px] flex items-center justify-center">
              <Shield size={22} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-[17px] text-gray-900 leading-tight">AI Tayanch</h1>
              <p className="text-[11px] text-gray-500 font-medium tracking-wide uppercase">XUSHMUOMALA PLATFORMA</p>
            </div>
          </div>
          <button className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-colors">
            <User size={20} />
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto px-5 py-4 bg-gray-50/50">
          <Outlet />
        </main>

        {/* Figma Bottom Navigation */}
        <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-100 pb-safe pt-2 px-6 flex justify-between items-center z-50 rounded-t-[24px] shadow-[0_-4px_24px_rgba(0,0,0,0.02)]">
          <NavLink to="/user" end className={({ isActive }) => `flex flex-col items-center gap-1.5 py-2 ${isActive ? 'text-primary-600' : 'text-gray-400'}`}>
            <Home size={22} className={({ isActive }) => isActive ? "fill-primary-600" : ""} />
            <span className="text-[10px] font-semibold">Bosh sahifa</span>
          </NavLink>
          
          <NavLink to="/user/issues" className={({ isActive }) => `flex flex-col items-center gap-1.5 py-2 ${isActive ? 'text-primary-600' : 'text-gray-400'}`}>
            <FileText size={22} className={({ isActive }) => isActive ? "fill-primary-600" : ""} />
            <span className="text-[10px] font-semibold">Murojaatlar</span>
          </NavLink>
          
          <NavLink to="/user/notifications" className={({ isActive }) => `relative flex flex-col items-center gap-1.5 py-2 ${isActive ? 'text-primary-600' : 'text-gray-400'}`}>
            <div className="relative">
              <Bell size={22} className={({ isActive }) => isActive ? "fill-primary-600" : ""} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border-2 border-white text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold">Xabarlar</span>
          </NavLink>
          
          <button onClick={handleLogout} className="flex flex-col items-center gap-1.5 py-2 text-gray-400 hover:text-red-500 transition-colors">
            <User size={22} />
            <span className="text-[10px] font-semibold">Profil</span>
          </button>
        </nav>
      </div>
    </div>
  );
};

export default UserLayout;
