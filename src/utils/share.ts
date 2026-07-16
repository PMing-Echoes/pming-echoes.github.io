/**
 * 生成文章的分享链接
 */
export function getShareUrl(slug: string): string {
  return `${window.location.origin}/articles/${slug}`;
}

/**
 * 复制文本到剪贴板
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 降级方案
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}

/**
 * 生成 Twitter/X 分享链接
 */
export function getTwitterShareUrl(title: string, slug: string): string {
  const url = getShareUrl(slug);
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
}

/**
 * 生成邮件分享链接
 */
export function getEmailShareUrl(title: string, slug: string): string {
  const url = getShareUrl(slug);
  return `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;
}
