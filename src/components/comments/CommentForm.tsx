import { useState, type FormEvent } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';

interface CommentFormProps {
  onSubmit: (content: string) => Promise<void>;
  loading?: boolean;
}

export default function CommentForm({ onSubmit, loading = false }: CommentFormProps) {
  const { isAuthenticated, user } = useAuth();
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <div className="rounded-lg border border-gray-300 bg-gray-50 shadow-sm p-4
                      dark:border-gray-800 dark:bg-gray-800/50">
        <p className="text-center text-sm text-gray-600 dark:text-gray-300">
          请{' '}
          <Link to="/login" className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
            登录
          </Link>
          {' '}后发表评论。
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = content.trim();
    if (!trimmed) {
      setError('评论内容不能为空。');
      return;
    }

    try {
      await onSubmit(trimmed);
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '发布评论失败');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-3">
        {/* 用户头像 */}
        {user?.photoURL ? (
          <img src={user.photoURL} alt={user.displayName}
               className="h-8 w-8 rounded-full object-cover flex-shrink-0" />
        ) : (
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full
                           bg-indigo-100 text-xs font-medium text-indigo-600
                           dark:bg-indigo-900/50 dark:text-indigo-300">
            {user?.displayName?.charAt(0) || '?'}
          </span>
        )}

        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="写下你的评论..."
          rows={3}
          className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2
                     text-sm placeholder:text-gray-500 focus:border-indigo-500
                     focus:outline-none focus:ring-2 focus:ring-indigo-500/20
                     dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100
                     dark:placeholder:text-gray-500"
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="sm" loading={loading}>
          发布评论
        </Button>
      </div>
    </form>
  );
}
