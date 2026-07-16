import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useArticles } from '../hooks/useArticles';
import ArticleList from '../components/articles/ArticleList';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { articles, loading, error, hasMore, loadMore, refresh } = useArticles({
    status: 'published',
    category: slug,
  });

  return (
    <>
      <Helmet>
        <title>分类: {slug} - PMing 的博客</title>
      </Helmet>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            分类: {slug}
          </h1>
        </div>
        <ArticleList
          articles={articles}
          loading={loading}
          error={error}
          hasMore={hasMore}
          loadingMore={false}
          onLoadMore={loadMore}
          onRetry={refresh}
        />
      </div>
    </>
  );
}
