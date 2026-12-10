import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationProps {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (p: number) => void;
  onPageSizeChange?: (size: number) => void;
}

export const AppPagination: React.FC<PaginationProps> = ({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="pagination">
      <span className="tabular">
        共 <strong>{total}</strong> 条记录 · 第 {page} / {totalPages} 页
      </span>
      <div className="flex items-center gap-3 flex-wrap">
        {onPageSizeChange && (
          <label className="flex items-center gap-1.5">
            <span>每页</span>
            <select
              className="filter-select"
              style={{ height: 30, padding: '0 8px' }}
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
            >
              {[10, 20, 50].map((s) => (
                <option key={s} value={s}>
                  {s} 条
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="pagination-controls">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="上一页"
          >
            <ChevronLeft size={14} />
          </button>
          {pages.map((p) => (
            <button
              type="button"
              key={p}
              className={p === page ? 'active' : ''}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="下一页"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export interface AppTableColumn<T> {
  key: string;
  title: React.ReactNode;
  width?: string | number;
  align?: 'left' | 'center' | 'right';
  render: (row: T, index: number) => React.ReactNode;
}

export interface AppTableProps<T = never> {
  children?: React.ReactNode;
  className?: string;
  data?: T[];
  rowKey?: (row: T, index: number) => React.Key;
  columns?: Array<AppTableColumn<T>>;
  emptyText?: React.ReactNode;
}

function AppTable<T = never>({
  children,
  className,
  data,
  rowKey,
  columns,
  emptyText = '暂无匹配数据',
}: AppTableProps<T>) {
  if (columns && data) {
    return (
      <div className={className ? `data-table-wrap ${className}` : 'data-table-wrap'}>
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    width: col.width,
                    textAlign: col.align ?? 'left',
                  }}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-10 text-center text-[13px] text-[var(--text-muted)]"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr key={rowKey ? rowKey(row, idx) : idx}>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{
                        width: col.width,
                        textAlign: col.align ?? 'left',
                      }}
                    >
                      {col.render(row, idx)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  }

  const childArray = React.Children.toArray(children);
  let headerColCount = 1;
  for (const child of childArray) {
    if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === 'thead') {
      const tr = React.Children.toArray(child.props.children).find(
        (c) => React.isValidElement(c) && c.type === 'tr',
      );
      if (React.isValidElement<{ children?: React.ReactNode }>(tr)) {
        headerColCount = Math.max(1, React.Children.toArray(tr.props.children).length);
      }
    }
  }

  const enhancedChildren = childArray.map((child) => {
    if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === 'tbody') {
      const rows = React.Children.toArray(child.props.children).filter(Boolean);
      if (rows.length === 0) {
        return React.cloneElement(
          child,
          undefined,
          <tr>
            <td
              colSpan={headerColCount}
              className="py-10 text-center text-[13px] text-[var(--text-muted)]"
            >
              {emptyText}
            </td>
          </tr>,
        );
      }
    }
    return child;
  });

  return (
    <div className={className ? `data-table-wrap ${className}` : 'data-table-wrap'}>
      <table className="data-table">{enhancedChildren}</table>
    </div>
  );
}

export default AppTable;
