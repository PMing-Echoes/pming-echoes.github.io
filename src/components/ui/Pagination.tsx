interface PaginationProps {
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
}

export default function Pagination({ hasMore, loading, onLoadMore }: PaginationProps) {
  if (!hasMore) return null;

  return (
    <div className="flex justify-center py-8">
      <button
        onClick={onLoadMore}
        disabled={loading}
        className="rounded-lg border border-gray-300 bg-white px-6 py-2.5
                   text-sm font-medium text-gray-700 transition-colors
                   hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed
                   dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300
                   dark:hover:bg-gray-700"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            加载中...
          </span>
        ) : (
          '加载更多'
        )}
      </button>
    </div>
  );
}
