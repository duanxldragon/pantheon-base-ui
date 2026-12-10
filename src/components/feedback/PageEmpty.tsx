import React from 'react';
import { Inbox } from 'lucide-react';

export interface PageEmptyProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

const PageEmpty: React.FC<PageEmptyProps> = ({ title, description, action }) => (
  <div className="py-12 px-6 text-center flex flex-col items-center justify-center">
    <span className="w-10 h-10 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-muted)] grid place-items-center mb-3">
      <Inbox size={18} />
    </span>
    <p className="text-[14px] font-semibold text-[var(--text-primary)] m-0 mb-1">{title}</p>
    {description ? (
      <p className="text-[13px] text-[var(--text-secondary)] m-0 mb-4 max-w-[420px] leading-relaxed">
        {description}
      </p>
    ) : null}
    {action}
  </div>
);

export default PageEmpty;
