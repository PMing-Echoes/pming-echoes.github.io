import type { Comment } from '../../types';
import { formatRelativeTime } from '../../utils/date';
import { useAuth } from '../../hooks/useAuth';

interface CommentItemProps {
  comment: Comment;
  onDelete: (id: string) => void;
}

export default function CommentItem({ comment, onDelete }: CommentItemProps) {
  const { user } = useAuth();
  const isOwner = user?.uid === comment.authorId;
  const isAdmin = user?.role === 'admin';

  return (
    <div className="flex gap-3 py-4">
      {/* 头像 */}
      {comment.authorPhotoURL ? (
        <img src={comment.authorPhotoURL} alt={comment.authorName}
             className="h-8 w-8 rounded-full object-cover flex-shrink-0" />
      ) : (
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full
                         bg-indigo-100 text-xs font-medium text-indigo-600
                         dark:bg-indigo-900/50 dark:text-indigo-300">
          {comment.authorName?.charAt(0) || '?'}
        </span>
      )}

      <div className="flex-1 min-w-0">
        {/* 作者 + 时间 */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {comment.authorName}
          </span>
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {formatRelativeTime(comment.createdAt.toString())}
          </span>
        </div>

        {/* 内容 */}
        <p className="mt-1 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
          {comment.content}
        </p>

        {/* 删除按钮 */}
        {(isOwner || isAdmin) && (
          <button
            onClick={() => onDelete(comment.id)}
            className="mt-1 text-xs text-gray-500 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition-colors"
          >
            删除
          </button>
        )}
      </div>
    </div>
  );
}
