import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react';

function SortIcon({ active, direction }) {
  if (active) {
    return direction === 'asc'
      ? <ChevronUp size={14} className="text-indigo-600 dark:text-indigo-400" />
      : <ChevronDown size={14} className="text-indigo-600 dark:text-indigo-400" />;
  }
  return <ChevronsUpDown size={14} className="text-gray-400" />;
}

export default function Table({
  columns, data, onSort, sortColumn, sortDirection,
  loading, emptyMessage = 'Tidak ada data', onRowClick,
  zebra = true, stickyHeader = true, stickyFirst = false, compact = false, fit = false,
}) {
  const cellClass = compact ? 'px-2.5 py-2 text-xs' : 'px-5 py-4';
  const thClass = `${cellClass} text-left font-semibold text-gray-600 dark:text-gray-300 text-[11px] uppercase tracking-wider`;
  const tdClass = `${cellClass} text-gray-700 dark:text-gray-300 ${fit ? 'truncate' : 'whitespace-nowrap'}`;
  const wrapperClass = `w-full max-w-full min-w-0 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 ${fit ? 'overflow-hidden' : 'overflow-x-auto'}`;
  const tableClass = `w-full min-w-0 text-sm ${fit ? 'table-fixed' : ''}`;

  if (loading) {
    return (
      <div className={wrapperClass}>
        <table className={tableClass}>
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/80">
              {columns.map((col, ci) => (
                <th key={col.key} className={`${thClass} ${stickyFirst && ci === 0 ? 'sticky left-0 z-10 bg-gray-50 dark:bg-gray-800/80' : ''}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
              {[1, 2, 3, 4, 5].map((row) => (
                  <tr key={row} className="border-t border-gray-100 dark:border-gray-700">
                    {columns.map((col, ci) => (
                      <td key={col.key} className={`${cellClass} ${stickyFirst && ci === 0 ? 'sticky left-0 z-10 bg-white dark:bg-gray-800' : ''} ${fit ? 'truncate' : ''}`}>
                    <div className="skeleton h-4 w-3/4 rounded" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
        <table className={tableClass}>
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-gray-200 dark:border-gray-700">
              {columns.map((col, ci) => (
                <th
                  key={col.key}
                  className={`${thClass} ${fit ? 'truncate' : ''} ${stickyFirst && ci === 0 ? 'sticky left-0 z-10 bg-slate-50 dark:bg-slate-800/80' : ''} ${col.sortable ? 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/50 select-none' : ''}`}
                  onClick={() => col.sortable && onSort?.(col.key)}
                >
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="min-w-0 truncate">{col.label}</span>
                    {col.sortable && <SortIcon active={sortColumn === col.key} direction={sortDirection} />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr
                key={row.id || row.key || idx}
                className={`
                  border-t border-gray-100 dark:border-gray-700
                  ${zebra && idx % 2 === 1 ? 'bg-gray-50/50 dark:bg-gray-800/30' : ''}
                  ${onRowClick ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30' : 'hover:bg-gray-50/50 dark:hover:bg-gray-700/20'}
                  transition-colors
                `}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col, ci) => (
                  <td key={col.key} className={`${tdClass} ${stickyFirst && ci === 0 ? 'sticky left-0 z-10 bg-white dark:bg-gray-800' : ''}`}>
                    {col.render ? col.render(row[col.key], row) : row[col.key] ?? '-'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
    </div>
  );
}
