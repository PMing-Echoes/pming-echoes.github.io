import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from '../ui/ThemeToggle';
import { SITE_NAME } from '../../utils/constants';

export default function Header() {
  const { isAuthenticated, user, userRole, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭下拉菜单
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const canWrite = userRole === 'author' || userRole === 'admin';

  const navLinks = [
    { to: '/', label: '首页' },
    ...(canWrite ? [{ to: '/articles/new', label: '写文章' }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80
                        backdrop-blur-md dark:border-gray-800 dark:bg-gray-950/80">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link
          to="/"
          className="text-xl font-bold text-gray-900 hover:text-indigo-600
                     dark:text-white dark:hover:text-indigo-400 transition-colors"
        >
          {SITE_NAME}
        </Link>

        {/* 桌面端导航 */}
        <nav className="hidden sm:flex items-center gap-6">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm text-gray-600 hover:text-gray-900
                         dark:text-gray-400 dark:hover:text-gray-100 transition-colors"
            >
              {link.label}
            </Link>
          ))}

          <ThemeToggle />

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 rounded-full text-sm
                           transition-opacity hover:opacity-80"
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full
                                   bg-indigo-100 text-sm font-medium text-indigo-700
                                   dark:bg-indigo-900/50 dark:text-indigo-300">
                    {user?.displayName?.charAt(0) || '?'}
                  </span>
                )}
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-lg border border-gray-200
                                bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800
                                animate-slide-down">
                  <div className="border-b border-gray-100 px-4 py-2 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {user?.displayName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user?.email}
                    </p>
                  </div>
                  <button
                    onClick={() => { navigate('/profile'); setUserMenuOpen(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700
                               hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    个人资料
                  </button>
                  <button
                    onClick={() => { logout(); setUserMenuOpen(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700
                               hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    退出登录
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm text-gray-600 hover:text-gray-900
                           dark:text-gray-400 dark:hover:text-gray-100 transition-colors"
              >
                登录
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm text-white
                           hover:bg-indigo-700 transition-colors"
              >
                注册
              </Link>
            </div>
          )}
        </nav>

        {/* 移动端菜单按钮 */}
        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle />
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100
                       dark:text-gray-400 dark:hover:bg-gray-800"
            aria-label="菜单"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* 移动端菜单 */}
      {menuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 sm:hidden
                        dark:border-gray-800 dark:bg-gray-950 animate-slide-down">
          <nav className="flex flex-col gap-2">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-gray-700
                           hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                {link.label}
              </Link>
            ))}
            <hr className="my-1 border-gray-100 dark:border-gray-800" />
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => { navigate('/profile'); setMenuOpen(false); }}
                  className="rounded-lg px-3 py-2 text-left text-sm text-gray-700
                             hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  个人资料
                </button>
                <button
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="rounded-lg px-3 py-2 text-left text-sm text-gray-700
                             hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  退出登录
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-center
                             text-sm dark:border-gray-600 dark:text-gray-300"
                >
                  登录
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-center
                             text-sm text-white"
                >
                  注册
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
