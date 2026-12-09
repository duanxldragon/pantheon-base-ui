import React from 'react';
import { Info } from 'lucide-react';

export interface PageContainerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const PageContainer: React.FC<PageContainerProps> = ({
  title,
  description,
  actions,
  children,
  className,
  ...rest
}) => {
  const descTooltip = typeof description === 'string' ? description : undefined;

  return (
    <main className={className ? `screen ${className}` : 'screen'} {...rest}>
      {(title || actions) && (
        <header className="page-head">
          <div className="flex items-center gap-2 min-w-0">
            {title ? <h1>{title}</h1> : null}
            {descTooltip ? (
              <span
                className="inline-flex items-center text-[var(--text-muted)] hover:text-[var(--primary)] cursor-help shrink-0"
                title={descTooltip}
                aria-label="页面说明"
              >
                <Info size={14} />
              </span>
            ) : null}
          </div>
          {actions ? <div className="head-buttons">{actions}</div> : null}
        </header>
      )}
      {children}
    </main>
  );
};

export default PageContainer;
