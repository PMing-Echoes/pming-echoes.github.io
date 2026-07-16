import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Loading from './components/ui/Loading';

// 懒加载页面组件
const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ArticleCreatePage = lazy(() => import('./pages/ArticleCreatePage'));
const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage'));
const ArticleEditPage = lazy(() => import('./pages/ArticleEditPage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function SuspenseFallback() {
  return <Loading text="加载页面..." fullPage />;
}

function withSuspense(Component: React.LazyExoticComponent<React.ComponentType>) {
  return (
    <Suspense fallback={<SuspenseFallback />}>
      <Component />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: withSuspense(HomePage) },
      { path: 'login', element: withSuspense(LoginPage) },
      { path: 'register', element: withSuspense(RegisterPage) },
      {
        path: 'profile',
        element: withSuspense(ProfilePage),
        // ProtectedRoute 在组件内部检查
      },
      {
        path: 'articles/new',
        element: (
          <ProtectedRoute roles={['author', 'admin']}>
            <Suspense fallback={<SuspenseFallback />}>
              <ArticleCreatePage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      { path: 'articles/:slug', element: withSuspense(ArticleDetailPage) },
      {
        path: 'articles/:slug/edit',
        element: (
          <ProtectedRoute roles={['author', 'admin']}>
            <Suspense fallback={<SuspenseFallback />}>
              <ArticleEditPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      { path: 'categories/:slug', element: withSuspense(CategoryPage) },
      { path: '*', element: withSuspense(NotFoundPage) },
    ],
  },
]);
