import { useState } from 'react';
import toast from 'react-hot-toast';
import { copyToClipboard, getShareUrl, getTwitterShareUrl, getEmailShareUrl } from '../../utils/share';

interface ShareButtonsProps {
  title: string;
  slug: string;
}

export default function ShareButtons({ title, slug }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    const url = getShareUrl(slug);
    const success = await copyToClipboard(url);
    if (success) {
      setCopied(true);
      toast.success('链接已复制到剪贴板');
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('复制失败，请手动复制');
    }
  };

  const handleTwitterShare = () => {
    window.open(getTwitterShareUrl(title, slug), '_blank', 'noopener,noreferrer,width=600,height=400');
  };

  const handleEmailShare = () => {
    window.location.href = getEmailShareUrl(title, slug);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-600 dark:text-gray-300">分享：</span>

      {/* 复制链接 */}
      <button
        onClick={handleCopyLink}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700
                   dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200 transition-colors"
        title="复制链接"
      >
        {copied ? (
          <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101
                 m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
        )}
      </button>

      {/* Twitter/X 分享 */}
      <button
        onClick={handleTwitterShare}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700
                   dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200 transition-colors"
        title="分享到 Twitter / X"
      >
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </button>

      {/* 邮件分享 */}
      <button
        onClick={handleEmailShare}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700
                   dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200 transition-colors"
        title="通过邮件分享"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </button>
    </div>
  );
}
