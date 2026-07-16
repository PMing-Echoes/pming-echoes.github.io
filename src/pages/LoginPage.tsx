import { Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../hooks/useAuth';
import LoginForm from '../components/auth/LoginForm';

export default function LoginPage() {
  const { isAuthenticated, loading } = useAuth();

  // 等待认证初始化（AuthProvider 内部已处理全局 loading）
  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <>
      <Helmet>
        <title>登录 - PMing 的博客</title>
      </Helmet>
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-4 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">欢迎回来</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            登录以发布文章和参与评论
          </p>
        </div>

        <div className="mt-8 rounded-xl border border-gray-300 bg-white p-6 shadow-sm
                        dark:border-gray-800 dark:bg-gray-900">
          <LoginForm />
        </div>
      </div>
    </>
  );
}
