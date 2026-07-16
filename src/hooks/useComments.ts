import { useState, useEffect, useCallback } from 'react';
import { getComments, addComment, deleteComment } from '../lib/firestore';
import { isFirebaseConfigured } from '../lib/firebase';
import type { Comment } from '../types';

export function useComments(articleId: string) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = useCallback(async () => {
    if (!isFirebaseConfigured() || !articleId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getComments(articleId);
      setComments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载评论失败');
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const postComment = useCallback(async (data: Omit<Comment, 'id'>) => {
    const id = await addComment(data);
    // 重新获取以获取服务端时间戳
    await fetchComments();
    return id;
  }, [fetchComments]);

  const removeComment = useCallback(async (id: string) => {
    await deleteComment(id, articleId);
    setComments(prev => prev.filter(c => c.id !== id));
  }, [articleId]);

  return { comments, loading, error, postComment, removeComment, refresh: fetchComments };
}
