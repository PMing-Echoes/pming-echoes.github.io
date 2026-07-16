import type { Article } from '../../types';
import ArticleCard from './ArticleCard';
import Pagination from '../ui/Pagination';
import Loading from '../ui/Loading';
import ErrorMessage from '../ui/ErrorMessage';

interface ArticleListProps {
  articles: Article[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  onRetry: () => void;
}

export default function ArticleList({
  articles,
  loading,
  error,
  hasMore,
  loadingMore,
  onLoadMore,
  onRetry,
}: ArticleListProps) {
  // 加载中
  if (loading && articles.length === 0) {
    return <Loading text="加载文章..." size="lg" fullPage />;
  }

  // 加载失败
  if (error && articles.length === 0) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  // 空状态
  if (!loading && articles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-5xl">📝</div>
        <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-gray-100">
          暂无文章
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          还没有发布任何文章，请稍后再来。
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map(article => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
      <Pagination hasMore={hasMore} loading={loadingMore} onLoadMore={onLoadMore} />
    </>
  );
}
