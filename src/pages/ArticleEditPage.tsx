import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getArticleBySlug, updateArticle } from '../lib/firestore';
import { isFirebaseConfigured } from '../lib/firebase';
import { useCategories } from '../hooks/useCategories';
import ArticleEditor from '../components/articles/ArticleEditor';
import Loading from '../components/ui/Loading';
import ErrorMessage from '../components/ui/ErrorMessage';
import type { ArticleFormData } from '../types';

export default function ArticleEditPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { categories, loading: catLoading } = useCategories();
  const [initialData, setInitialData] = useState<ArticleFormData | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!slug) return;
    if (!isFirebaseConfigured()) {
      setLoading(false);
      setError('Firebase 尚未配置。');
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const article = await getArticleBySlug(slug);
        if (!cancelled) {
          if (article) {
            setInitialData({
              title: article.title,
              content: article.content,
              categories: article.categories,
              tags: article.tags,
              coverImage: article.coverImage || '',
              status: article.status,
            });
          } else {
            setError('文章不存在。');
          }
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : '加载失败');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  if (loading || catLoading) return <Loading text="加载文章..." fullPage />;
  if (error) return <ErrorMessage message={error} />;

  const handleSubmit = async (data: ArticleFormData) => {
    if (!slug) return;
    setSaving(true);
    try {
      await updateArticle(slug, {
        title: data.title,
        content: data.content,
        summary: data.content.slice(0, 150).replace(/[#*`\n]/g, ' ').trim(),
        categories: data.categories,
        tags: data.tags,
        coverImage: data.coverImage || null,
        status: data.status,
      });
      navigate(`/articles/${slug}`);
    } catch (err) {
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>编辑文章 - PMing 的博客</title>
      </Helmet>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="mb-8 text-2xl font-bold text-gray-900 dark:text-white">
          编辑文章
        </h1>
        <ArticleEditor
          initialData={initialData}
          categories={categories.map(c => ({ name: c.name, slug: c.slug }))}
          onSubmit={handleSubmit}
          loading={saving}
          submitLabel="更新文章"
        />
      </div>
    </>
  );
}
