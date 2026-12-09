import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  ChevronDown,
  FileCheck2,
  Laptop,
  LayoutPanelLeft,
  LayoutPanelTop,
  Lock,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  MonitorSmartphone,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  User,
  UserCog,
  X,
} from 'lucide-react';
import PageForbidden from '../../components/feedback/PageForbidden';
import { usePermission } from '../../hooks/usePermission';
import {
  TenantViewpointBanner,
  TenantViewpointSwitcher,
} from '../../modules/auth/tenant/TenantViewpointSwitcher';
import {
  PERSONA_PROFILES,
  useAuthStore,
  type OperatorPersonaKey,
} from '../../store/useAuthStore';
import { baseShellRouterContract } from '../router/baseModules';
import type {
  BaseView,
  NotificationItem,
  Overlay,
  ShellRouterContract,
} from '../router/types';
import {
  LOCALE_LABELS,
  persistShellLayoutMode,
  readShellLayoutMode,
  SUPPORTED_LOCALES,
  updatePublicSettings,
  usePublicSettings,
  useShellLocale,
  type OpenedPageTab,
  type ShellLayoutMode,
  type SupportedLocale,
  type TabActionKey,
} from '../shellState';
import {
  usePantheonColorMode,
  type PantheonColorMode,
} from '../theme/colorMode';
import {
  applyDensityMode,
  getStoredDensityMode,
  usePantheonTheme,
  type PantheonThemeKey,
  type ShellDensityMode,
} from '../theme/theme';
import { CommandAndOverlayHost } from './commandPaletteRegistry';
import LayoutBreadcrumb from './LayoutBreadcrumb';
import LayoutOpenedTabs from './LayoutOpenedTabs';
import LayoutSideMenu from './LayoutSideMenu';

export interface AppLayoutProps<V extends string = BaseView> {
  view: V;
  onView: (v: V) => void;
  routerContract?: ShellRouterContract<V>;
  overlay: Overlay;
  onOverlay: (v: Overlay) => void;
  mobileOpen: boolean;
  onOpenMobile: () => void;
  onCloseMobile: () => void;
  notifications: Array<NotificationItem<V>>;
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  onConfirmDeploy?: () => void;
  toast: { title: string; desc: string } | null;
  onDismissToast: () => void;
  onNotifyToast: (title: string, desc: string) => void;
  operatorName: string;
  tenantViewpoint: string;
  onTenantViewpointChange: (id: string) => void;
  locked: boolean;
  onLockScreen: () => void;
  onUnlockScreen: () => void;
  onLogout: (notice?: string) => void;
  extraUserMenuItems?: Array<{
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
  }>;
  children: React.ReactNode;
}

