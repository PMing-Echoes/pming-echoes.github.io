import { useState, type FormEvent } from 'react';
import type { ArticleFormData, ArticleStatus } from '../../types';
import MarkdownPreview from './MarkdownPreview';
import Button from '../ui/Button';

interface ArticleEditorProps {
  initialData?: ArticleFormData;
  categories: Array<{ name: string; slug: string }>;
  onSubmit: (data: ArticleFormData) => Promise<void>;
  loading?: boolean;
  submitLabel?: string;
}

export default function ArticleEditor({
  initialData,
  categories,
  onSubmit,
  loading = false,
  submitLabel = '发布',
}: ArticleEditorProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialData?.categories || []
  );
  const [tagsInput, setTagsInput] = useState(initialData?.tags?.join(', ') || '');
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [status, setStatus] = useState<ArticleStatus>(initialData?.status || 'draft');
  const [previewTab, setPreviewTab] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleCategoryToggle = (catSlug: string) => {
    setSelectedCategories(prev =>
      prev.includes(catSlug)
        ? prev.filter(c => c !== catSlug)
        : [...prev, catSlug]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    if (!title.trim()) {
      setError('请输入文章标题。');
      return;
    }
    if (!content.trim()) {
      setError('请输入文章内容。');
      return;
    }

    const tags = tagsInput
      .split(/[,，]/)
      .map(t => t.trim())
      .filter(t => t.length > 0);

    try {
      await onSubmit({
        title: title.trim(),
        content,
        categories: selectedCategories,
        tags,
        coverImage,
        status,
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败，请重试。');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 标题 */}
      <div>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="文章标题..."
          className="w-full rounded-lg border-0 bg-transparent px-0 text-3xl font-bold
                     text-gray-900 placeholder:text-gray-500 focus:outline-none
                     dark:text-white dark:placeholder:text-gray-700"
        />
      </div>

      {/* 分类选择 */}
      {categories.length > 0 && (
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300">
            分类
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategoryToggle(cat.slug)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors
                  ${selectedCategories.includes(cat.slug)
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                    : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                  }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 标签输入 */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300">
          标签（逗号分隔）
        </label>
        <input
          type="text"
          value={tagsInput}
          onChange={e => setTagsInput(e.target.value)}
          placeholder="例如：React, TypeScript, 教程"
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5
                     text-sm placeholder:text-gray-500 focus:border-indigo-500
                     focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                     dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100
                     dark:placeholder:text-gray-500"
        />
      </div>

      {/* 封面图片 URL */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300">
          封面图片 URL（可选）
        </label>
        <input
          type="url"
          value={coverImage}
          onChange={e => setCoverImage(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5
                     text-sm placeholder:text-gray-500 focus:border-indigo-500
                     focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                     dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100
                     dark:placeholder:text-gray-500"
        />
      </div>

      {/* 编辑器标签 */}
      <div>
        <div className="mb-2 flex items-center border-b border-gray-300 dark:border-gray-700">
          <button
            type="button"
            onClick={() => setPreviewTab(false)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors
              ${!previewTab
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                : 'border-transparent text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-gray-100'
              }`}
          >
            编辑
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab(true)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors
              ${previewTab
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                : 'border-transparent text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-gray-100'
              }`}
          >
            预览
          </button>
        </div>

        {previewTab ? (
          <div className="min-h-[300px] rounded-lg border border-gray-300 bg-white p-6
                          dark:border-gray-800 dark:bg-gray-900">
            {content.trim() ? (
              <MarkdownPreview content={content} />
            ) : (
              <p className="text-gray-600 dark:text-gray-400">暂无内容</p>
            )}
          </div>
        ) : (
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="使用 Markdown 语法编写文章内容..."
            rows={16}
            className="markdown-editor w-full resize-y rounded-lg border border-gray-300
                       bg-white px-4 py-3 text-sm leading-relaxed
                       placeholder:text-gray-500 focus:border-indigo-500
                       focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                       dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100
                       dark:placeholder:text-gray-600"
          />
        )}
      </div>

      {/* 错误提示 */}
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {/* 保存成功 */}
      {saved && (
        <p className="text-sm text-green-600 dark:text-green-400">文章已保存！</p>
      )}

      {/* 操作按钮 */}
      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" size="md" loading={loading}>
          {status === 'draft' ? '保存草稿' : submitLabel}
        </Button>

        {/* 状态切换 */}
        <div className="flex rounded-lg border border-gray-300 bg-white p-0.5
                        dark:border-gray-600 dark:bg-gray-800">
          <button
            type="button"
            onClick={() => setStatus('draft')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors
              ${status === 'draft'
                ? 'bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100'
                : 'text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-gray-100'
              }`}
          >
            草稿
          </button>
          <button
            type="button"
            onClick={() => setStatus('published')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors
              ${status === 'published'
                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                : 'text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-gray-100'
              }`}
          >
            发布
          </button>
        </div>
      </div>
    </form>
  );
}
