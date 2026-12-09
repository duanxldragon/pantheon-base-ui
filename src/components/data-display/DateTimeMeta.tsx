import React from 'react';

export interface DateTimeMetaProps {
  value?: string | null;
  secondary?: string;
}

const DateTimeMeta: React.FC<DateTimeMetaProps> = ({ value, secondary }) => {
  if (!value) {
    return <span className="text-[var(--text-muted)]">—</span>;
  }
  return (
    <span className="inline-flex flex-col leading-tight tabular">
      <time className="mono text-[12.5px] text-[var(--text-primary)]">{value}</time>
      {secondary && (
        <small className="text-[11px] text-[var(--text-muted)] mt-0.5">{secondary}</small>
      )}
    </span>
  );
};

export default DateTimeMeta;
