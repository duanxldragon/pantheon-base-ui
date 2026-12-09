import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Code2,
  Key,
  Search,
  ShieldCheck,
  Sliders,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import AppDrawer from '../../components/patterns/modals/AppDrawer';
import type {
  BaseView,
  NotificationItem,
  Overlay,
  QuickActionEntry,
  ShellRouterContract,
} from '../router/types';

interface CommandEntry {
  id: string;
  group: '最近访问' | '快捷命令' | '页面跳转';
  title: string;
  subtitle: string;
  action: () => void;
}

export function CommandAndOverlayHost<V extends string = BaseView>({
  overlay,
  contract,
  onClose,
  onOpen,
  onConfirm,
  onNavigate,
  onNotifyToast,
  onLockScreen,
  onLogout,
  notifications,
  onMarkAllRead,
  onMarkRead,
}: {
  overlay: Overlay;
  contract: ShellRouterContract<V>;
  onClose: () => void;
  onOpen: (v: Overlay) => void;
  onConfirm?: () => void;
  onNavigate: (v: V) => void;
  onNotifyToast: (title: string, desc: string) => void;
  onLockScreen: () => void;
  onLogout: () => void;
  notifications: Array<NotificationItem<V>>;
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
}) {
  const [notifTab, setNotifTab] = useState<'全部' | '待处理' | '变更' | '安全' | '系统'>('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);
  const [acknowledged, setAcknowledged] = useState(false);

  const navByBaseKey = (key: BaseView) => {
    onNavigate(key as unknown as V);
    onClose();
  };

  const commandEntries: CommandEntry[] = useMemo(() => {
    const recentItems: CommandEntry[] = (contract.recentSearchEntries || []).map((r) => ({
      id: r.id,
      group: '最近访问',
      title: r.title,
      subtitle: r.subtitle,
      action: () => {
        onNavigate(r.targetView);
        onClose();
      },
    }));

    const quickCmds: CommandEntry[] = [
      {
        id: 'cmd-security',
        group: '快捷命令',
        title: '打开账户安全中心 (MFA)',
        subtitle: '/auth/security',
        action: () => navByBaseKey('securityCenter'),
      },
      {
        id: 'cmd-profile',
        group: '快捷命令',
        title: '打开个人中心',
        subtitle: '/system/profile',
        action: () => navByBaseKey('profile'),
      },
      {
        id: 'cmd-lock',
        group: '快捷命令',
        title: '锁定控制台屏幕',
        subtitle: '临时保护当前会话',
        action: () => {
          onClose();
          onLockScreen();
        },
      },
      {
        id: 'cmd-logout',
        group: '快捷命令',
        title: '退出登录',
        subtitle: '返回统一认证登录页',
        action: () => {
          onClose();
          onLogout();
        },
      },
    ];

    const pageEntries: CommandEntry[] = (Object.keys(contract.viewTitles) as V[]).map((v) => ({
      id: `page-${v}`,
      group: '页面跳转',
      title: contract.viewTitles[v],
      subtitle: `${contract.sectionTitles[contract.sectionMap[v]] || ''} · ${contract.viewPaths[v] || ''}`,
      action: () => {
        onNavigate(v);
        onClose();
      },
    }));

    return [...recentItems, ...quickCmds, ...pageEntries];
  }, [contract, onClose, onLockScreen, onLogout, onNavigate]);

  const filteredCommands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return commandEntries.slice(0, 8);
    return commandEntries
      .filter(
        (c) =>
          c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q),
      )
      .slice(0, 10);
  }, [commandEntries, searchQuery]);

  if (!overlay) return null;

  if (overlay === 'notifications') {
    const unreadCount = notifications.filter((n) => n.unread).length;
    const list = notifications.filter((n) =>
      notifTab === '全部' ? true : n.category === notifTab,
    );

    return (
      <AppDrawer
        visible
        title="消息中心"
        subtitle={`${unreadCount} 条未读`}
        onClose={onClose}
        footer={
          <button
            type="button"
            className="btn btn-sm"
            onClick={onMarkAllRead}
            disabled={unreadCount === 0}
          >
            全部标为已读
          </button>
        }
      >
        <div className="tab-bar px-4 mb-0 mt-0">
          {(['全部', '安全', '待处理', '变更', '系统'] as const).map((tab) => (
            <button
              type="button"
              key={tab}
              className={notifTab === tab ? 'active' : ''}
              onClick={() => setNotifTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
          {list.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              当前分类暂无记录
            </div>
          ) : (
            list.map((item) => (
              <div
                key={item.id}
                className={`p-3 rounded border flex items-start gap-3 ${
                  item.unread
                    ? 'bg-[var(--primary-soft)]/45 border-[var(--primary)]/30'
                    : 'bg-[var(--surface)] border-[var(--border-subtle)]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    item.tone === 'danger'
                      ? 'bg-[#d92d20]'
                      : item.tone === 'warn'
                        ? 'bg-[#d97706]'
                        : 'bg-[var(--primary)]'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <strong className="block text-[13px] text-[var(--text-primary)]">
                    {item.title}
                  </strong>
                  <p className="text-[12px] text-[var(--text-secondary)] my-0.5">{item.desc}</p>
                  <small className="text-[11px] text-[var(--text-muted)]">{item.time}</small>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    onMarkRead(item.id);
                    if (item.targetView) {
                      onNavigate(item.targetView);
                      onClose();
                    }
                  }}
                >
                  查看
                </button>
              </div>
            ))
          )}
        </div>
      </AppDrawer>
    );
  }

  if (overlay === 'search') {
    const groups = Array.from(new Set(filteredCommands.map((c) => c.group)));

    return (
      <div className="overlay-scrim" onMouseDown={onClose}>
        <section
          className="command-palette"
          role="dialog"
          aria-label="全局命令搜索"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="command-input">
            <Search size={16} />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setHighlighted(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setHighlighted((h) =>
                    Math.min(filteredCommands.length - 1, h + 1),
                  );
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setHighlighted((h) => Math.max(0, h - 1));
                } else if (e.key === 'Enter' && filteredCommands[highlighted]) {
                  e.preventDefault();
                  filteredCommands[highlighted].action();
                }
              }}
              placeholder="搜索菜单、路由路径或快捷操作…"
            />
            <kbd className="kbd-chip">ESC</kbd>
          </div>

          <div className="command-body">
            {filteredCommands.length === 0 ? (
              <div className="py-8 text-center text-[13px] text-[var(--text-muted)]">
                未找到匹配 “{searchQuery}” 的菜单
              </div>
            ) : (
              groups.map((grp) => (
                <div key={grp}>
                  <span className="command-group-label">{grp}</span>
                  {filteredCommands
                    .filter((c) => c.group === grp)
                    .map((item) => {
                      const flatIndex = filteredCommands.indexOf(item);
                      return (
                        <button
                          type="button"
                          key={item.id}
                          className={`command-item ${
                            flatIndex === highlighted ? 'highlighted' : ''
                          }`}
                          onMouseEnter={() => setHighlighted(flatIndex)}
                          onClick={item.action}
                        >
                          <span className="command-item-icon">
                            <ChevronRight size={15} />
                          </span>
                          <span className="flex-1 min-w-0">
                            <strong>{item.title}</strong>
                            <small>{item.subtitle}</small>
                          </span>
                          <kbd className="kbd-chip">↵</kbd>
                        </button>
                      );
                    })}
                </div>
              ))
            )}
          </div>

          <footer>
            <span>↑↓ 选择</span>
            <span>↵ 打开</span>
            <span>⌘K 唤起</span>
          </footer>
        </section>
      </div>
    );
  }

  if (overlay === 'quick') {
    const defaultBaseQuick: Array<QuickActionEntry<V>> = [
      {
        title: '新建系统用户',
        desc: '分配组织部门与初始 RBAC 角色',
        icon: <UserPlus size={16} />,
        targetView: 'sysUsers' as unknown as V,
      },
      {
        title: '角色授权矩阵',
        desc: '配置菜单树可见性与三段式权限码',
        icon: <Users size={16} />,
        targetView: 'sysRoles' as unknown as V,
      },
      {
        title: '权限与数据域治理',
        desc: '排查孤儿权限与行级 DataScope 规则',
        icon: <Key size={16} />,
        targetView: 'sysPermissions' as unknown as V,
      },
      {
        title: '账户安全与 MFA',
        desc: '管理 TOTP 双因素与在线会话',
        icon: <ShieldCheck size={16} />,
        targetView: 'securityCenter' as unknown as V,
      },
      {
        title: '系统参数设置',
        desc: '管理品牌、页签栏、会话超时与审计期',
        icon: <Sliders size={16} />,
        targetView: 'sysSettings' as unknown as V,
      },
      {
        title: '代码生成器向导',
        desc: '从数据库表生成 Go + React 双端模块',
        icon: <Code2 size={16} />,
        targetView: 'lowcodeGenerator' as unknown as V,
      },
    ];

    const quickItems =
      contract.quickActions && contract.quickActions.length > 0
        ? contract.quickActions
        : defaultBaseQuick;

    return (
      <div className="overlay-scrim" onMouseDown={onClose}>
        <section
          className="quick-modal"
          role="dialog"
          aria-label="快捷操作"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <header>
            <div>
              <h2>快捷操作</h2>
            </div>
            <button type="button" className="btn btn-sm" onClick={onClose} aria-label="关闭">
              <X size={15} />
            </button>
          </header>

          <div className="quick-grid">
            {quickItems.map((item) => (
              <button
                type="button"
                key={item.title}
                className="quick-grid-btn"
                onClick={() => {
                  if (item.openOverlay) {
                    onOpen(item.openOverlay);
                    return;
                  }
                  if (item.targetView) {
                    onNavigate(item.targetView);
                  }
                  onClose();
                  if (item.toastTitle) {
                    onNotifyToast(item.toastTitle, item.toastDesc || '');
                  }
                }}
              >
                <span className="command-item-icon">{item.icon}</span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.desc}</small>
                </span>
                <ChevronRight size={15} className="text-[var(--text-muted)]" />
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="overlay-scrim" onMouseDown={onClose}>
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-label="确认创建生产部署任务"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-[#fffaeb] border border-[#fedf89] text-[#b54708] grid place-items-center shrink-0">
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1">
            <h2>确认创建变更任务</h2>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="关闭">
            <X size={15} />
          </button>
        </header>

        <div className="confirm-summary">
          <div className="confirm-summary-row">
            <span>变更对象</span>
            <strong>payment-service v2.7.1</strong>
          </div>
          <div className="confirm-summary-row">
            <span>目标范围</span>
            <strong>订单中心 / prod · 3 台主机</strong>
          </div>
        </div>

        <label className="flex items-start gap-2 text-[12.5px] text-[var(--text-secondary)] my-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[var(--primary)]"
          />
          <span>我已核对目标范围与活跃告警影响</span>
        </label>

        <footer className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!acknowledged}
            onClick={() => {
              setAcknowledged(false);
              onConfirm?.();
            }}
          >
            确认进入预览
          </button>
        </footer>
      </section>
    </div>
  );
}
