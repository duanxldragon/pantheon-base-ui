import React, { useState } from 'react';
import { PanelRightClose, PanelRightOpen } from 'lucide-react';

export interface PageSplitLayoutProps {
  leftRail?: React.ReactNode;
  rightRail?: React.ReactNode;
  rail?: React.ReactNode;
  railWidth?: number;
  railCollapsed?: boolean;
  variant?: '2-insight' | '3-cmdb' | '3-wide';
  defaultRightCollapsed?: boolean;
  children: React.ReactNode;
  className?: string;
}

const PageSplitLayout: React.FC<PageSplitLayoutProps> = ({
  leftRail,
  rightRail,
  rail,
  railWidth,
  railCollapsed,
  variant = '2-insight',
  defaultRightCollapsed = false,
  children,
  className,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultRightCollapsed);
  const effectiveRightRail = rightRail ?? rail;
  const isControlled = typeof railCollapsed === 'boolean';
  const rightCollapsed = isControlled ? railCollapsed : internalCollapsed;

  const layoutClass =
    variant === '3-cmdb'
      ? 'split-3-cmdb'
      : variant === '3-wide'
        ? 'split-3-wide'
        : 'split-2-insight';

  const hasRight = Boolean(effectiveRightRail);
  const resolvedClass = [
    layoutClass,
    hasRight && rightCollapsed ? 'right-rail-collapsed' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={resolvedClass}>
      {leftRail}
      {children}
      {hasRight &&
        (rightCollapsed ? (
          !isControlled ? (
            <aside className="col-right-dock" aria-label="已收起的详情与诊断栏">
              <button
                type="button"
                className="rail-dock-expand-btn"
                onClick={() => setInternalCollapsed(false)}
                title="展开右侧详情与诊断栏"
                aria-label="展开右侧详情与诊断栏"
              >
                <PanelRightOpen size={15} />
                <span>展开诊断栏</span>
              </button>
            </aside>
          ) : null
        ) : (
          <div
            className="split-right-host"
            style={railWidth ? { maxWidth: `${railWidth}px`, width: '100%' } : undefined}
          >
            {!isControlled && (
              <button
                type="button"
                className="rail-float-collapse-btn"
                onClick={() => setInternalCollapsed(true)}
                title="收起右侧面板以铺满主工作区"
                aria-label="收起右侧面板"
              >
                <PanelRightClose size={14} />
              </button>
            )}
            {effectiveRightRail}
          </div>
        ))}
    </div>
  );
};

export default PageSplitLayout;
