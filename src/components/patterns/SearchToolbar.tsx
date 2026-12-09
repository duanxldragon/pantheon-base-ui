import React from 'react';
import { Search, X } from 'lucide-react';

export interface SearchToolbarProps {
  query?: string;
  onQueryChange?: (val: string) => void;
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
  filterOptions?: string[];
  filterValue?: string;
  onFilterChange?: (val: string) => void;
  filters?: React.ReactNode;
  onReset?: () => void;
  extra?: React.ReactNode;
}

const SearchToolbar: React.FC<SearchToolbarProps> = ({
  query,
  onQueryChange,
  value,
  onChange,
  placeholder = '搜索名称、地址、标签或负责人',
  filterOptions,
  filterValue,
  onFilterChange,
  filters,
  onReset,
  extra,
}) => {
  const effectiveQuery = query ?? value ?? '';
  const handleQueryChange = onQueryChange ?? onChange ?? (() => undefined);
  const hasFilters = Boolean(
    effectiveQuery || (filterValue && filterValue !== '全部'),
  );

  return (
    <div className="search-toolbar">
      <label className="search-input-wrap">
        <Search size={15} />
        <input
          value={effectiveQuery}
          onChange={(e) => handleQueryChange(e.target.value)}
          aria-label={placeholder}
          placeholder={placeholder}
        />
        {effectiveQuery && (
          <button
            type="button"
            className="btn-ghost p-1 rounded"
            onClick={() => handleQueryChange('')}
            aria-label="清空搜索"
          >
            <X size={13} />
          </button>
        )}
      </label>

      {filterOptions && onFilterChange && (
        <select
          className="filter-select"
          value={filterValue}
          onChange={(e) => onFilterChange(e.target.value)}
          aria-label="状态筛选"
        >
          {filterOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )}

      {filters}

      <div className="ml-auto flex items-center gap-2">
        {hasFilters && onReset && (
          <button type="button" className="btn btn-sm" onClick={onReset}>
            重置筛选
          </button>
        )}
        {extra}
      </div>
    </div>
  );
};

export default SearchToolbar;
