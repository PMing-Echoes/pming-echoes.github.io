// ========== 用户角色 ==========
export type UserRole = 'admin' | 'author' | 'reader';

// ========== 文章状态 ==========
export type ArticleStatus = 'draft' | 'published';

// ========== 用户 ==========
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
  bio: string;
  providers: string[];               // 已绑定的身份提供者，如 ['password', 'google.com', 'github.com']
  createdAt: Date;
  updatedAt: Date;
}

// ========== 文章 ==========
export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  summary: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  categories: string[];
  tags: string[];
  coverImage: string | null;
  status: ArticleStatus;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  viewCount: number;
  commentCount: number;
}

// ========== 文章表单数据（创建/编辑时使用） ==========
export interface ArticleFormData {
  title: string;
  content: string;
  categories: string[];
  tags: string[];
  coverImage: string;
  status: ArticleStatus;
}

// ========== 评论 ==========
export interface Comment {
  id: string;
  articleId: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  content: string;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ========== 分类 ==========
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  articleCount: number;
  createdAt: Date;
}

// ========== 备份状态 ==========
export interface BackupStatus {
  lastSync: Date | null;
  cachedArticles: number;
  cachedComments: number;
  isOnline: boolean;
}

// ========== 分页 ==========
export interface PaginationState {
  currentPage: number;
  pageSize: number;
  totalCount: number;
}
