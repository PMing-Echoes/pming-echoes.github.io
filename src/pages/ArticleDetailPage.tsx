import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { getArticleBySlug } from '../lib/firestore';
import { isFirebaseConfigured } from '../lib/firebase';
import type { Article } from '../types';
import { formatDate } from '../utils/date';
import MarkdownPreview from '../components/articles/MarkdownPreview';
import CommentSection from '../components/comments/CommentSection';
import ShareButtons from '../components/ui/ShareButtons';
import CategoryBadge from '../components/ui/CategoryBadge';
import Loading from '../components/ui/Loading';
import ErrorMessage from '../components/ui/ErrorMessage';

export default function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    if (!isFirebaseConfigured()) {
      setLoading(false);
      setError('Firebase 尚未配置。请创建 .env 文件并填入 Firebase 配置信息。');
      return;
    }

    let cancelled = false;

    async function fetch() {
      try {
        setLoading(true);
        setError(null);
        const data = await getArticleBySlug(slug!);
        if (!cancelled) {
          setArticle(data);
          if (!data) setError('文章不存在或已被删除。');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : '加载文章失败');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetch();
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) return <Loading text="加载文章..." fullPage />;
  if (error && !article) return <ErrorMessage message={error} />;
  if (!article) return <ErrorMessage message="文章不存在。" />;

  return (
    <>
      <Helmet>
        <title>{article.title} - PMing 的博客</title>
        <meta name="description" content={article.summary} />
      </Helmet>

      <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {/* 顶部导航 */}
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1 text-sm text-gray-500
                     hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          返回首页
        </Link>

        {/* 文章头部 */}
        <header className="mb-8">
          {article.categories.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {article.categories.map(cat => (
                <CategoryBadge key={cat} name={cat} slug={cat} />
              ))}
            </div>
          )}

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            {article.title}
          </h1>

          <div className="mt-4 flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            {article.authorPhotoURL ? (
              <img src={article.authorPhotoURL} alt={article.authorName}
                   className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full
                               bg-indigo-100 text-xs font-medium text-indigo-600
                               dark:bg-indigo-900/50 dark:text-indigo-300">
                {article.authorName?.charAt(0) || '?'}
              </span>
            )}
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {article.authorName}
            </span>
            <span>·</span>
            {article.publishedAt && (
              <time dateTime={article.publishedAt instanceof Date ? article.publishedAt.toISOString() : ''}>
                {formatDate(article.publishedAt.toString())}
              </time>
            )}
            <span>·</span>
            <span>{article.viewCount} 次阅读</span>
          </div>

          {/* 分享按钮 */}
          <div className="mt-4">
            <ShareButtons title={article.title} slug={article.slug || article.id} />
          </div>
        </header>

        {/* 文章内容 */}
        <div className="article-content">
          <MarkdownPreview content={article.content} />
        </div>

        {/* 标签 */}
        {article.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2 border-t border-gray-200 pt-6
                          dark:border-gray-800">
            {article.tags.map(tag => (
              <span key={tag}
                    className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600
                               dark:bg-gray-800 dark:text-gray-400">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* 评论区 */}
        <CommentSection articleId={article.slug || article.id} />
      </article>
    </>
  );
}
