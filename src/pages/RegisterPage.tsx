import { Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../hooks/useAuth';
import RegisterForm from '../components/auth/RegisterForm';

export default function RegisterPage() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <>
      <Helmet>
        <title>注册 - PMing 的博客</title>
      </Helmet>
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-4 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">创建账号</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            注册后即可发表文章和参与评论
          </p>
        </div>

        <div className="mt-8 rounded-xl border border-gray-300 bg-white p-6 shadow-sm
                        dark:border-gray-800 dark:bg-gray-900">
          <RegisterForm />
        </div>
      </div>
    </>
  );
}
