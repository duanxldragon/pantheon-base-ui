import React from 'react';

type SideRailTone = 'neutral' | 'warning' | 'danger';

export const SideRailPanel: React.FC<{
  title?: React.ReactNode;
  extra?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}> = ({ title, extra, className, children }) => (
  <aside className={className ? `col-right ${className}` : 'col-right'}>
    {(title || extra) && (
      <div className="panel-heading">
        {title ? <span>{title}</span> : <span />}
        {extra ? <div>{extra}</div> : null}
      </div>
    )}
    {children}
  </aside>
);

export const SideRailStack: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className, children }) => (
  <div className={className ? `flex flex-col gap-1.5 ${className}` : 'flex flex-col gap-1.5'}>
    {children}
  </div>
);

/**
 * Modeled on BlueKing `Descriptions /左右/12px (32px row height)`:
 * Key on the left (#979ba5, 12px), Value on the right (#313238, 12.5px).
 * Optional `description` becomes a quiet hover tooltip instead of a verbose 3rd text paragraph.
 */
export const SideRailItem: React.FC<{
  label?: React.ReactNode;
  value?: React.ReactNode;
  description?: React.ReactNode;
  tone?: SideRailTone;
  className?: string;
}> = ({ label, value, description, tone = 'neutral', className }) => {
  const valTone =
    tone === 'danger'
      ? 'text-[var(--danger)]'
      : tone === 'warning'
        ? 'text-[var(--warning)]'
        : 'text-[var(--text-primary)]';

  return (
    <div
      title={typeof description === 'string' ? description : undefined}
      className={`flex items-center justify-between gap-3 py-2 px-1 text-[12px] ${className ?? ''}`}
    >
      {label ? (
        <span className="text-[var(--text-muted)] shrink-0">{label}</span>
      ) : null}
      {value ? (
        <strong className={`font-medium text-right truncate tabular ${valTone}`}>
          {value}
        </strong>
      ) : null}
    </div>
  );
};

export const SideRailNote: React.FC<{
  title?: React.ReactNode;
  description?: React.ReactNode;
  tone?: SideRailTone;
  className?: string;
}> = ({ title, description, tone = 'neutral', className }) => {
  const boxTone = tone === 'danger' ? 'danger' : tone === 'warning' ? '' : 'info';
  return (
    <div
      title={typeof description === 'string' ? description : undefined}
      className={`insight-box py-2 px-2.5 my-2 ${boxTone} ${className ?? ''}`}
    >
      {title ? <strong className="text-[12px] m-0">{title}</strong> : null}
    </div>
  );
};
