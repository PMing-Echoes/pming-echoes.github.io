import { SITE_NAME } from '../../utils/constants';

export default function Footer() {
  return (
    <footer className="border-t border-gray-300 bg-gray-50
                       dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            &copy; {new Date().getFullYear()} {SITE_NAME}. 保留所有权利。
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            由 React + Firebase 驱动 &middot; 托管于 GitHub Pages
          </p>
        </div>
      </div>
    </footer>
  );
}
