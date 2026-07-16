import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  type QueryDocumentSnapshot,
  type DocumentData,
  increment,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Article, Category, Comment } from '../types';

// ========== 文章 ==========

interface GetArticlesOptions {
  status?: 'draft' | 'published';
  category?: string;
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
}

export async function getArticles({
  status = 'published',
  category,
  pageSize = 10,
  cursor = null,
}: GetArticlesOptions = {}): Promise<{
  articles: Article[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
}> {
  const constraints: ReturnType<typeof where | typeof orderBy | typeof limit | typeof startAfter>[] = [
    where('status', '==', status),
    orderBy('publishedAt', 'desc'),
    limit(pageSize + 1),
  ];

  if (category) {
    constraints.unshift(where('categories', 'array-contains', category));
  }

  if (cursor) {
    constraints.splice(constraints.length - 1, 0, startAfter(cursor));
  }

  const q = query(collection(db, 'articles'), ...constraints);
  const snapshot = await getDocs(q);

  const hasMore = snapshot.docs.length > pageSize;
  const docs = hasMore ? snapshot.docs.slice(0, pageSize) : snapshot.docs;

  const articles = docs.map(d => ({
    id: d.id,
    ...d.data(),
  })) as Article[];

  return {
    articles,
    lastDoc: hasMore ? docs[docs.length - 1] : null,
  };
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  // slug 即 Firestore 文档 ID
  const docRef = doc(db, 'articles', slug);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) return null;

  // 递增阅读计数（异步，不等待）
  updateDoc(docRef, { viewCount: increment(1) }).catch(() => {});

  return { id: docSnap.id, ...docSnap.data() } as Article;
}

export async function createArticle(data: Omit<Article, 'id' | 'viewCount' | 'commentCount' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'articles'), {
    ...data,
    viewCount: 0,
    commentCount: 0,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function updateArticle(id: string, data: Partial<Article>): Promise<void> {
  const docRef = doc(db, 'articles', id);
  await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
}

export async function deleteArticle(id: string): Promise<void> {
  await deleteDoc(doc(db, 'articles', id));
}

// ========== 分类 ==========

export async function getCategories(): Promise<Category[]> {
  const q = query(collection(db, 'categories'), orderBy('name', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }) as Category);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const q = query(collection(db, 'categories'), where('slug', '==', slug), limit(1));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as Category;
}

// ========== 评论 ==========

export async function getComments(articleId: string): Promise<Comment[]> {
  const q = query(
    collection(db, 'comments'),
    where('articleId', '==', articleId),
    orderBy('createdAt', 'asc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }) as Comment);
}

export async function addComment(data: Omit<Comment, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'comments'), {
    ...data,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  // 更新文章评论计数
  const articleRef = doc(db, 'articles', data.articleId);
  updateDoc(articleRef, { commentCount: increment(1) }).catch(() => {});

  return docRef.id;
}

export async function deleteComment(id: string, articleId: string): Promise<void> {
  await deleteDoc(doc(db, 'comments', id));

  // 更新文章评论计数
  const articleRef = doc(db, 'articles', articleId);
  updateDoc(articleRef, { commentCount: increment(-1) }).catch(() => {});
}

// ========== 用户 ==========

export async function getUserByUid(uid: string): Promise<DocumentData | null> {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() };
}

export async function updateUser(uid: string, data: Record<string, unknown>): Promise<void> {
  const docRef = doc(db, 'users', uid);
  await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
}
