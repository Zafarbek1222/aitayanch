import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={`/${user.role === 'super_admin' ? 'admin' : user.role}`} replace />;
  }

  return children;
};

export default ProtectedRoute;
