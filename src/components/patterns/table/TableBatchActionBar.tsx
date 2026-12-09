import React from 'react';

export interface TableBatchActionBarProps {
  selectedCount: number;
  totalCount?: number;
  onClear: () => void;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const TableBatchActionBar: React.FC<TableBatchActionBarProps> = ({
  selectedCount,
  totalCount,
  onClear,
  actions,
  children,
}) => {
  if (selectedCount <= 0) return null;
  return (
    <div className="mx-3 mb-2.5 px-3.5 py-2.5 rounded-lg bg-[var(--primary-soft)] border border-[var(--primary)] flex items-center justify-between gap-3 flex-wrap">
      <div className="text-[13px] font-medium text-[var(--text-primary)]">
        已跨页选中 <strong className="text-[var(--primary)]">{selectedCount}</strong> 项记录
        {typeof totalCount === 'number' ? (
          <span className="text-[12px] text-[var(--text-secondary)] ml-1.5">
            （共 {totalCount} 项）
          </span>
        ) : null}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {actions}
        {children}
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
          清空已选
        </button>
      </div>
    </div>
  );
};

export default TableBatchActionBar;
