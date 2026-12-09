import React from 'react';
import { X } from 'lucide-react';

export interface AppModalProps {
  visible?: boolean;
  open?: boolean;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  onCancel?: () => void;
  onClose?: () => void;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  children: React.ReactNode;
}

const AppModal: React.FC<AppModalProps> = ({
  visible,
  open,
  title,
  subtitle,
  onCancel,
  onClose,
  footer,
  size = 'md',
  className,
  children,
}) => {
  const isVisible = visible ?? open ?? false;
  const handleCancel = onCancel ?? onClose;
  if (!isVisible) return null;

  const sizeClassMap: Record<NonNullable<AppModalProps['size']>, string> = {
    sm: 'app-modal app-modal--sm',
    md: 'app-modal app-modal--md',
    lg: 'app-modal app-modal--lg',
    xl: 'app-modal app-modal--xl',
  };

  return (
    <div className="overlay-scrim" onMouseDown={handleCancel}>
      <section
        className={className ? `${sizeClassMap[size]} ${className}` : sizeClassMap[size]}
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {(title || handleCancel) && (
          <header className="app-modal__header">
            <div className="min-w-0 flex-1">
              {title ? <h2>{title}</h2> : null}
              {subtitle ? <p>{subtitle}</p> : null}
            </div>
            {handleCancel ? (
              <button type="button" className="btn btn-sm" onClick={handleCancel} aria-label="关闭">
                <X size={15} />
              </button>
            ) : null}
          </header>
        )}
        <div className="app-modal__body">{children}</div>
        {footer ? <footer className="app-modal__footer">{footer}</footer> : null}
      </section>
    </div>
  );
};

export default AppModal;
