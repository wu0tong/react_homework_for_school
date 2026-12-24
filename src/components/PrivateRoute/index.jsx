/**
 * components/PrivateRoute/index.jsx
 * 路由守卫：未登录时重定向到登录页，并记录来源地址，登录后自动返回原访问页面
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext';

export default function PrivateRoute({ children }) {
  const { user } = useUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }
  return children;
}
