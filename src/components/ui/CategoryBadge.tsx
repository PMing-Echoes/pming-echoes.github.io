import { Link } from 'react-router-dom';

interface CategoryBadgeProps {
  name: string;
  slug?: string;
  clickable?: boolean;
  active?: boolean;
}

export default function CategoryBadge({ name, slug, clickable = true, active = false }: CategoryBadgeProps) {
  const classes = active
    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700'
    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700';

  const el = (
    <span className={`inline-block rounded-full border px-3 py-0.5 text-xs font-medium transition-colors ${classes}`}>
      {name}
    </span>
  );

  if (clickable && slug) {
    return <Link to={`/categories/${slug}`}>{el}</Link>;
  }

  return el;
}
