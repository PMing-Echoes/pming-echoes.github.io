import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Article, Comment, Category } from '../types';

// ========== IndexedDB Schema ==========

interface BlogDB extends DBSchema {
  articles: {
    key: string;
    value: Article & { cachedAt: number };
    indexes: { 'by-publishedAt': number };
  };
  comments: {
    key: string;
    value: Comment & { cachedAt: number };
    indexes: { 'by-articleId': string };
  };
  categories: {
    key: string;
    value: Category & { cachedAt: number };
  };
  metadata: {
    key: string;
    value: { key: string; value: unknown };
  };
}

let dbInstance: IDBPDatabase<BlogDB> | null = null;

/**
 * 初始化 IndexedDB 数据库
 */
export async function initDB(): Promise<IDBPDatabase<BlogDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<BlogDB>('blog-offline-cache', 1, {
    upgrade(db) {
      // 文章存储
      if (!db.objectStoreNames.contains('articles')) {
        const articleStore = db.createObjectStore('articles', { keyPath: 'id' });
        articleStore.createIndex('by-publishedAt', 'publishedAt');
      }

      // 评论存储
      if (!db.objectStoreNames.contains('comments')) {
        const commentStore = db.createObjectStore('comments', { keyPath: 'id' });
        commentStore.createIndex('by-articleId', 'articleId');
      }

      // 分类存储
      if (!db.objectStoreNames.contains('categories')) {
        db.createObjectStore('categories', { keyPath: 'id' });
      }

      // 元数据存储
      if (!db.objectStoreNames.contains('metadata')) {
        db.createObjectStore('metadata', { keyPath: 'key' });
      }
    },
  });

  return dbInstance;
}

// ========== 文章缓存 ==========

export async function cacheArticle(article: Article): Promise<void> {
  const db = await initDB();
  await db.put('articles', { ...article, cachedAt: Date.now() });
}

export async function cacheArticles(articles: Article[]): Promise<void> {
  const db = await initDB();
  const tx = db.transaction('articles', 'readwrite');
  await Promise.all(
    articles.map(article => tx.store.put({ ...article, cachedAt: Date.now() }))
  );
  await tx.done;
}

export async function getCachedArticles(): Promise<Article[]> {
  const db = await initDB();
  const articles = await db.getAllFromIndex('articles', 'by-publishedAt');
  return articles.sort((a, b) => {
    const aTime = a.publishedAt ? new Date(a.publishedAt.toString()).getTime() : 0;
    const bTime = b.publishedAt ? new Date(b.publishedAt.toString()).getTime() : 0;
    return bTime - aTime;
  });
}

export async function getCachedArticleCount(): Promise<number> {
  const db = await initDB();
  return db.count('articles');
}

// ========== 评论缓存 ==========

export async function cacheComments(_articleId: string, comments: Comment[]): Promise<void> {
  const db = await initDB();
  const tx = db.transaction('comments', 'readwrite');
  await Promise.all(
    comments.map(comment => tx.store.put({ ...comment, cachedAt: Date.now() }))
  );
  await tx.done;
}

export async function getCachedComments(articleId: string): Promise<Comment[]> {
  const db = await initDB();
  return db.getAllFromIndex('comments', 'by-articleId', articleId);
}

export async function getCachedCommentCount(): Promise<number> {
  const db = await initDB();
  return db.count('comments');
}

// ========== 分类缓存 ==========

export async function cacheCategories(categories: Category[]): Promise<void> {
  const db = await initDB();
  const tx = db.transaction('categories', 'readwrite');
  await Promise.all(
    categories.map(cat => tx.store.put({ ...cat, cachedAt: Date.now() }))
  );
  await tx.done;
}

export async function getCachedCategories(): Promise<Category[]> {
  const db = await initDB();
  return db.getAll('categories');
}

// ========== 导出备份 ==========

export async function exportBackupAsJSON(): Promise<string> {
  const db = await initDB();
  const articles = await db.getAll('articles');
  const comments = await db.getAll('comments');
  const categories = await db.getAll('categories');

  const backup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    articles,
    comments,
    categories,
  };

  return JSON.stringify(backup, null, 2);
}

/**
 * 下载备份文件
 */
export async function downloadBackup(): Promise<void> {
  const json = await exportBackupAsJSON();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `blog-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
