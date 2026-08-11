import { useLocation } from 'react-router-dom';
import { Home, ChevronRight } from 'lucide-react';
import { navigationItems } from '../../utils/icons';

export default function Breadcrumb({ items }) {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  const allItems = Object.values(navigationItems).flat();
  const findLabel = (path) => {
    const item = allItems.find((i) => i.path === path || i.path === '/' + path);
    return item?.label || path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, ' ');
  };

  return (
    <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
      <Home size={12} />
      {segments.map((seg, idx) => {
        const isLast = idx === segments.length - 1;
        const label = findLabel(seg);
        return (
          <span key={seg} className="flex items-center gap-1.5">
            {idx > 0 && <ChevronRight size={10} />}
            <span className={isLast ? 'text-gray-700 dark:text-gray-300 font-medium' : ''}>{label}</span>
          </span>
        );
      })}
    </nav>
  );
}
