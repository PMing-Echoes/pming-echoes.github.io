import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Button from '../ui/Button';
import OAuthButtons from './OAuthButtons';

export default function LoginForm() {
  const { login, loginWithGoogle, loginWithGithub } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('请填写邮箱和密码。');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      const message = err instanceof Error ? err.message : '登录失败';
      if (message.includes('auth/invalid-credential') || message.includes('auth/user-not-found') || message.includes('auth/wrong-password')) {
        setError('邮箱或密码错误，请重试。');
      } else if (message.includes('auth/too-many-requests')) {
        setError('登录尝试次数过多，请稍后再试。');
      } else if (message.includes('auth/invalid-email')) {
        setError('邮箱格式不正确。');
      } else {
        setError('登录失败，请稍后重试。');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* 邮箱 */}
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          邮箱
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5
                     text-sm placeholder:text-gray-500 focus:border-indigo-500
                     focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                     dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100
                     dark:placeholder:text-gray-500"
        />
      </div>

      {/* 密码 */}
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          密码
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="输入密码（至少 6 位）"
          autoComplete="current-password"
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5
                     text-sm placeholder:text-gray-500 focus:border-indigo-500
                     focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                     dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100
                     dark:placeholder:text-gray-500"
        />
      </div>

      {/* 错误提示 */}
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {/* 提交按钮 */}
      <Button type="submit" variant="primary" size="md" loading={loading} className="w-full">
        登录
      </Button>

      {/* Google 登录 */}
      <OAuthButtons onGoogleLogin={loginWithGoogle} onGithubLogin={loginWithGithub} mode="login" />

      {/* 注册链接 */}
      <p className="text-center text-sm text-gray-600 dark:text-gray-300">
        还没有账号？{' '}
        <Link to="/register" className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
          立即注册
        </Link>
      </p>
    </form>
  );
}
