import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore.js';

// Layouts
import UserLayout from './components/layouts/UserLayout.jsx';
import StaffLayout from './components/layouts/StaffLayout.jsx';
import AdminLayout from './components/layouts/AdminLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Auth Pages
import LoginPage from './pages/auth/LoginPage.jsx';
import OnboardingPage from './pages/auth/OnboardingPage.jsx';

// User Pages
import UserDashboard from './pages/user/UserDashboard.jsx';
import UserIssues from './pages/user/UserIssues.jsx';
import UserIssueDetail from './pages/user/UserIssueDetail.jsx';
import UserNotifications from './pages/user/UserNotifications.jsx';

// Staff Pages
import StaffDashboard from './pages/staff/StaffDashboard.jsx';
import StaffIssues from './pages/staff/StaffIssues.jsx';
import StaffIssueDetail from './pages/staff/StaffIssueDetail.jsx';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminIssues from './pages/admin/AdminIssues.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminStaff from './pages/admin/AdminStaff.jsx';
import AdminLocations from './pages/admin/AdminLocations.jsx';
import AdminNotifications from './pages/admin/AdminNotifications.jsx';
import AdminAuditLogs from './pages/admin/AdminAuditLogs.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminChat from './pages/admin/AdminChat.jsx';

const RoleRedirect = () => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  const routes = { user: '/user', staff: '/staff', super_admin: '/admin' };
  return <Navigate to={routes[user.role] || '/login'} replace />;
};

function App() {
  return (
    <Routes>
      {/* Auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />

      {/* Role redirect */}
      <Route path="/" element={<RoleRedirect />} />

      {/* User routes */}
      <Route path="/user" element={<ProtectedRoute roles={['user']}><UserLayout /></ProtectedRoute>}>
        <Route index element={<UserDashboard />} />
        <Route path="issues" element={<UserIssues />} />
        <Route path="issues/:id" element={<UserIssueDetail />} />
        <Route path="notifications" element={<UserNotifications />} />
      </Route>

      {/* Staff routes */}
      <Route path="/staff" element={<ProtectedRoute roles={['staff']}><StaffLayout /></ProtectedRoute>}>
        <Route index element={<StaffDashboard />} />
        <Route path="issues" element={<StaffIssues />} />
        <Route path="issues/:id" element={<StaffIssueDetail />} />
        <Route path="notifications" element={<UserNotifications />} />
      </Route>

      {/* Admin routes */}
      <Route path="/admin" element={<ProtectedRoute roles={['super_admin']}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="issues" element={<AdminIssues />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="staff" element={<AdminStaff />} />
        <Route path="locations" element={<AdminLocations />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="audit-logs" element={<AdminAuditLogs />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="chat" element={<AdminChat />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
