import { useState, useEffect, useCallback } from 'react';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { getArticles } from '../lib/firestore';
import { isFirebaseConfigured } from '../lib/firebase';
import type { Article } from '../types';

interface UseArticlesOptions {
  status?: 'draft' | 'published';
  category?: string;
  pageSize?: number;
}

interface UseArticlesReturn {
  articles: Article[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export function useArticles({
  status = 'published',
  category,
  pageSize = 10,
}: UseArticlesOptions = {}): UseArticlesReturn {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cursor, setCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchArticles = useCallback(async (isLoadMore = false) => {
    if (!isFirebaseConfigured()) {
      setLoading(false);
      setError('Firebase 尚未配置。请创建 .env 文件并填入配置信息。');
      return;
    }

    try {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const result = await getArticles({
        status,
        category,
        pageSize,
        cursor: isLoadMore ? cursor : null,
      });

      if (isLoadMore) {
        setArticles(prev => [...prev, ...result.articles]);
      } else {
        setArticles(result.articles);
      }

      setCursor(result.lastDoc);
      setHasMore(!!result.lastDoc);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载文章失败');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [status, category, pageSize, cursor]);

  // 初始加载
  useEffect(() => {
    setArticles([]);
    setCursor(null);
    fetchArticles(false);
  }, [status, category]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      fetchArticles(true);
    }
  }, [loadingMore, hasMore, fetchArticles]);

  const refresh = useCallback(() => {
    setArticles([]);
    setCursor(null);
    fetchArticles(false);
  }, [fetchArticles]);

  return { articles, loading, error, hasMore, loadMore, refresh };
}
