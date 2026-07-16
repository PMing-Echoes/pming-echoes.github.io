import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { updateUserProfile } from '../lib/auth';
import { googleProvider, githubProvider } from '../lib/firebase';
import { ROLE_LABELS, ROLE_COLORS, PROVIDER_LABELS } from '../utils/constants';
import Loading from '../components/ui/Loading';
import Button from '../components/ui/Button';

const ALL_PROVIDERS = ['password', 'google.com', 'github.com'] as const;

export default function ProfilePage() {
  const { user, firebaseUser, loading, isAuthenticated, logout, linkProvider, unlinkProvider } = useAuth();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [linkingProvider, setLinkingProvider] = useState<string | null>(null);

  if (loading) return <Loading text="加载用户信息..." fullPage />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user) return <Loading text="加载用户信息..." fullPage />;

  const userProviders = user.providers || [];

  // 获取已绑定 OAuth 提供者的头像 URL
  const getProviderAvatar = (providerId: string): string | null => {
    if (!firebaseUser) return null;
    const provider = firebaseUser.providerData.find(p => p.providerId === providerId);
    return provider?.photoURL || null;
  };  const googleAvatar = getProviderAvatar('google.com');
  const githubAvatar = getProviderAvatar('github.com');

  const startEditing = () => {
    setDisplayName(user.displayName);
    setBio(user.bio || '');
    setPhotoURL(user.photoURL || '');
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
        photoURL: photoURL.trim() || null,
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

  const handleLink = async (providerId: string) => {
    // 密码无法通过 OAuth 弹窗绑定，需要单独的设置密码流程
    if (providerId === 'password') {
      toast('密码登录需要在注册时或通过"忘记密码"设置', { icon: '💡' });
      return;
    }

    // 正确映射 providerId → AuthProvider 实例
    const providerMap: Record<string, typeof googleProvider> = {
      'google.com': googleProvider,
      'github.com': githubProvider,
    };
    const provider = providerMap[providerId];
    if (!provider) {
      toast.error('不支持的登录方式');
      return;
    }

    setLinkingProvider(providerId);
    try {
      await linkProvider(provider);
      toast.success(`已成功绑定 ${PROVIDER_LABELS[providerId]}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('credential-already-in-use') || message.includes('auth/credential-already-in-use')) {
        toast.error(`该 ${PROVIDER_LABELS[providerId]} 账号已绑定到其他用户`);
      } else if (message.includes('provider-already-linked')) {
        toast.error(`${PROVIDER_LABELS[providerId]} 已绑定`);
      } else if (message.includes('popup-closed-by-user')) {
        // 用户取消，不提示
      } else {
        toast.error(`绑定失败，请稍后重试`);
      }
    } finally {
      setLinkingProvider(null);
    }
  };

  const handleUnlink = async (providerId: string) => {
    if (userProviders.length <= 1) {
      toast.error('至少需要保留一种登录方式');
      return;
    }

    const confirmed = window.confirm(`确定要解绑 ${PROVIDER_LABELS[providerId]} 吗？`);
    if (!confirmed) return;

    try {
      await unlinkProvider(providerId);
      toast.success(`已解绑 ${PROVIDER_LABELS[providerId]}`);
    } catch (err) {
      toast.error('解绑失败，请稍后重试');
    }
  };

  return (
    <>
      <Helmet>
        <title>个人资料 - PMing 的博客</title>
      </Helmet>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-gray-300 bg-white p-6 shadow-sm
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
              <p className="text-sm text-gray-600 dark:text-gray-300">{user.email}</p>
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
              {/* ====== 头像编辑区域 ====== */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  头像
                </label>
                <div className="flex items-center gap-4 mb-3">
                  {photoURL ? (
                    <img src={photoURL} alt="头像预览"
                         className="h-16 w-16 rounded-full object-cover border-2 border-gray-300 dark:border-gray-600" />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center rounded-full
                                     bg-indigo-100 text-2xl font-medium text-indigo-600
                                     dark:bg-indigo-900/50 dark:text-indigo-300 border-2
                                     border-gray-300 dark:border-gray-600">
                      {displayName?.charAt(0) || '?'}
                    </span>
                  )}
                  <div className="flex-1">
                    <input
                      type="url"
                      value={photoURL}
                      onChange={e => setPhotoURL(e.target.value)}
                      placeholder="图片 URL（留空则不更改）"
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2
                                 text-sm placeholder:text-gray-500 focus:border-indigo-500
                                 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                                 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100
                                 dark:placeholder:text-gray-500"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {googleAvatar && (
                    <button type="button"
                      onClick={() => setPhotoURL(googleAvatar)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200
                                 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50
                                 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800
                                 transition-colors"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                      使用 Google 头像
                    </button>
                  )}
                  {githubAvatar && (
                    <button type="button"
                      onClick={() => setPhotoURL(githubAvatar)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200
                                 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50
                                 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800
                                 transition-colors"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                      使用 GitHub 头像
                    </button>
                  )}
                  {photoURL && (
                    <button type="button"
                      onClick={() => setPhotoURL('')}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200
                                 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50
                                 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950
                                 transition-colors"
                    >
                      移除头像
                    </button>
                  )}
                </div>
              </div>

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
                <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300">个人简介</h3>
                <p className="mt-1 text-gray-900 dark:text-gray-100">
                  {user.bio || '还没有填写个人简介。'}
                </p>
              </div>

              {saveSuccess && (
                <p className="mt-4 text-sm text-green-600 dark:text-green-400">
                  资料已更新。
                </p>
              )}
            </>
          )}

          {/* 关联账户 */}
          <div className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
            <h3 className="mb-3 text-sm font-medium text-gray-900 dark:text-gray-100">
              关联账户
            </h3>
            <p className="mb-4 text-xs text-gray-600 dark:text-gray-300">
              绑定后可使用任意方式登录同一账号。
            </p>

            <div className="space-y-3">
              {ALL_PROVIDERS.map(providerId => {
                const isLinked = userProviders.includes(providerId);
                const label = PROVIDER_LABELS[providerId] || providerId;

                return (
                  <div
                    key={providerId}
                    className="flex items-center justify-between rounded-lg border
                               border-gray-300 px-4 py-3 dark:border-gray-700"
                  >
                    <div className="flex items-center gap-3">
                      {/* 提供者 Logo */}
                      <span className="flex h-8 w-8 items-center justify-center">
                        {providerId === 'password' && (
                          <svg className="h-5 w-5 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        )}
                        {providerId === 'google.com' && (
                          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                          </svg>
                        )}
                        {providerId === 'github.com' && (
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                          </svg>
                        )}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {label}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          {isLinked ? '已绑定' : '未绑定'}
                        </p>
                      </div>
                    </div>

                    {isLinked ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleUnlink(providerId)}
                        disabled={userProviders.length <= 1}
                        title={userProviders.length <= 1 ? '至少保留一种登录方式' : '解绑'}
                        className="text-red-500 hover:text-red-700"
                      >
                        解绑
                      </Button>
                    ) : providerId === 'password' ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleLink(providerId)}
                        title="密码只能在注册时或通过忘记密码设置"
                      >
                        设置密码
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleLink(providerId)}
                        loading={linkingProvider === providerId}
                      >
                        绑定
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            {userProviders.length <= 1 && (
              <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                ⚠️ 至少保留一种登录方式
              </p>
            )}
          </div>

          {/* 数据备份（占位） */}
          <div className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
            <h3 className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-300">
              数据备份
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              备份功能将在后续版本中完善。
            </p>
          </div>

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
