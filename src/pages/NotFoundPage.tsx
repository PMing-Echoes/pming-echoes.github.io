import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Button from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>404 - 页面未找到</title>
      </Helmet>
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="text-6xl">🔍</div>
        <h1 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
          404 - 页面未找到
        </h1>
        <p className="mt-3 text-gray-600 dark:text-gray-400">
          您访问的页面不存在或已被移除。
        </p>
        <Link to="/" className="mt-6">
          <Button variant="primary">返回首页</Button>
        </Link>
      </div>
    </>
  );
}