export function AppLayout<V extends string = BaseView>({
  view,
  onView,
  routerContract,
  overlay,
  onOverlay,
  mobileOpen,
  onOpenMobile,
  onCloseMobile,
  notifications,
  onMarkAllRead,
  onMarkRead,
  onConfirmDeploy,
  toast,
  onDismissToast,
  onNotifyToast,
  operatorName,
  tenantViewpoint,
  onTenantViewpointChange,
  locked,
  onLockScreen,
  onUnlockScreen,
  onLogout,
  extraUserMenuItems,
  children,
}: AppLayoutProps<V>) {
  const contract = (routerContract ??
    (baseShellRouterContract as unknown as ShellRouterContract<V>));
  const homeView = contract.homeView;

  const buildTab = useCallback(
    (targetView: V): OpenedPageTab<V> => ({
      view: targetView,
      path: contract.viewPaths[targetView] || `/${targetView}`,
      title: contract.viewTitles[targetView] || targetView,
      closable: targetView !== homeView,
      pinned: targetView === homeView,
    }),
    [contract.viewPaths, contract.viewTitles, homeView],
  );

  const unreadCount = notifications.filter((n) => n.unread).length;
  const activeTopSwitch = contract.topViewSwitches?.find((sw) =>
    sw.views.includes(view),
  );

  const { userInfo, setPersona } = useAuthStore();
  const { hasPerm, roleLabel } = usePermission();
  const publicSettings = usePublicSettings();
  const [locale, setLocale] = useShellLocale();
  const { colorMode, setColorMode } = usePantheonColorMode();
  const { theme, setTheme, options: themeOptions } = usePantheonTheme();

  const [layoutMode, setLayoutMode] = useState<ShellLayoutMode>(() =>
    readShellLayoutMode(),
  );
  const [densityMode, setDensityMode] = useState<ShellDensityMode>(() =>
    getStoredDensityMode(),
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('pantheon_ops_sidebar_collapsed') === '1';
  });
  const [fluidWidth, setFluidWidth] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.localStorage.getItem('pantheon_ops_canvas_width') !== 'boxed';
  });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [openedTabs, setOpenedTabs] = useState<Array<OpenedPageTab<V>>>(() => [
    buildTab(homeView),
    ...(view !== homeView ? [buildTab(view)] : []),
  ]);
  const [refreshSeed, setRefreshSeed] = useState(0);

  const [noticeOpen, setNoticeOpen] = useState(false);
  const [personaOpen, setPersonaOpen] = useState(false);
  const [prefOpen, setPrefOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);

  const noticeRef = useRef<HTMLDivElement>(null);
  const personaRef = useRef<HTMLDivElement>(null);
  const prefRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenedTabs((prev) => {
      if (prev.some((t) => t.view === view)) {
        return prev;
      }
      return [...prev, buildTab(view)];
    });
  }, [buildTab, view]);

  useEffect(() => {
    applyDensityMode(densityMode);
  }, [densityMode]);

  useEffect(() => {
    persistShellLayoutMode(layoutMode);
  }, [layoutMode]);

  useEffect(() => {
    window.localStorage.setItem(
      'pantheon_ops_sidebar_collapsed',
      sidebarCollapsed ? '1' : '0',
    );
  }, [sidebarCollapsed]);

  useEffect(() => {
    document.documentElement.dataset.pantheonCanvas = fluidWidth ? 'fluid' : 'boxed';
    window.localStorage.setItem(
      'pantheon_ops_canvas_width',
      fluidWidth ? 'fluid' : 'boxed',
    );
  }, [fluidWidth]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (noticeRef.current && !noticeRef.current.contains(target)) {
        setNoticeOpen(false);
      }
      if (personaRef.current && !personaRef.current.contains(target)) {
        setPersonaOpen(false);
      }
      if (prefRef.current && !prefRef.current.contains(target)) {
        setPrefOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const closeAllPopovers = () => {
    setNoticeOpen(false);
    setPersonaOpen(false);
    setPrefOpen(false);
    setUserMenuOpen(false);
  };

  const navBase = (baseKey: BaseView) => onView(baseKey as unknown as V);

  const handleCloseTab = useCallback(
    (targetView: V) => {
      setOpenedTabs((prev) => {
        const idx = prev.findIndex((t) => t.view === targetView);
        if (idx === -1) return prev;
        const target = prev[idx];
        if (!target.closable || target.pinned) return prev;
        const next = prev.filter((t) => t.view !== targetView);
        if (view === targetView) {
          const fallback = next[Math.min(idx, next.length - 1)] || buildTab(homeView);
          onView(fallback.view);
        }
        return next;
      });
    },
    [buildTab, homeView, onView, view],
  );

  const handleReorderTabs = useCallback(
    (dragView: V, targetView: V) => {
      setOpenedTabs((prev) => {
        const dragIdx = prev.findIndex((t) => t.view === dragView);
        const targetIdx = prev.findIndex((t) => t.view === targetView);
        if (dragIdx <= 0 || targetIdx <= 0 || dragIdx === targetIdx) return prev;
        const copy = [...prev];
        const [moved] = copy.splice(dragIdx, 1);
        copy.splice(targetIdx, 0, moved);
        return copy;
      });
    },
    [],
  );

  const handleTabContextAction = useCallback(
    (action: TabActionKey, targetView: V) => {
      if (action === 'refresh') {
        if (targetView !== view) {
          onView(targetView);
        }
        setRefreshSeed((s) => s + 1);
        onNotifyToast('已刷新', contract.viewTitles[targetView] || targetView);
        return;
      }
      if (action === 'togglePin') {
        setOpenedTabs((prev) =>
          prev.map((t) =>
            t.view === targetView && t.view !== homeView
              ? { ...t, pinned: !t.pinned }
              : t,
          ),
        );
        return;
      }
      if (action === 'close') {
        handleCloseTab(targetView);
        return;
      }
      if (action === 'closeOthers') {
        setOpenedTabs((prev) =>
          prev.filter((t) => !t.closable || t.pinned || t.view === targetView),
        );
        onView(targetView);
        return;
      }
      if (action === 'closeRight') {
        setOpenedTabs((prev) => {
          const idx = prev.findIndex((t) => t.view === targetView);
          if (idx === -1) return prev;
          const next = prev.filter((t, i) => i <= idx || !t.closable || t.pinned);
          if (!next.some((t) => t.view === view)) {
            onView(targetView);
          }
          return next;
        });
        return;
      }
      if (action === 'closeAll') {
        setOpenedTabs((prev) => {
          const next = prev.filter((t) => !t.closable || t.pinned);
          const fallback = next[next.length - 1] || buildTab(homeView);
          onView(fallback.view);
          return next;
        });
      }
    },
    [buildTab, contract.viewTitles, handleCloseTab, homeView, onNotifyToast, onView, view],
  );

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      onNotifyToast('全屏受限', '当前环境限制脚本全屏');
    }
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockPassword.trim()) {
      setUnlockError('请输入密码解锁');
      return;
    }
    setUnlockPassword('');
    setUnlockError(null);
    onUnlockScreen();
    onNotifyToast('屏幕已解锁', '会话已恢复');
  };

  const effectiveOperator = userInfo.nickname || operatorName || 'Administrator';
  const avatarInitial = effectiveOperator.slice(0, 1).toUpperCase();
  const brandInitial = (publicSettings.siteName || 'P').slice(0, 1).toUpperCase();
  const isHorizontal = layoutMode === 'horizontal';
  const requiredPerm = contract.viewPermissions[view];
  const isForbidden = !hasPerm(requiredPerm);

  const securitySummaryStats: Array<{
    label: string;
    value: string;
    tone: 'danger' | 'warn' | 'info' | 'ok';
    target: BaseView;
  }> = [
    { label: '失败登录', value: '3', tone: 'warn', target: 'loginLogs' },
    { label: '活跃会话', value: '5', tone: 'info', target: 'sessionList' },
    { label: '待处理风险', value: '2', tone: 'danger', target: 'securityEvents' },
    { label: '今日审计', value: '146', tone: 'ok', target: 'sysOperationLogs' },
  ];

  const personaShortLabels: Record<OperatorPersonaKey, string> = {
    admin: '超级管理员',
    ops_engineer: '业务角色',
    readonly_auditor: '只读审计 (403)',
  };

  return (
    <div className={`app-shell ${isHorizontal ? 'is-horizontal' : ''}`}>
      {!isHorizontal && (
        <LayoutSideMenu
          view={view}
          onView={onView}
          contract={contract}
          mobileOpen={mobileOpen}
          onCloseMobile={onCloseMobile}
          collapsed={sidebarCollapsed}
          operatorName={effectiveOperator}
          onOpenProfile={() => navBase('profile')}
        />
      )}

      <div
        className={`workspace ${
          isHorizontal
            ? 'layout-horizontal'
            : sidebarCollapsed
              ? 'sidebar-collapsed'
              : ''
        }`}
      >
        <header className="topbar">
          <div className="topbar-left">
            {isHorizontal ? (
              <button
                type="button"
                className="inline-flex items-center gap-2 border-0 bg-transparent p-0 text-left mr-2"
                onClick={() => onView(homeView)}
              >
                <span className="brand-mark" aria-hidden="true">
                  {brandInitial}
                </span>
                <strong className="hidden sm:block text-[14px] text-[var(--text-primary)]">
                  {publicSettings.siteName}
                </strong>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="mobile-menu-btn"
                  onClick={onOpenMobile}
                  aria-label="打开菜单"
                >
                  <Menu size={17} />
                </button>
                <button
                  type="button"
                  className="sidebar-collapse-btn"
                  onClick={() => setSidebarCollapsed((c) => !c)}
                  aria-label={sidebarCollapsed ? '展开主导航栏' : '收起主导航栏'}
                  title={sidebarCollapsed ? '展开导航' : '收起导航'}
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen size={15} />
                  ) : (
                    <PanelLeftClose size={15} />
                  )}
                </button>
              </>
            )}
            <LayoutBreadcrumb view={view} onView={onView} contract={contract} />
          </div>

          {activeTopSwitch && (
            <div className="view-switch" role="tablist" aria-label="视图切换">
              {activeTopSwitch.views.map((swView, idx) => (
                <button
                  key={swView}
                  type="button"
                  role="tab"
                  aria-selected={view === swView}
                  className={view === swView ? 'selected' : ''}
                  onClick={() => onView(swView)}
                >
                  {activeTopSwitch.labels[idx]}
                </button>
              ))}
            </div>
          )}

          {/* 右侧功能栏 (遵循蓝鲸 52px 顶栏克制规范) */}
          <div className="top-actions">
            <button
              type="button"
              className="btn global-search"
              onClick={() => {
                closeAllPopovers();
                onOverlay('search');
              }}
            >
              <Search size={14} />
              <span className="global-search-label">搜索菜单、资产…</span>
              <kbd className="kbd-chip">⌘K</kbd>
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                closeAllPopovers();
                onOverlay('quick');
              }}
            >
              <Plus size={14} />
              <span className="hidden xl:inline">快捷操作</span>
            </button>

            <div className="relative" ref={personaRef}>
              <button
                type="button"
                className={`btn px-2.5 gap-1.5 ${
                  userInfo.persona === 'readonly_auditor'
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : ''
                }`}
                onClick={() => {
                  const next = !personaOpen;
                  closeAllPopovers();
                  setPersonaOpen(next);
                }}
                aria-expanded={personaOpen}
                title="切换角色视角"
              >
                <UserCog size={14} />
                <span className="hidden 2xl:inline text-[12px]">
                  {personaShortLabels[userInfo.persona]}
                </span>
                <ChevronDown size={12} className="opacity-70" />
              </button>

              {personaOpen && (
                <div
                  className="shell-popover-menu right-0 mt-1.5 w-48 p-1 z-40"
                  role="menu"
                  aria-label="角色视角"
                >
                  <div className="px-2.5 py-1.5 text-[11.5px] font-semibold text-[var(--text-muted)]">
                    角色视角
                  </div>
                  {(Object.keys(PERSONA_PROFILES) as OperatorPersonaKey[]).map((key) => {
                    const active = userInfo.persona === key;
                    return (
                      <button
                        type="button"
                        key={key}
                        className={`shell-menu-item justify-between text-[12.5px] ${
                          active ? 'active' : ''
                        }`}
                        onClick={() => {
                          setPersona(key);
                          setPersonaOpen(false);
                          onNotifyToast('已切换角色', personaShortLabels[key]);
                        }}
                      >
                        <span className="truncate">{personaShortLabels[key]}</span>
                        {active && <Check size={13} className="text-[var(--primary)]" />}
                      </button>
                    );
                  })}
                  <div className="my-1 border-t border-[var(--border-subtle)]" />
                  <button
                    type="button"
                    className="shell-menu-item text-[12.5px]"
                    onClick={() => {
                      setPersonaOpen(false);
                      onLogout();
                    }}
                  >
                    <LogOut size={13} className="text-[var(--text-muted)]" />
                    <span>预览登录页</span>
                  </button>
                </div>
              )}
            </div>

            {publicSettings.tenantMode === 'multi' && (
              <TenantViewpointSwitcher
                value={tenantViewpoint}
                onChange={(nextId) => {
                  onTenantViewpointChange(nextId);
                  onNotifyToast(
                    nextId === 'platform' ? '已切回平台视角' : '已切换租户视角',
                    nextId === 'platform' ? '全局视图' : nextId,
                  );
                }}
              />
            )}

            <div className="relative" ref={noticeRef}>
              <button
                type="button"
                className="topbar-icon-btn notify-button"
                onClick={() => {
                  const next = !noticeOpen;
                  closeAllPopovers();
                  setNoticeOpen(next);
                }}
                aria-expanded={noticeOpen}
                aria-label={`消息中心，${unreadCount} 条未读`}
                title="消息中心"
              >
                <Bell size={15} />
                {unreadCount > 0 && <span className="notify-badge">{unreadCount}</span>}
              </button>

              {noticeOpen && (
                <div
                  className="shell-popover-menu right-0 mt-1.5 w-[340px] p-2.5 z-40"
                  role="dialog"
                  aria-label="消息中心"
                >
                  <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b border-[var(--border-subtle)]">
                    <strong className="text-[13px] text-[var(--text-primary)]">
                      消息中心
                    </strong>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="border-0 bg-transparent p-0 text-[12px] text-[var(--primary)] hover:underline"
                        onClick={onMarkAllRead}
                      >
                        标为已读
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 mb-2">
                    {securitySummaryStats.map((st) => (
                      <button
                        type="button"
                        key={st.label}
                        className="py-1.5 px-2 rounded border border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--primary)] text-center transition-colors"
                        onClick={() => {
                          setNoticeOpen(false);
                          navBase(st.target);
                        }}
                      >
                        <strong
                          className={`block text-[14px] font-bold tabular leading-tight ${
                            st.tone === 'danger'
                              ? 'text-red-600'
                              : st.tone === 'warn'
                                ? 'text-amber-600'
                                : st.tone === 'ok'
                                  ? 'text-emerald-600'
                                  : 'text-[var(--primary)]'
                          }`}
                        >
                          {st.value}
                        </strong>
                        <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">
                          {st.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col divide-y divide-[var(--border-subtle)] max-h-56 overflow-y-auto">
                    {notifications.slice(0, 4).map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className="w-full text-left py-2 px-1.5 hover:bg-[var(--surface-hover)] rounded transition-colors flex items-center justify-between gap-2"
                        onClick={() => {
                          onMarkRead(item.id);
                          setNoticeOpen(false);
                          if (item.targetView) {
                            onView(item.targetView);
                          }
                        }}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <AlertTriangle
                            size={13}
                            className={`shrink-0 ${
                              item.tone === 'danger'
                                ? 'text-red-600'
                                : item.tone === 'warn'
                                  ? 'text-amber-600'
                                  : 'text-[var(--primary)]'
                            }`}
                          />
                          <span
                            className={`text-[12.5px] truncate ${
                              item.unread
                                ? 'font-semibold text-[var(--text-primary)]'
                                : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>
                        <small className="text-[11px] text-[var(--text-muted)] shrink-0">
                          {item.time}
                        </small>
                      </button>
                    ))}
                  </div>

                  <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between px-1 text-[12px]">
                    <button
                      type="button"
                      className="border-0 bg-transparent p-0 text-[var(--text-secondary)] hover:text-[var(--primary)]"
                      onClick={() => {
                        setNoticeOpen(false);
                        navBase('securityEvents');
                      }}
                    >
                      安全事件
                    </button>
                    <button
                      type="button"
                      className="border-0 bg-transparent p-0 text-[var(--primary)] font-medium hover:underline"
                      onClick={() => {
                        setNoticeOpen(false);
                        onOverlay('notifications');
                      }}
                    >
                      查看全部消息
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="topbar-icon-btn hidden md:inline-grid"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? '退出全屏' : '全屏'}
              title={isFullscreen ? '退出全屏' : '全屏'}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>

            <div className="relative" ref={prefRef}>
              <button
                type="button"
                className="topbar-icon-btn"
                onClick={() => {
                  const next = !prefOpen;
                  closeAllPopovers();
                  setPrefOpen(next);
                }}
                aria-expanded={prefOpen}
                aria-label="界面偏好"
                title="界面偏好"
              >
                <Settings size={15} />
              </button>

              {prefOpen && (
                <div
                  className="shell-popover-menu right-0 mt-1.5 w-[264px] p-3 z-40 flex flex-col gap-2.5"
                  role="dialog"
                  aria-label="界面偏好"
                >
                  <strong className="text-[13px] text-[var(--text-primary)] pb-1.5 border-b border-[var(--border-subtle)]">
                    界面偏好
                  </strong>

                  <div>
                    <span className="pref-row-label">导航模式</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { key: 'vertical', label: '侧边导航', icon: <LayoutPanelLeft size={13} /> },
                          { key: 'horizontal', label: '顶部导航', icon: <LayoutPanelTop size={13} /> },
                        ] as const
                      ).map((item) => (
                        <button
                          type="button"
                          key={item.key}
                          className={`pref-compact-btn ${
                            layoutMode === item.key ? 'active' : ''
                          }`}
                          onClick={() => setLayoutMode(item.key)}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="pref-row-label">外观主题</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { key: 'light', label: '浅色', icon: <Sun size={12} /> },
                          { key: 'dark', label: '深色', icon: <Moon size={12} /> },
                          { key: 'system', label: '系统', icon: <Laptop size={12} /> },
                        ] as Array<{
                          key: PantheonColorMode;
                          label: string;
                          icon: React.ReactNode;
                        }>
                      ).map((item) => (
                        <button
                          type="button"
                          key={item.key}
                          className={`pref-compact-btn ${
                            colorMode === item.key ? 'active' : ''
                          }`}
                          onClick={() => setColorMode(item.key)}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <span className="pref-row-label">表格密度</span>
                      <div className="grid grid-cols-2 gap-1">
                        {(
                          [
                            { key: 'comfortable', label: '标准' },
                            { key: 'compact', label: '紧凑' },
                          ] as const
                        ).map((item) => (
                          <button
                            type="button"
                            key={item.key}
                            className={`pref-compact-btn ${
                              densityMode === item.key ? 'active' : ''
                            }`}
                            onClick={() => setDensityMode(item.key)}
                          >
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="pref-row-label">画布宽度</span>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          type="button"
                          className={`pref-compact-btn ${fluidWidth ? 'active' : ''}`}
                          onClick={() => setFluidWidth(true)}
                        >
                          <span>全宽</span>
                        </button>
                        <button
                          type="button"
                          className={`pref-compact-btn ${!fluidWidth ? 'active' : ''}`}
                          onClick={() => setFluidWidth(false)}
                        >
                          <span>限宽</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <span className="text-[12px] text-[var(--text-secondary)]">多页签栏</span>
                    <input
                      type="checkbox"
                      checked={publicSettings.enableTabBar}
                      onChange={(e) =>
                        updatePublicSettings({ enableTabBar: e.target.checked })
                      }
                      className="w-4 h-4 accent-[var(--primary)]"
                      aria-label="多页签栏开关"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] text-[var(--text-secondary)] shrink-0">
                      语言
                    </span>
                    <select
                      className="filter-select flex-1 h-7 text-[12px]"
                      value={locale}
                      onChange={(e) => {
                        const next = e.target.value as SupportedLocale;
                        setLocale(next);
                        onNotifyToast('语言已切换', LOCALE_LABELS[next]);
                      }}
                      aria-label="界面语言"
                    >
                      {SUPPORTED_LOCALES.map((langKey) => (
                        <option key={langKey} value={langKey}>
                          {LOCALE_LABELS[langKey]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]">
                    <span className="text-[12px] text-[var(--text-secondary)]">主题色</span>
                    <div className="flex items-center gap-2">
                      {themeOptions.map((item) => {
                        const active = theme === item.key;
                        return (
                          <button
                            type="button"
                            key={item.key}
                            title={item.label}
                            aria-label={item.label}
                            onClick={() => setTheme(item.key as PantheonThemeKey)}
                            className={`w-5 h-5 rounded-full grid place-items-center border transition-transform ${
                              active
                                ? 'scale-110 ring-2 ring-offset-1 ring-[var(--primary)] border-white'
                                : 'border-black/15'
                            }`}
                            style={{ backgroundColor: item.accent }}
                          >
                            {active && <Check size={11} className="text-white" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                className="user-trigger-btn"
                onClick={() => {
                  const next = !userMenuOpen;
                  closeAllPopovers();
                  setUserMenuOpen(next);
                }}
                aria-expanded={userMenuOpen}
                aria-label="当前操作员菜单"
              >
                <span className="user-trigger-avatar" aria-hidden="true">
                  {avatarInitial}
                </span>
                <span className="hidden lg:inline font-medium max-w-[108px] truncate">
                  {effectiveOperator}
                </span>
                <ChevronDown size={12} className="text-[var(--text-muted)]" />
              </button>

              {userMenuOpen && (
                <div
                  className="shell-popover-menu right-0 mt-1.5 w-48 p-1 z-40"
                  role="menu"
                >
                  <div className="px-2.5 py-1.5 border-b border-[var(--border-subtle)] mb-1 flex items-center justify-between gap-1">
                    <strong className="text-[12.5px] text-[var(--text-primary)] truncate">
                      {effectiveOperator}
                    </strong>
                    <small className="mono text-[11px] text-[var(--text-muted)] shrink-0">
                      @{userInfo.username}
                    </small>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    className="shell-menu-item text-[12.5px]"
                    onClick={() => {
                      setUserMenuOpen(false);
                      navBase('profile');
                    }}
                  >
                    <User size={13} className="text-[var(--text-muted)]" />
                    <span>个人中心</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="shell-menu-item text-[12.5px]"
                    onClick={() => {
                      setUserMenuOpen(false);
                      navBase('securityCenter');
                    }}
                  >
                    <ShieldCheck size={13} className="text-[var(--text-muted)]" />
                    <span>安全中心</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="shell-menu-item text-[12.5px]"
                    onClick={() => {
                      setUserMenuOpen(false);
                      navBase('sessionList');
                    }}
                  >
                    <MonitorSmartphone size={13} className="text-[var(--text-muted)]" />
                    <span>在线会话</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="shell-menu-item text-[12.5px]"
                    onClick={() => {
                      setUserMenuOpen(false);
                      navBase('sysOperationLogs');
                    }}
                  >
                    <FileCheck2 size={13} className="text-[var(--text-muted)]" />
                    <span>操作审计</span>
                  </button>
                  {extraUserMenuItems?.map((item) => (
                    <button
                      type="button"
                      key={item.label}
                      role="menuitem"
                      className="shell-menu-item text-[12.5px]"
                      onClick={() => {
                        setUserMenuOpen(false);
                        item.onClick();
                      }}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    role="menuitem"
                    className="shell-menu-item text-[12.5px]"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onLockScreen();
                    }}
                  >
                    <Lock size={13} className="text-[var(--text-muted)]" />
                    <span>锁定屏幕</span>
                  </button>
                  <div className="my-1 border-t border-[var(--border-subtle)]" />
                  <button
                    type="button"
                    role="menuitem"
                    className="shell-menu-item danger text-[12.5px]"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onLogout();
                    }}
                  >
                    <LogOut size={13} />
                    <span>退出登录</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {isHorizontal && (
          <LayoutSideMenu
            view={view}
            onView={onView}
            contract={contract}
            mobileOpen={mobileOpen}
            onCloseMobile={onCloseMobile}
            isHorizontalLayout
            operatorName={effectiveOperator}
            onOpenProfile={() => navBase('profile')}
          />
        )}

        <LayoutOpenedTabs
          enabled={publicSettings.enableTabBar}
          tabs={openedTabs}
          activeView={view}
          contract={contract}
          onSelect={onView}
          onClose={handleCloseTab}
          onReorder={handleReorderTabs}
          onContextAction={handleTabContextAction}
        />

        <TenantViewpointBanner
          value={tenantViewpoint}
          onExit={() => {
            onTenantViewpointChange('platform');
            onNotifyToast('已返回平台视角', '已恢复全平台可见性');
          }}
        />

        <div key={`${view}-${refreshSeed}`} className="flex-1 flex flex-col min-w-0">
          {isForbidden ? (
            <PageForbidden
              requiredPermission={requiredPerm}
              currentRoleLabel={roleLabel}
              onSwitchPersona={setPersona}
              onBackHome={() => onView(homeView)}
            />
          ) : (
            children
          )}
        </div>

        <footer className="shell-footer">
          <span>{publicSettings.footerText}</span>
          <span className="mono text-[11px]">{contract.viewPaths[view]}</span>
        </footer>
      </div>

      <CommandAndOverlayHost
        overlay={overlay}
        contract={contract}
        onClose={() => onOverlay(null)}
        onOpen={onOverlay}
        onConfirm={onConfirmDeploy}
        onNavigate={onView}
        onNotifyToast={onNotifyToast}
        onLockScreen={onLockScreen}
        onLogout={() => onLogout()}
        notifications={notifications}
        onMarkAllRead={onMarkAllRead}
        onMarkRead={onMarkRead}
      />

      {locked && (
        <div className="overlay-scrim" style={{ placeItems: 'center' }}>
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="屏幕已锁定"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] grid place-items-center shrink-0">
                <Lock size={16} />
              </div>
              <div>
                <h2>屏幕已锁定</h2>
                <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                  操作员：{effectiveOperator}
                </p>
              </div>
            </div>

            <form onSubmit={handleUnlockSubmit} className="flex flex-col gap-3">
              <div className="search-input-wrap max-w-none w-full h-9">
                <Lock size={14} />
                <input
                  autoFocus
                  type="password"
                  value={unlockPassword}
                  onChange={(e) => {
                    setUnlockPassword(e.target.value);
                    setUnlockError(null);
                  }}
                  placeholder="输入密码解锁"
                />
              </div>

              {unlockError && (
                <p className="text-[12px] text-[#d92d20] m-0">{unlockError}</p>
              )}

              <div className="flex items-center justify-between gap-2 mt-1">
                <button
                  type="button"
                  className="btn"
                  onClick={() => onLogout('会话已登出')}
                >
                  切换账号
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setUnlockPassword('');
                      setUnlockError(null);
                      onUnlockScreen();
                    }}
                  >
                    快捷解锁
                  </button>
                  <button type="submit" className="btn btn-primary">
                    解锁
                  </button>
                </div>
              </div>
            </form>
          </section>
        </div>
      )}

      {toast && (
        <div className="global-toast" role="status" aria-live="polite">
          <span className="w-6 h-6 rounded-full bg-[#ecfdf3] text-[#067647] grid place-items-center shrink-0">
            <Check size={13} />
          </span>
          <div className="flex-1 min-w-0">
            <strong>{toast.title}</strong>
            {toast.desc && <small>{toast.desc}</small>}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm p-1"
            onClick={onDismissToast}
            aria-label="关闭提示"
          >
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  );
}

export default AppLayout;
