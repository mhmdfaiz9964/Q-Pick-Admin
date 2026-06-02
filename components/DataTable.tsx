import React, { useState, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, Filter } from 'lucide-react';
import { SkeletonTable } from './SkeletonLoaders';
import EmptyState from './EmptyState';

interface Column {
  key: string;
  header: string;
  render?: (item: any) => React.ReactNode;
}

interface FilterOption {
  label: string;
  value: string;
}

interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
}

interface DataTableProps {
  columns: Column[];
  data: any[];
  totalItems?: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  searchPlaceholder?: string;
  onSearch: (query: string) => void;
  filters?: FilterConfig[];
  activeFilters?: Record<string, string>;
  onFilterChange?: (key: string, value: string) => void;
  isLoading?: boolean;
  emptyStateTitle?: string;
  emptyStateDesc?: string;
  emptyStateAction?: string;
  onEmptyStateAction?: () => void;
  onExport?: () => void;
}

export default function DataTable({
  columns,
  data,
  totalItems,
  page,
  limit,
  onPageChange,
  onLimitChange,
  searchPlaceholder = 'Search...',
  onSearch,
  filters = [],
  activeFilters = {},
  onFilterChange,
  isLoading = false,
  emptyStateTitle = 'No Data Found',
  emptyStateDesc = 'There is no data matching your criteria.',
  emptyStateAction,
  onEmptyStateAction,
  onExport
}: DataTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Debounced Search
  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm, onSearch]);

  const hasNextPage = totalItems ? page * limit < totalItems : data.length === limit;
  const hasPrevPage = page > 1;

  if (isLoading && data.length === 0) {
    return <SkeletonTable rows={limit} cols={columns.length} />;
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col w-full">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
          />
        </div>

        {/* Filters & Export */}
        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center">
          {filters.map(filter => (
            <div key={filter.key} className="flex items-center gap-2">
              <select
                value={activeFilters[filter.key] || ''}
                onChange={(e) => onFilterChange && onFilterChange(filter.key, e.target.value)}
                className="py-2 pl-3 pr-8 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="">{filter.label} (All)</option>
                {filter.options.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          ))}

          {onExport && (
            <button 
              onClick={onExport}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold rounded-lg transition-colors"
            >
              <Download size={16} />
              Export
            </button>
          )}
        </div>
      </div>

      {/* Table Content */}
      {data.length === 0 && !isLoading ? (
        <div className="p-8">
          <EmptyState 
            title={emptyStateTitle}
            description={emptyStateDesc}
            actionLabel={emptyStateAction}
            onAction={onEmptyStateAction}
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-6 py-4 whitespace-nowrap">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((row, rowIndex) => (
                <tr key={row.id || rowIndex} className="hover:bg-slate-50/50 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className="px-6 py-4">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      <div className="p-4 border-t border-slate-200 bg-white flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
        <div className="flex items-center gap-2 text-slate-500">
          <span>Rows per page:</span>
          <select 
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="border border-slate-300 rounded p-1 focus:outline-none"
          >
            {[10, 25, 50, 100].map(val => (
              <option key={val} value={val}>{val}</option>
            ))}
          </select>
          {totalItems !== undefined && (
            <span className="ml-4">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, totalItems)} of {totalItems} results
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(1)}
            disabled={!hasPrevPage}
            className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronsLeft size={18} />
          </button>
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={!hasPrevPage}
            className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={18} />
          </button>
          
          <span className="px-4 py-1.5 bg-blue-50 text-blue-700 font-bold rounded border border-blue-100">
            Page {page}
          </span>

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={!hasNextPage}
            className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
