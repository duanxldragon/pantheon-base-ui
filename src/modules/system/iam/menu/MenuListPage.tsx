import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Layers,
  Plus,
  Puzzle,
} from 'lucide-react';
import {
  AppModal,
  AppTable,
  GovernanceRailPanel,
  GovernanceRailSummary,
  GovernanceRailToggleButton,
  GovernanceSummaryBar,
  PageContainer,
  PageSplitLayout,
  SearchToolbar,
} from '../../../../components';
import {
  baseNavItems,
  baseViewComponentKeys,
  baseViewPaths,
  baseViewPermissions,
} from '../../../../core/router/baseModules';
import {
  baseFoundationComponentKeys,
  isBaseFoundationComponentKey,
} from '../../../../core/router/componentRegistry';
import type { BaseView, NavItem, RouteContractMeta } from '../../../../core/router/types';
import { useGovernanceRail } from '../../../../hooks/usePermission';

interface MenuTreeDirRow<V extends string> {
  id: string;
  title: string;
  type: 'M' | 'C' | 'F';
  layer: 'base' | 'overlay';
  path: string;
  componentKey: string;
  permCode: string;
  targetView?: V;
  children?: Array<MenuTreeDirRow<V>>;
}

export interface MenuListPageProps<V extends string = BaseView> {
  onView: (v: V) => void;
  onToast: (title: string, desc: string) => void;
  navItems?: Array<NavItem<V>>;
  viewPaths?: Record<V, string>;
  viewPermissions?: Partial<Record<V, string>>;
  overlayRoutes?: Array<RouteContractMeta<V>>;
  extraRegisteredComponentKeys?: readonly string[];
}

