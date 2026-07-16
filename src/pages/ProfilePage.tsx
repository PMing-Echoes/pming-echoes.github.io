import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../hooks/useAuth';
import { updateUserProfile } from '../lib/auth';
import { ROLE_LABELS, ROLE_COLORS } from '../utils/constants';
import Loading from '../components/ui/Loading';
import Button from '../components/ui/Button';

export default function ProfilePage() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (loading) return <Loading text="加载用户信息..." fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user) return <Loading text="加载用户信息..." fullPage />;

  const startEditing = () => {
    setDisplayName(user.displayName);
    setBio(user.bio || '');
    setSaveError(null);
    setSaveSuccess(false);
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setSaveError(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(false);

    if (!displayName.trim()) {
      setSaveError('显示名称不能为空。');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile(user.uid, {
        displayName: displayName.trim(),
        bio: bio.trim(),
      });
      setSaveSuccess(true);
      setEditing(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : '保存失败，请重试。');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <>
      <Helmet>
        <title>个人资料 - PMing 的博客</title>
      </Helmet>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-gray-200 bg-white p-6
                        dark:border-gray-800 dark:bg-gray-900">
          {/* 用户基本信息 */}
          <div className="flex items-center gap-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName}
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full
                               bg-indigo-100 text-2xl font-medium text-indigo-600
                               dark:bg-indigo-900/50 dark:text-indigo-300">
                {user.displayName?.charAt(0) || '?'}
              </span>
            )}
            <div className="flex-1">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {user.displayName}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
              <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${ROLE_COLORS[user.role] || ''}`}>
                {ROLE_LABELS[user.role] || user.role}
              </span>
            </div>
            {!editing && (
              <Button variant="secondary" size="sm" onClick={startEditing}>
                编辑资料
              </Button>
            )}
          </div>

          {/* 编辑表单 */}
          {editing ? (
            <form onSubmit={handleSave} className="mt-6 space-y-4 border-t border-gray-100 pt-6 dark:border-gray-800">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  显示名称
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5
                             text-sm focus:border-indigo-500 focus:outline-none focus:ring-2
                             focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-800
                             dark:text-gray-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  个人简介
                </label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5
                             text-sm focus:border-indigo-500 focus:outline-none focus:ring-2
                             focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-800
                             dark:text-gray-100 resize-none"
                  placeholder="介绍一下自己..."
                />
              </div>

              {saveError && (
                <p className="text-sm text-red-600 dark:text-red-400">{saveError}</p>
              )}

              <div className="flex gap-2">
                <Button type="submit" variant="primary" size="sm" loading={saving}>
                  保存
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={cancelEditing}>
                  取消
                </Button>
              </div>
            </form>
          ) : (
            <>
              {/* 个人简介 */}
              <div className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">个人简介</h3>
                <p className="mt-1 text-gray-900 dark:text-gray-100">
                  {user.bio || '还没有填写个人简介。'}
                </p>
              </div>

              {saveSuccess && (
                <p className="mt-4 text-sm text-green-600 dark:text-green-400">
                  资料已更新。
                </p>
              )}

              {/* 备份导出（占位） */}
              <div className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
                <h3 className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                  数据备份
                </h3>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  备份功能将在阶段三中实现。
                </p>
              </div>
            </>
          )}

          {/* 退出登录 */}
          <div className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
            <Button variant="danger" size="sm" onClick={handleLogout}>
              退出登录
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
