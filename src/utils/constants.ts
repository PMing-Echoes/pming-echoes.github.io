// ========== 角色常量 ==========
export const ROLES = {
  ADMIN: 'admin' as const,
  AUTHOR: 'author' as const,
  READER: 'reader' as const,
} as const;

// ========== 角色显示名称 ==========
export const ROLE_LABELS: Record<string, string> = {
  admin: '管理员',
  author: '作者',
  reader: '读者',
};

// ========== 角色颜色 ==========
export const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  author: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  reader: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400',
};

// ========== 分页默认值 ==========
export const DEFAULT_PAGE_SIZE = 10;

// ========== 身份提供者映射 ==========
export const PROVIDER_LABELS: Record<string, string> = {
  password: '邮箱密码',
  'google.com': 'Google',
  'github.com': 'GitHub',
};

export const PROVIDER_ICONS: Record<string, string> = {
  password: '📧',
  'google.com': '🔵',
  'github.com': '🐙',
};

// ========== 站点信息 ==========
export const SITE_NAME = 'PMing 的博客';
export const SITE_DESCRIPTION = '技术、生活与随笔';
