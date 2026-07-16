import { useState } from 'react';
import { useArticles } from '../hooks/useArticles';
import { useCategories } from '../hooks/useCategories';
import ArticleList from '../components/articles/ArticleList';
import CategoryBadge from '../components/ui/CategoryBadge';
import { Helmet } from 'react-helmet-async';
import { SITE_NAME, SITE_DESCRIPTION } from '../utils/constants';

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const {
    articles,
    loading,
    error,
    hasMore,
    loadMore,
    refresh,
  } = useArticles({
    status: 'published',
    category: selectedCategory || undefined,
  });
  const { categories, loading: catLoading } = useCategories();

  return (
    <>
      <Helmet>
        <title>{SITE_NAME}</title>
        <meta name="description" content={SITE_DESCRIPTION} />
      </Helmet>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Hero 区域 */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            {SITE_NAME}
          </h1>
          <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">
            {SITE_DESCRIPTION}
          </p>
        </div>

        {/* 分类筛选 */}
        {!catLoading && categories.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => setSelectedCategory('')}
              className="text-sm text-gray-600 hover:text-gray-800
                         dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              全部
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug === selectedCategory ? '' : cat.slug)}
              >
                <CategoryBadge
                  name={cat.name}
                  slug={cat.slug}
                  clickable={false}
                  active={cat.slug === selectedCategory}
                />
              </button>
            ))}
          </div>
        )}

        {/* 文章列表 */}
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
