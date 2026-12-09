import React, { useEffect, useRef, useState } from 'react';
import {
  MoreHorizontal,
  Pin,
  PinOff,
  RefreshCw,
  X,
  XCircle,
} from 'lucide-react';
import type { BaseView, ShellRouterContract } from '../router/types';
import type { OpenedPageTab, TabActionKey } from '../shellState';

export interface LayoutOpenedTabsProps<V extends string = BaseView> {
  enabled: boolean;
  tabs: Array<OpenedPageTab<V>>;
  activeView: V;
  contract: ShellRouterContract<V>;
  onSelect: (view: V) => void;
  onClose: (view: V) => void;
  onReorder: (dragView: V, targetView: V) => void;
  onContextAction: (action: TabActionKey, targetView: V) => void;
}

export function LayoutOpenedTabs<V extends string = BaseView>({
  enabled,
  tabs,
  activeView,
  contract,
  onSelect,
  onClose,
  onReorder,
  onContextAction,
}: LayoutOpenedTabsProps<V>) {
  const [draggingView, setDraggingView] = useState<V | null>(null);
  const [dragOverView, setDragOverView] = useState<V | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    view: V;
    x: number;
    y: number;
  } | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeAll = (e: MouseEvent) => {
      setContextMenu(null);
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', closeAll);
    return () => document.removeEventListener('mousedown', closeAll);
  }, []);

  if (!enabled) return null;

  const homeView = contract.homeView;
  const currentTab: OpenedPageTab<V> =
    tabs.find((t) => t.view === activeView) ?? {
      view: activeView,
      path: contract.viewPaths[activeView] || `/${activeView}`,
      title: contract.viewTitles[activeView] || activeView,
      closable: activeView !== homeView,
      pinned: activeView === homeView,
    };

  const contextTarget =
    (contextMenu && tabs.find((t) => t.view === contextMenu.view)) || currentTab;

  const renderMenuActions = (target: OpenedPageTab<V>, closeMenu: () => void) => {
    const targetIdx = tabs.findIndex((t) => t.view === target.view);
    const hasClosableRight =
      targetIdx >= 0 && tabs.slice(targetIdx + 1).some((t) => t.closable && !t.pinned);
    const hasClosableOthers = tabs.some(
      (t) => t.view !== target.view && t.closable && !t.pinned,
    );
    const hasAnyClosable = tabs.some((t) => t.closable && !t.pinned);

    return (
      <>
        <div className="px-2.5 py-1.5 border-b border-[var(--border-subtle)] mb-1">
          <strong className="block text-[12px] text-[var(--text-primary)] truncate">
            {target.title}
          </strong>
          <small className="block text-[10.5px] text-[var(--text-muted)] mono truncate">
            {target.path}
          </small>
        </div>
        <button
          type="button"
          className="shell-menu-item text-[12.5px]"
          onClick={() => {
            onContextAction('refresh', target.view);
            closeMenu();
          }}
        >
          <RefreshCw size={13} className="text-[var(--text-muted)]" />
          <span>刷新页面</span>
        </button>
        {target.view !== homeView && (
          <button
            type="button"
            className="shell-menu-item text-[12.5px]"
            onClick={() => {
              onContextAction('togglePin', target.view);
              closeMenu();
            }}
          >
            {target.pinned ? (
              <PinOff size={13} className="text-[var(--text-muted)]" />
            ) : (
              <Pin size={13} className="text-[var(--text-muted)]" />
            )}
            <span>{target.pinned ? '取消固定' : '固定页签'}</span>
          </button>
        )}
        <div className="my-1 border-t border-[var(--border-subtle)]" />
        <button
          type="button"
          className="shell-menu-item text-[12.5px]"
          disabled={!target.closable || target.pinned}
          onClick={() => {
            onContextAction('close', target.view);
            closeMenu();
          }}
        >
          <X size={13} className="text-[var(--text-muted)]" />
          <span>关闭当前</span>
        </button>
        <button
          type="button"
          className="shell-menu-item text-[12.5px]"
          disabled={!hasClosableOthers}
          onClick={() => {
            onContextAction('closeOthers', target.view);
            closeMenu();
          }}
        >
          <XCircle size={13} className="text-[var(--text-muted)]" />
          <span>关闭其他</span>
        </button>
        <button
          type="button"
          className="shell-menu-item text-[12.5px]"
          disabled={!hasClosableRight}
          onClick={() => {
            onContextAction('closeRight', target.view);
            closeMenu();
          }}
        >
          <XCircle size={13} className="text-[var(--text-muted)]" />
          <span>关闭右侧</span>
        </button>
        <button
          type="button"
          className="shell-menu-item danger text-[12.5px]"
          disabled={!hasAnyClosable}
          onClick={() => {
            onContextAction('closeAll', target.view);
            closeMenu();
          }}
        >
          <XCircle size={13} />
          <span>全部关闭</span>
        </button>
      </>
    );
  };

  return (
    <div
      className="opened-tabs-bar"
      role="navigation"
      aria-label="已打开工作页签"
    >
      <div className="opened-tabs-scroll" role="tablist">
        {tabs.map((tab) => {
          const isActive = tab.view === activeView;
          const isDragOver = dragOverView === tab.view && draggingView !== tab.view;
          return (
            <div
              key={tab.view}
              role="tab"
              aria-selected={isActive}
              tabIndex={0}
              draggable={tab.view !== homeView}
              title={`${tab.title} (${tab.path})`}
              onDragStart={() => setDraggingView(tab.view)}
              onDragOver={(e) => {
                if (!draggingView || tab.view === homeView) return;
                e.preventDefault();
                setDragOverView(tab.view);
              }}
              onDragLeave={() => {
                if (dragOverView === tab.view) setDragOverView(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (draggingView && draggingView !== tab.view && tab.view !== homeView) {
                  onReorder(draggingView, tab.view);
                }
                setDraggingView(null);
                setDragOverView(null);
              }}
              onDragEnd={() => {
                setDraggingView(null);
                setDragOverView(null);
              }}
              onClick={() => onSelect(tab.view)}
              onAuxClick={(e) => {
                if (e.button === 1 && tab.closable && !tab.pinned) {
                  e.preventDefault();
                  onClose(tab.view);
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                setContextMenu({
                  view: tab.view,
                  x: Math.min(e.clientX, window.innerWidth - 200),
                  y: e.clientY + 4,
                });
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(tab.view);
                }
              }}
              className={`opened-tab-item ${isActive ? 'active' : ''} ${
                isDragOver ? 'drag-over' : ''
              }`}
            >
              {tab.pinned && (
                <Pin
                  size={11}
                  className={isActive ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'}
                />
              )}
              <span className="opened-tab-title">{tab.title}</span>
              {tab.closable && !tab.pinned && (
                <button
                  type="button"
                  className="opened-tab-close"
                  aria-label={`关闭 ${tab.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose(tab.view);
                  }}
                >
                  <X size={11} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="opened-tabs-tools" ref={moreRef}>
        <button
          type="button"
          className="opened-tabs-tool-btn"
          title="刷新当前页面"
          aria-label="刷新当前页面"
          onClick={() => onContextAction('refresh', activeView)}
        >
          <RefreshCw size={12} />
        </button>
        <button
          type="button"
          className="opened-tabs-tool-btn"
          title="页签批量管理"
          aria-label="页签批量管理"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((v) => !v)}
        >
          <MoreHorizontal size={13} />
        </button>

        {moreOpen && (
          <div
            className="shell-popover-menu right-0 top-full mt-1 w-44 p-1 z-40"
            role="menu"
          >
            {renderMenuActions(currentTab, () => setMoreOpen(false))}
          </div>
        )}
      </div>

      {contextMenu && (
        <div
          className="shell-popover-menu fixed w-44 p-1 z-50"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          role="menu"
          onMouseDown={(e) => e.stopPropagation()}
        >
          {renderMenuActions(contextTarget, () => setContextMenu(null))}
        </div>
      )}
    </div>
  );
}

export default LayoutOpenedTabs;
