import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { UserRole } from '../../types';
import Loading from '../ui/Loading';

interface ProtectedRouteProps {
  roles?: UserRole[];
  children: React.ReactNode;
}

export default function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const { isAuthenticated, userRole, loading } = useAuth();
  const location = useLocation();

  // 等待认证状态加载
  if (loading) {
    return <Loading text="验证登录状态..." fullPage />;
  }

  // 未登录：重定向到登录页
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // 检查角色权限
  if (roles && userRole && !roles.includes(userRole as UserRole)) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="text-5xl">🚫</div>
        <h1 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
          403 - 权限不足
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          您没有访问此页面的权限。需要角色：{roles.join(' 或 ')}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
