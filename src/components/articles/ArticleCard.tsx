import { Link } from 'react-router-dom';
import type { Article } from '../../types';
import { formatDate } from '../../utils/date';
import CategoryBadge from '../ui/CategoryBadge';

interface ArticleCardProps {
  article: Article;
}

export default function ArticleCard({ article }: ArticleCardProps) {
  return (
    <article className="group rounded-xl border border-gray-300 bg-white p-5 shadow-sm
                        transition-all duration-200 hover:shadow-md
                        hover:border-indigo-200
                        dark:border-gray-800 dark:bg-gray-900
                        dark:hover:border-indigo-800 animate-fade-in">
      <Link to={`/articles/${article.slug || article.id}`} className="block">
        {/* 分类标签 */}
        {article.categories.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {article.categories.map(cat => (
              <CategoryBadge key={cat} name={cat} slug={cat} />
            ))}
          </div>
        )}

        {/* 标题 */}
        <h2 className="mb-2 text-lg font-semibold text-gray-900
                       group-hover:text-indigo-600 dark:text-gray-100
                       dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
          {article.title}
        </h2>

        {/* 摘要 */}
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
          {article.summary || article.content.slice(0, 150)}
        </p>

        {/* 底部信息 */}
        <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
          {/* 作者头像 */}
          {article.authorPhotoURL ? (
            <img
              src={article.authorPhotoURL}
              alt={article.authorName}
              className="h-5 w-5 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-5 w-5 items-center justify-center rounded-full
                             bg-indigo-100 text-[10px] font-medium text-indigo-600
                             dark:bg-indigo-900/50 dark:text-indigo-300">
              {article.authorName?.charAt(0) || '?'}
            </span>
          )}

          <span>{article.authorName}</span>
          <span>·</span>
          {article.publishedAt && (
            <time dateTime={article.publishedAt.toISOString?.()}>
              {formatDate(article.publishedAt.toString())}
            </time>
          )}
          <span>·</span>
          <span>{article.viewCount} 次阅读</span>
          {article.commentCount > 0 && (
            <>
              <span>·</span>
              <span>{article.commentCount} 条评论</span>
            </>
          )}
        </div>
      </Link>
    </article>
  );
}
