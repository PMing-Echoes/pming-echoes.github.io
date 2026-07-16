import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../hooks/useAuth';
import { useCategories } from '../hooks/useCategories';
import { createArticle } from '../lib/firestore';
import ArticleEditor from '../components/articles/ArticleEditor';
import Loading from '../components/ui/Loading';
import type { ArticleFormData } from '../types';

export default function ArticleCreatePage() {
  const { user } = useAuth();
  const { categories, loading: catLoading } = useCategories();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  if (catLoading) return <Loading text="加载中..." size="md" />;

  const handleSubmit = async (data: ArticleFormData) => {
    if (!user) return;

    setSaving(true);
    try {
      const slug = crypto.randomUUID().slice(0, 8);
      await createArticle({
        title: data.title,
        slug,
        content: data.content,
        summary: data.content.slice(0, 150).replace(/[#*`\n]/g, ' ').trim(),
        authorId: user.uid,
        authorName: user.displayName,
        authorPhotoURL: user.photoURL,
        categories: data.categories,
        tags: data.tags,
        coverImage: data.coverImage || null,
        status: data.status,
        publishedAt: data.status === 'published' ? new Date() : null,
      });

      navigate(`/articles/${slug}`);
    } catch (err) {
      throw err; // 交由 ArticleEditor 处理
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>写文章 - PMing 的博客</title>
      </Helmet>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="mb-8 text-2xl font-bold text-gray-900 dark:text-white">
          写文章
        </h1>
        <ArticleEditor
          categories={categories.map(c => ({ name: c.name, slug: c.slug }))}
          onSubmit={handleSubmit}
          loading={saving}
          submitLabel="发布文章"
        />
      </div>
    </>
  );
}
