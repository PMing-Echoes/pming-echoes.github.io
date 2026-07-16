import { format, formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

/**
 * 格式化日期为中文可读格式
 * 例如：2024年1月15日
 */
export function formatDate(date: Date | number | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'yyyy 年 M 月 d 日', { locale: zhCN });
}

/**
 * 格式化为相对时间（中文）
 * 例如：3 天前、大约 2 小时前
 */
export function formatRelativeTime(date: Date | number | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: zhCN });
}

/**
 * 格式化为 ISO 日期时间字符串
 */
export function formatDateTime(date: Date | number | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, "yyyy-MM-dd HH:mm:ss");
}