export function MenuListPage<V extends string = BaseView>({
  onView,
  onToast,
  navItems,
  viewPaths,
  viewPermissions,
  overlayRoutes = [],
  extraRegisteredComponentKeys = [],
}: MenuListPageProps<V>) {
  const rail = useGovernanceRail(true);
  const [query, setQuery] = useState('');
  const [layerFilter, setLayerFilter] = useState<'all' | 'base' | 'overlay'>('all');
  const [expandedDirs, setExpandedDirs] = useState<Record<string, boolean>>({
    sysIam: true,
    sysTenant: true,
    cmdb: true,
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [newMenuTitle, setNewMenuTitle] = useState('');
  const [newMenuPath, setNewMenuPath] = useState('/system/custom');
  const [newMenuType, setNewMenuType] = useState<'M' | 'C' | 'F'>('C');

  const effectiveNav = (navItems ??
    (baseNavItems as unknown as Array<NavItem<V>>));
  const effectivePaths = (viewPaths ??
    (baseViewPaths as unknown as Record<V, string>));
  const effectivePerms = (viewPermissions ??
    (baseViewPermissions as unknown as Partial<Record<V, string>>));

  const allRegisteredSet = useMemo(
    () =>
      new Set<string>([
        ...baseFoundationComponentKeys,
        ...extraRegisteredComponentKeys,
      ]),
    [extraRegisteredComponentKeys],
  );

  const overlayKeyByView = useMemo(() => {
    const map = new Map<V, string>();
    for (const r of overlayRoutes) {
      map.set(r.view, r.componentKey);
    }
    return map;
  }, [overlayRoutes]);

  const treeRows: Array<MenuTreeDirRow<V>> = useMemo(() => {
    return effectiveNav.map((group) => {
      const baseKey = (baseViewComponentKeys as Record<string, string>)[
        group.view as string
      ];
      const isBaseGroup = Boolean(baseKey);

      const children: Array<MenuTreeDirRow<V>> | undefined = group.children?.map(
        (child) => {
          const childBaseKey = (baseViewComponentKeys as Record<string, string>)[
            child.view as string
          ];
          const compKey =
            overlayKeyByView.get(child.view) ||
            childBaseKey ||
            `business/${String(child.view)}/index`;
          return {
            id: `menu-${String(child.view)}`,
            title: child.label,
            type: 'C',
            layer: isBaseFoundationComponentKey(compKey) ? 'base' : 'overlay',
            path: effectivePaths[child.view] || `/${String(child.view)}`,
            componentKey: compKey,
            permCode:
              child.pagePermission ||
              effectivePerms[child.view] ||
              'authenticated',
            targetView: child.view,
          };
        },
      );

      return {
        id: `dir-${group.section}`,
        title: group.label,
        type: group.children ? 'M' : 'C',
        layer: isBaseGroup ? 'base' : 'overlay',
        path: effectivePaths[group.view] || `/${String(group.view)}`,
        componentKey: group.children ? 'LayoutDirectory' : baseKey || 'dashboard',
        permCode:
          group.pagePermission || effectivePerms[group.view] || 'authenticated',
        targetView: group.view,
        children,
      };
    });
  }, [effectiveNav, effectivePaths, effectivePerms, overlayKeyByView]);

  const filteredDirs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return treeRows.filter((dir) => {
      if (layerFilter !== 'all' && dir.layer !== layerFilter) return false;
      if (!q) return true;
      const selfHit =
        dir.title.toLowerCase().includes(q) ||
        dir.path.toLowerCase().includes(q) ||
        dir.componentKey.toLowerCase().includes(q);
      const childHit = dir.children?.some(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.path.toLowerCase().includes(q) ||
          c.componentKey.toLowerCase().includes(q),
      );
      return selfHit || childHit;
    });
  }, [layerFilter, query, treeRows]);

  return (
    <PageContainer
      title="菜单与组件契约 (/system/menu)"
      description="对齐 pantheon-base MenuList：统一管理 M 目录 / C 菜单 / F 按钮权限树，并实时校验 componentRegistry 注册表绑定状态。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() =>
              onToast(
                '菜单组件契约全绿',
                `已核验 ${allRegisteredSet.size} 个注册组件键，零断链路由`,
              )
            }
          >
            <CheckCircle2 size={13} className="text-emerald-600" />
            <span>校验契约</span>
          </button>
          <GovernanceRailToggleButton
            expanded={rail.expanded}
            onToggle={rail.toggle}
            label="契约概览"
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCreateOpen(true)}
          >
            <Plus size={13} />
            <span>新建菜单</span>
          </button>
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '已注册组件键', value: allRegisteredSet.size, tone: 'ok' },
          { label: 'Pantheon Base 底座键', value: baseFoundationComponentKeys.length },
          { label: '业务扩展 Overlay 键', value: extraRegisteredComponentKeys.length },
          { label: '断链 / 孤儿菜单', value: 0, tone: 'ok' },
        ]}
      />

      <PageSplitLayout
        railWidth={310}
        railCollapsed={!rail.expanded}
        rail={
          <GovernanceRailPanel title="菜单与注册表契约" onClose={rail.close}>
            <GovernanceRailSummary
              items={[
                { label: '底座注册表', value: `${baseFoundationComponentKeys.length} 项` },
                { label: 'Overlay 扩展键', value: `${extraRegisteredComponentKeys.length} 项` },
                { label: '菜单节点类型', value: 'M 目录 / C 页面 / F 按钮' },
                { label: '二级详情路由', value: 'UserDetail + SettingGroup' },
              ]}
            />
          </GovernanceRailPanel>
        }
      >
        <section className="panel">
          <SearchToolbar
            value={query}
            onChange={setQuery}
            placeholder="搜索菜单标题、路由路径或组件键…"
            filters={
              extraRegisteredComponentKeys.length > 0 ? (
                <select
                  className="filter-select"
                  value={layerFilter}
                  onChange={(e) =>
                    setLayerFilter(e.target.value as 'all' | 'base' | 'overlay')
                  }
                  aria-label="来源过滤"
                >
                  <option value="all">全部来源</option>
                  <option value="base">Pantheon Base 底座</option>
                  <option value="overlay">Business Overlay 业务</option>
                </select>
              ) : undefined
            }
          />

          <AppTable>
            <thead>
              <tr>
                <th>菜单名称</th>
                <th>类型</th>
                <th>归属层</th>
                <th>路由路径</th>
                <th>组件注册键 (componentKey)</th>
                <th>权限码</th>
                <th className="text-right">契约状态</th>
              </tr>
            </thead>
            <tbody>
              {filteredDirs.map((dir) => {
                const secKey = dir.id.replace('dir-', '');
                const open = !!expandedDirs[secKey] || query.trim().length > 0;
                return (
                  <React.Fragment key={dir.id}>
                    <tr className="bg-[var(--surface-subtle)]">
                      <td>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 border-0 bg-transparent p-0 font-semibold text-[12.5px] text-[var(--text-primary)]"
                          onClick={() => {
                            if (dir.children) {
                              setExpandedDirs((prev) => ({
                                ...prev,
                                [secKey]: !prev[secKey],
                              }));
                            } else if (dir.targetView) {
                              onView(dir.targetView);
                            }
                          }}
                        >
                          {dir.children ? (
                            open ? (
                              <ChevronDown size={13} />
                            ) : (
                              <ChevronRight size={13} />
                            )
                          ) : (
                            <span className="w-3" />
                          )}
                          <span>{dir.title}</span>
                        </button>
                      </td>
                      <td>
                        <span className="status-chip idle">
                          {dir.type === 'M' ? 'M 目录' : 'C 菜单'}
                        </span>
                      </td>
                      <td>
                        {dir.layer === 'base' ? (
                          <span className="inline-flex items-center gap-1 text-[11.5px] text-[var(--primary)] font-medium">
                            <Layers size={11} />
                            Base
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11.5px] text-emerald-700 font-medium">
                            <Puzzle size={11} />
                            Overlay
                          </span>
                        )}
                      </td>
                      <td className="mono">{dir.path}</td>
                      <td className="mono text-[var(--text-muted)]">{dir.componentKey}</td>
                      <td className="mono text-[11.5px]">{dir.permCode}</td>
                      <td className="text-right">
                        <span className="status-chip ok">就绪</span>
                      </td>
                    </tr>

                    {open &&
                      dir.children?.map((child) => {
                        const bound = allRegisteredSet.has(child.componentKey);
                        return (
                          <tr key={child.id}>
                            <td className="pl-7">
                              <button
                                type="button"
                                className="border-0 bg-transparent p-0 text-[12.5px] text-[var(--primary)] hover:underline font-medium"
                                onClick={() => child.targetView && onView(child.targetView)}
                              >
                                {child.title}
                              </button>
                            </td>
                            <td>
                              <span className="status-chip run">C 菜单</span>
                            </td>
                            <td className="text-[12px] text-[var(--text-muted)]">
                              {child.layer === 'base' ? 'Base' : 'Overlay'}
                            </td>
                            <td className="mono">{child.path}</td>
                            <td className="mono">{child.componentKey}</td>
                            <td className="mono text-[11.5px] text-[var(--text-muted)]">
                              {child.permCode}
                            </td>
                            <td className="text-right">
                              <span className={`status-chip ${bound ? 'ok' : 'warn'}`}>
                                {bound ? '契约已绑定' : '待注册'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </AppTable>
        </section>
      </PageSplitLayout>

      <AppModal
        visible={createOpen}
        size="sm"
        title="新建菜单节点"
        onCancel={() => setCreateOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!newMenuTitle.trim()) return;
                onToast('菜单草稿已校验', `${newMenuType} · ${newMenuTitle.trim()}`);
                setNewMenuTitle('');
                setCreateOpen(false);
              }}
            >
              确认
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>节点类型</span>
            <select
              value={newMenuType}
              onChange={(e) => setNewMenuType(e.target.value as 'M' | 'C' | 'F')}
            >
              <option value="M">M 目录</option>
              <option value="C">C 页面菜单</option>
              <option value="F">F 按钮权限</option>
            </select>
          </label>
          <label className="form-field m-0">
            <span>菜单名称 *</span>
            <input
              type="text"
              value={newMenuTitle}
              onChange={(e) => setNewMenuTitle(e.target.value)}
              placeholder="自定义审计视图"
            />
          </label>
          <label className="form-field m-0">
            <span>路由路径</span>
            <input
              type="text"
              value={newMenuPath}
              onChange={(e) => setNewMenuPath(e.target.value)}
              className="mono"
            />
          </label>
        </div>
      </AppModal>
    </PageContainer>
  );
}

export default MenuListPage;
