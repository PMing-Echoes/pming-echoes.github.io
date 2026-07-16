import { useCallback } from 'react';
import {
  cacheArticle,
  cacheArticles,
  getCachedArticles,
  getCachedArticleCount,
  cacheComments,
  getCachedComments,
  getCachedCommentCount,
  cacheCategories,
  getCachedCategories,
  downloadBackup,
} from '../lib/backup';
import type { Article, Comment, Category } from '../types';

export function useLocalBackup() {
  const cacheArticleData = useCallback(async (article: Article) => {
    await cacheArticle(article);
  }, []);

  const cacheArticleListData = useCallback(async (articles: Article[]) => {
    await cacheArticles(articles);
  }, []);

  const getCachedArticleList = useCallback(async (): Promise<Article[]> => {
    return getCachedArticles();
  }, []);

  const cacheCommentData = useCallback(async (articleId: string, comments: Comment[]) => {
    await cacheComments(articleId, comments);
  }, []);

  const getCachedCommentList = useCallback(async (articleId: string): Promise<Comment[]> => {
    return getCachedComments(articleId);
  }, []);

  const cacheCategoryData = useCallback(async (categories: Category[]) => {
    await cacheCategories(categories);
  }, []);

  const getCachedCategoryList = useCallback(async (): Promise<Category[]> => {
    return getCachedCategories();
  }, []);

  const getCacheCounts = useCallback(async (): Promise<{ articles: number; comments: number }> => {
    const [articles, comments] = await Promise.all([
      getCachedArticleCount(),
      getCachedCommentCount(),
    ]);
    return { articles, comments };
  }, []);

  const exportBackup = useCallback(async () => {
    await downloadBackup();
  }, []);

  return {
    cacheArticle: cacheArticleData,
    cacheArticles: cacheArticleListData,
    getCachedArticles: getCachedArticleList,
    cacheComments: cacheCommentData,
    getCachedComments: getCachedCommentList,
    cacheCategories: cacheCategoryData,
    getCachedCategories: getCachedCategoryList,
    getCacheCounts,
    exportBackup,
  };
}
