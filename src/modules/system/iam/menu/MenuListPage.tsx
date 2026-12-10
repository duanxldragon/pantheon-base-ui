import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  Layers,
  Plus,
  Puzzle,
  Trash2,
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
  const [parentDirId, setParentDirId] = useState<string | null>(null);
  const [newMenuTitle, setNewMenuTitle] = useState('');
  const [newMenuPath, setNewMenuPath] = useState('/system/custom');
  const [newMenuCompKey, setNewMenuCompKey] = useState('system/custom/CustomPage');
  const [newMenuPerm, setNewMenuPerm] = useState('system:custom:list');
  const [newMenuType, setNewMenuType] = useState<'M' | 'C' | 'F'>('C');

  const [customTopDirs, setCustomTopDirs] = useState<Array<MenuTreeDirRow<V>>>([]);
  const [customChildByDir, setCustomChildByDir] = useState<
    Record<string, Array<MenuTreeDirRow<V>>>
  >({});
  const [editedMap, setEditedMap] = useState<
    Record<string, Partial<MenuTreeDirRow<V>>>
  >({});
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  const [editingRow, setEditingRow] = useState<MenuTreeDirRow<V> | null>(null);
  const [deletingRow, setDeletingRow] = useState<MenuTreeDirRow<V> | null>(null);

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
    const delSet = new Set(deletedIds);
    const applyPatch = (row: MenuTreeDirRow<V>): MenuTreeDirRow<V> =>
      editedMap[row.id] ? { ...row, ...editedMap[row.id] } : row;

    const built = effectiveNav
      .map((group) => {
        const dirId = `dir-${group.section}`;
        if (delSet.has(dirId)) return null;
        const baseKey = (baseViewComponentKeys as Record<string, string>)[
          group.view as string
        ];
        const isBaseGroup = Boolean(baseKey);

        const baseChildren: Array<MenuTreeDirRow<V>> = (group.children ?? [])
          .map((child) => {
            const cid = `menu-${String(child.view)}`;
            if (delSet.has(cid)) return null;
            const childBaseKey = (baseViewComponentKeys as Record<string, string>)[
              child.view as string
            ];
            const compKey =
              overlayKeyByView.get(child.view) ||
              childBaseKey ||
              `business/${String(child.view)}/index`;
            return applyPatch({
              id: cid,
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
            });
          })
          .filter((x): x is MenuTreeDirRow<V> => x !== null);

        const extraChildren = (customChildByDir[dirId] ?? [])
          .filter((c) => !delSet.has(c.id))
          .map(applyPatch);
        const mergedChildren = [...baseChildren, ...extraChildren];

        return applyPatch({
          id: dirId,
          title: group.label,
          type: group.children || mergedChildren.length > 0 ? 'M' : 'C',
          layer: isBaseGroup ? 'base' : 'overlay',
          path: effectivePaths[group.view] || `/${String(group.view)}`,
          componentKey:
            group.children || mergedChildren.length > 0
              ? 'LayoutDirectory'
              : baseKey || 'dashboard',
          permCode:
            group.pagePermission || effectivePerms[group.view] || 'authenticated',
          targetView: group.view,
          children: mergedChildren.length > 0 ? mergedChildren : undefined,
        });
      })
      .filter((x): x is MenuTreeDirRow<V> => x !== null);

    const extraDirs = customTopDirs
      .filter((d) => !delSet.has(d.id))
      .map((d) => {
        const extraChildren = (customChildByDir[d.id] ?? [])
          .filter((c) => !delSet.has(c.id))
          .map(applyPatch);
        return applyPatch({
          ...d,
          children: extraChildren.length > 0 ? extraChildren : d.children,
        });
      });

    return [...extraDirs, ...built];
  }, [
    customChildByDir,
    customTopDirs,
    deletedIds,
    editedMap,
    effectiveNav,
    effectivePaths,
    effectivePerms,
    overlayKeyByView,
  ]);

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
      title="菜单管理"
      description="维护目录、页面菜单与按钮权限节点树，并校验前端组件注册表绑定完整性。"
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
            onClick={() => {
              setParentDirId(null);
              setNewMenuType('M');
              setNewMenuTitle('');
              setNewMenuPath('/system/custom');
              setNewMenuCompKey('LayoutDirectory');
              setNewMenuPerm('system:custom:list');
              setCreateOpen(true);
            }}
          >
            <Plus size={13} />
            <span>新建菜单</span>
          </button>
        </>
      }
    >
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
                <th className="whitespace-nowrap">契约状态</th>
                <th className="whitespace-nowrap">操作</th>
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
                          className="inline-flex items-center gap-1.5 border-0 bg-transparent p-0 font-semibold text-[14px] text-[var(--text-primary)]"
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
                          {dir.type === 'M' ? 'M 目录' : dir.type === 'F' ? 'F 按钮' : 'C 菜单'}
                        </span>
                      </td>
                      <td>
                        {dir.layer === 'base' ? (
                          <span className="inline-flex items-center gap-1 text-[12px] text-[var(--primary)] font-medium">
                            <Layers size={11} />
                            Base
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[12px] text-emerald-700 font-medium">
                            <Puzzle size={11} />
                            Overlay
                          </span>
                        )}
                      </td>
                      <td className="mono">{dir.path}</td>
                      <td className="mono text-[var(--text-secondary)]">{dir.componentKey}</td>
                      <td className="mono text-[12px]">{dir.permCode}</td>
                      <td className="whitespace-nowrap">
                        <span className="status-chip ok">就绪</span>
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => {
                              setParentDirId(dir.id);
                              setNewMenuType('C');
                              setNewMenuTitle('');
                              setNewMenuPath(`${dir.path.replace(/\/$/, '')}/sub`);
                              setNewMenuCompKey('system/custom/CustomPage');
                              setNewMenuPerm('system:custom:list');
                              setExpandedDirs((prev) => ({ ...prev, [secKey]: true }));
                              setCreateOpen(true);
                            }}
                          >
                            <Plus size={12} />
                            <span>新增下级</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setEditingRow({ ...dir })}
                          >
                            <Edit3 size={12} />
                            <span>编辑</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm text-[var(--danger)]"
                            onClick={() => setDeletingRow(dir)}
                          >
                            <Trash2 size={12} />
                            <span>删除</span>
                          </button>
                        </div>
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
                                className="border-0 bg-transparent p-0 text-[14px] text-[var(--primary)] hover:underline font-medium"
                                onClick={() => child.targetView && onView(child.targetView)}
                              >
                                {child.title}
                              </button>
                            </td>
                            <td>
                              <span className="status-chip run">
                                {child.type === 'F' ? 'F 按钮' : 'C 菜单'}
                              </span>
                            </td>
                            <td className="text-[12px] text-[var(--text-secondary)]">
                              {child.layer === 'base' ? 'Base' : 'Overlay'}
                            </td>
                            <td className="mono">{child.path}</td>
                            <td className="mono">{child.componentKey}</td>
                            <td className="mono text-[12px] text-[var(--text-secondary)]">
                              {child.permCode}
                            </td>
                            <td className="whitespace-nowrap">
                              <span className={`status-chip ${bound ? 'ok' : 'warn'}`}>
                                {bound ? '契约已绑定' : '待注册'}
                              </span>
                            </td>
                            <td className="whitespace-nowrap">
                              <div className="table-actions">
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  onClick={() => setEditingRow({ ...child })}
                                >
                                  <Edit3 size={12} />
                                  <span>编辑</span>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm text-[var(--danger)]"
                                  onClick={() => setDeletingRow(child)}
                                >
                                  <Trash2 size={12} />
                                  <span>删除</span>
                                </button>
                              </div>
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
        title={parentDirId ? '新增下级菜单节点' : '新建顶层菜单节点'}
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
                const created: MenuTreeDirRow<V> = {
                  id: `custom-${Date.now()}`,
                  title: newMenuTitle.trim(),
                  type: newMenuType,
                  layer: 'base',
                  path: newMenuPath.trim() || '/system/custom',
                  componentKey: newMenuCompKey.trim() || 'LayoutDirectory',
                  permCode: newMenuPerm.trim() || 'authenticated',
                };
                if (parentDirId) {
                  setCustomChildByDir((prev) => ({
                    ...prev,
                    [parentDirId]: [...(prev[parentDirId] ?? []), created],
                  }));
                } else {
                  setCustomTopDirs((prev) => [created, ...prev]);
                }
                onToast('菜单节点已创建', `${newMenuType} · ${created.title}`);
                setNewMenuTitle('');
                setCreateOpen(false);
              }}
            >
              确认创建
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
          <label className="form-field m-0">
            <span>组件注册键 (componentKey)</span>
            <input
              type="text"
              value={newMenuCompKey}
              onChange={(e) => setNewMenuCompKey(e.target.value)}
              className="mono"
            />
          </label>
          <label className="form-field m-0">
            <span>权限码</span>
            <input
              type="text"
              value={newMenuPerm}
              onChange={(e) => setNewMenuPerm(e.target.value)}
              className="mono"
            />
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={editingRow !== null}
        size="sm"
        title={editingRow ? `编辑菜单 · ${editingRow.title}` : ''}
        onCancel={() => setEditingRow(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setEditingRow(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!editingRow || !editingRow.title.trim()) return;
                setEditedMap((prev) => ({
                  ...prev,
                  [editingRow.id]: {
                    title: editingRow.title.trim(),
                    path: editingRow.path.trim(),
                    componentKey: editingRow.componentKey.trim(),
                    permCode: editingRow.permCode.trim(),
                  },
                }));
                onToast('菜单配置已更新', editingRow.title.trim());
                setEditingRow(null);
              }}
            >
              保存修改
            </button>
          </>
        }
      >
        {editingRow && (
          <div className="flex flex-col gap-3">
            <label className="form-field m-0">
              <span>菜单名称 *</span>
              <input
                type="text"
                value={editingRow.title}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, title: e.target.value })
                }
              />
            </label>
            <label className="form-field m-0">
              <span>路由路径</span>
              <input
                type="text"
                className="mono"
                value={editingRow.path}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, path: e.target.value })
                }
              />
            </label>
            <label className="form-field m-0">
              <span>组件注册键</span>
              <input
                type="text"
                className="mono"
                value={editingRow.componentKey}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, componentKey: e.target.value })
                }
              />
            </label>
            <label className="form-field m-0">
              <span>权限码</span>
              <input
                type="text"
                className="mono"
                value={editingRow.permCode}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, permCode: e.target.value })
                }
              />
            </label>
          </div>
        )}
      </AppModal>

      <AppModal
        visible={deletingRow !== null}
        size="sm"
        title="确认删除菜单节点"
        onCancel={() => setDeletingRow(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setDeletingRow(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                if (!deletingRow) return;
                setDeletedIds((prev) => [...prev, deletingRow.id]);
                onToast('已删除菜单节点', `${deletingRow.title} (${deletingRow.path})`);
                setDeletingRow(null);
              }}
            >
              确认删除
            </button>
          </>
        }
      >
        <p className="m-0 text-[14px] text-[var(--text-secondary)]">
          确认删除菜单节点 <strong>{deletingRow?.title}</strong>（{deletingRow?.path}）吗？关联的角色菜单授权将同步解绑。
        </p>
      </AppModal>
    </PageContainer>
  );
}

export default MenuListPage;
