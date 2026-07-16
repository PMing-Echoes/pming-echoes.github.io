import { useState } from 'react';
import { useComments } from '../../hooks/useComments';
import CommentForm from './CommentForm';
import CommentItem from './CommentItem';
import Loading from '../ui/Loading';
import ErrorMessage from '../ui/ErrorMessage';
import { useAuth } from '../../hooks/useAuth';
import type { Comment } from '../../types';

interface CommentSectionProps {
  articleId: string;
}

export default function CommentSection({ articleId }: CommentSectionProps) {
  const { comments, loading, error, postComment, removeComment, refresh } = useComments(articleId);
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (content: string) => {
    if (!user) return;

    const newComment: Omit<Comment, 'id'> = {
      articleId,
      authorId: user.uid,
      authorName: user.displayName,
      authorPhotoURL: user.photoURL,
      content,
      parentId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setSubmitting(true);
    try {
      await postComment(newComment);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-10 border-t border-gray-200 pt-8 dark:border-gray-800">
      <h3 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">
        评论 ({comments.length})
      </h3>

      {/* 评论表单 */}
      <CommentForm onSubmit={handleSubmit} loading={submitting} />

      {/* 评论列表 */}
      <div className="mt-6 divide-y divide-gray-100 dark:divide-gray-800">
        {loading ? (
          <Loading text="加载评论..." size="sm" />
        ) : error ? (
          <ErrorMessage message={error} onRetry={refresh} />
        ) : comments.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            暂无评论，来做第一个评论的人吧！
          </p>
        ) : (
          comments.map(comment => (
            <CommentItem key={comment.id} comment={comment} onDelete={removeComment} />
          ))
        )}
      </div>
    </div>
  );
}
