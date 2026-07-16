import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Button from '../ui/Button';
import OAuthButtons from './OAuthButtons';

export default function RegisterForm() {
  const { register, loginWithGoogle, loginWithGithub } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // 验证
    if (!displayName.trim()) {
      setError('请填写显示名称。');
      return;
    }
    if (!email.trim()) {
      setError('请填写邮箱。');
      return;
    }
    if (password.length < 6) {
      setError('密码长度不能少于 6 位。');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致。');
      return;
    }

    setLoading(true);
    try {
      await register(email.trim(), password, displayName.trim());
    } catch (err) {
      const message = err instanceof Error ? err.message : '注册失败';
      if (message.includes('auth/email-already-in-use')) {
        setError('该邮箱已被注册，请使用其他邮箱或直接登录。');
      } else if (message.includes('auth/invalid-email')) {
        setError('邮箱格式不正确。');
      } else if (message.includes('auth/weak-password')) {
        setError('密码强度不够，请使用更复杂的密码。');
      } else {
        setError('注册失败，请稍后重试。');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* 显示名称 */}
      <div>
        <label htmlFor="displayName" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          显示名称
        </label>
        <input
          id="displayName"
          type="text"
          value={displayName}
          onChange={e => setDisplayName(e.target.value)}
          placeholder="你的昵称"
          autoComplete="name"
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5
                     text-sm placeholder:text-gray-500 focus:border-indigo-500
                     focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                     dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100
                     dark:placeholder:text-gray-500"
        />
      </div>

      {/* 邮箱 */}
      <div>
        <label htmlFor="reg-email" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          邮箱
        </label>
        <input
          id="reg-email"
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
        <label htmlFor="reg-password" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          密码
        </label>
        <input
          id="reg-password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="至少 6 位"
          autoComplete="new-password"
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5
                     text-sm placeholder:text-gray-500 focus:border-indigo-500
                     focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                     dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100
                     dark:placeholder:text-gray-500"
        />
      </div>

      {/* 确认密码 */}
      <div>
        <label htmlFor="confirm-password" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          确认密码
        </label>
        <input
          id="confirm-password"
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          placeholder="再次输入密码"
          autoComplete="new-password"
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
        注册
      </Button>

      {/* Google 注册 */}
      <OAuthButtons onGoogleLogin={loginWithGoogle} onGithubLogin={loginWithGithub} mode="register" />

      {/* 登录链接 */}
      <p className="text-center text-sm text-gray-600 dark:text-gray-300">
        已有账号？{' '}
        <Link to="/login" className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
          立即登录
        </Link>
      </p>
    </form>
  );
}
