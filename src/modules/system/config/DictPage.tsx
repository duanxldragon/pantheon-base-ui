import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import {
  AppModal,
  AppTable,
  GovernanceSummaryBar,
  PageContainer,
  SearchToolbar,
} from '../../../components';

interface DictTypeRow {
  code: string;
  name: string;
  scope: 'system' | 'auth' | 'business';
  remark: string;
}

interface DictItemRow {
  id: string;
  dictCode: string;
  label: string;
  value: string;
  badgeClass: 'badge-success' | 'badge-warning' | 'badge-danger' | 'badge-info' | 'badge-neutral';
  sort: number;
  enabled: boolean;
}

const INITIAL_DICT_TYPES: DictTypeRow[] = [
  { code: 'sys_common_status', name: '通用启停状态', scope: 'system', remark: '用户/岗位/模块启停枚举' },
  { code: 'sys_data_scope', name: 'RBAC 数据域范围', scope: 'system', remark: '角色数据权限隔离策略' },
  { code: 'auth_security_severity', name: '安全事件严重级别', scope: 'auth', remark: '安全事件中心分级标签' },
  { code: 'sys_tenant_plan', name: '多租户套餐档位', scope: 'system', remark: 'Starter / Pro / Enterprise' },
];

const INITIAL_DICT_ITEMS: DictItemRow[] = [
  { id: 'di-1', dictCode: 'sys_common_status', label: '正常启用', value: 'enabled', badgeClass: 'badge-success', sort: 1, enabled: true },
  { id: 'di-2', dictCode: 'sys_common_status', label: '停用冻结', value: 'disabled', badgeClass: 'badge-warning', sort: 2, enabled: true },
  { id: 'di-3', dictCode: 'sys_data_scope', label: '全部数据 (ALL)', value: 'ALL', badgeClass: 'badge-info', sort: 1, enabled: true },
  { id: 'di-4', dictCode: 'sys_data_scope', label: '当前租户隔离 (TENANT)', value: 'TENANT', badgeClass: 'badge-success', sort: 2, enabled: true },
  { id: 'di-5', dictCode: 'sys_data_scope', label: '本部门及子部门 (DEPT_TREE)', value: 'DEPT_TREE', badgeClass: 'badge-neutral', sort: 3, enabled: true },
  { id: 'di-6', dictCode: 'auth_security_severity', label: '高危阻断 (CRITICAL)', value: 'critical', badgeClass: 'badge-danger', sort: 1, enabled: true },
  { id: 'di-7', dictCode: 'auth_security_severity', label: '重点关注 (HIGH)', value: 'high', badgeClass: 'badge-warning', sort: 2, enabled: true },
  { id: 'di-8', dictCode: 'sys_tenant_plan', label: '企业旗舰版 (Enterprise)', value: 'Enterprise', badgeClass: 'badge-info', sort: 1, enabled: true },
  { id: 'di-9', dictCode: 'sys_tenant_plan', label: '专业协作版 (Pro)', value: 'Pro', badgeClass: 'badge-success', sort: 2, enabled: true },
];

export interface DictPageProps {
  onToast: (title: string, desc: string) => void;
}

export const DictPage: React.FC<DictPageProps> = ({ onToast }) => {
  const [types, setTypes] = useState<DictTypeRow[]>(INITIAL_DICT_TYPES);
  const [items, setItems] = useState<DictItemRow[]>(INITIAL_DICT_ITEMS);
  const [activeType, setActiveType] = useState<string>('sys_common_status');
  const [typeQuery, setTypeQuery] = useState('');
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [addTypeOpen, setAddTypeOpen] = useState(false);

  const [newTypeCode, setNewTypeCode] = useState('');
  const [newTypeName, setNewTypeName] = useState('');
  const [newItemLabel, setNewItemLabel] = useState('');
  const [newItemValue, setNewItemValue] = useState('');
  const [newItemBadge, setNewItemBadge] =
    useState<DictItemRow['badgeClass']>('badge-info');
  const [editItem, setEditItem] = useState<DictItemRow | null>(null);
  const [editType, setEditType] = useState<DictTypeRow | null>(null);

  const filteredTypes = useMemo(() => {
    const q = typeQuery.trim().toLowerCase();
    if (!q) return types;
    return types.filter(
      (t) =>
        t.code.toLowerCase().includes(q) || t.name.toLowerCase().includes(q),
    );
  }, [types, typeQuery]);

  const currentItems = useMemo(
    () =>
      items
        .filter((i) => i.dictCode === activeType)
        .sort((a, b) => a.sort - b.sort),
    [items, activeType],
  );

  const handleCreateType = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTypeCode.trim() || !newTypeName.trim()) return;
    const code = newTypeCode.trim();
    setTypes((prev) => [
      ...prev,
      { code, name: newTypeName.trim(), scope: 'system', remark: '自定义系统字典' },
    ]);
    setActiveType(code);
    setNewTypeCode('');
    setNewTypeName('');
    setAddTypeOpen(false);
    onToast('字典类型已创建', `${code} 已注册并可录入枚举项`);
  };

  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemLabel.trim() || !newItemValue.trim()) return;
    setItems((prev) => [
      ...prev,
      {
        id: `di-${Date.now()}`,
        dictCode: activeType,
        label: newItemLabel.trim(),
        value: newItemValue.trim(),
        badgeClass: newItemBadge,
        sort: currentItems.length + 1,
        enabled: true,
      },
    ]);
    setNewItemLabel('');
    setNewItemValue('');
    setAddItemOpen(false);
    onToast('字典项已新增', `${activeType} · ${newItemLabel.trim()} 已生效`);
  };

  return (
    <PageContainer
      title="数据字典"
      description="维护系统通用枚举类型与字典键值，支持缓存热刷新与 CSV 批量导入导出。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() =>
              onToast('字典缓存已刷新', '服务端与前端枚举缓存已同步')
            }
          >
            <RefreshCw size={13} />
            <span>刷新字典缓存</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('字典 CSV 模板就绪', '支持类型与字典项联合导入')}
          >
            <Upload size={13} />
            <span>导入 CSV</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              onToast('已导出字典 CSV', `共 ${types.length} 类 / ${items.length} 条枚举`)
            }
          >
            <Download size={13} />
            <span>导出 CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setAddItemOpen(true)}
          >
            <Plus size={13} />
            <span>新增字典项</span>
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="card p-3 space-y-2.5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[var(--ink)]">
              字典类型 ({types.length})
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setAddTypeOpen(true)}
            >
              <Plus size={12} />
              <span>新增类型</span>
            </button>
          </div>
          <SearchToolbar
            query={typeQuery}
            onQueryChange={setTypeQuery}
            placeholder="搜索字典编码或名称..."
          />
          <div className="space-y-1">
            {filteredTypes.map((t) => {
              const active = t.code === activeType;
              return (
                <div
                  key={t.code}
                  onClick={() => setActiveType(t.code)}
                  className={`flex w-full items-center justify-between rounded-[4px] px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'hover:bg-[var(--bg-hover)] text-[var(--ink)]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold">
                      {t.name}
                    </div>
                    <div className="mono truncate text-[12px] text-[var(--muted-2)]">
                      {t.code}
                    </div>
                  </div>
                  <div
                    className="inline-flex items-center gap-1 ml-2 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm px-1.5"
                      onClick={() => setEditType({ ...t })}
                      aria-label={`编辑字典类型 ${t.name}`}
                    >
                      <Edit3 size={12} />
                    </button>
                    {types.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm px-1.5 text-[var(--danger)]"
                        onClick={() => {
                          const remaining = types.filter((x) => x.code !== t.code);
                          setTypes(remaining);
                          setItems((prev) => prev.filter((i) => i.dictCode !== t.code));
                          if (activeType === t.code && remaining[0]) {
                            setActiveType(remaining[0].code);
                          }
                          onToast('已删除字典类型', `${t.name} (${t.code})`);
                        }}
                        aria-label={`删除字典类型 ${t.name}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card lg:col-span-8">
          <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold text-[var(--ink)]">
                字典枚举项
              </span>
              <span className="mono badge badge-info">{activeType}</span>
            </div>
            <span className="text-[11px] text-[var(--muted-2)]">
              共 {currentItems.length} 项
            </span>
          </div>
          <AppTable
            data={currentItems}
            rowKey={(r) => r.id}
            columns={[
              {
                key: 'label',
                title: '展示标签 / 徽标预览',
                render: (r) => (
                  <span className={`badge ${r.badgeClass}`}>{r.label}</span>
                ),
              },
              {
                key: 'value',
                title: '字典键值 (Value)',
                render: (r) => <span className="mono text-[12px]">{r.value}</span>,
              },
              {
                key: 'sort',
                title: '排序',
                width: '70px',
                render: (r) => <span className="mono text-[12px]">{r.sort}</span>,
              },
              {
                key: 'enabled',
                title: '状态',
                width: '95px',
                render: (r) => (
                  <span
                    className={`badge ${r.enabled ? 'badge-success' : 'badge-neutral'}`}
                  >
                    {r.enabled ? '启用' : '停用'}
                  </span>
                ),
              },
              {
                key: 'action',
                title: '操作',
                width: '190px',
                render: (r) => (
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setEditItem({ ...r })}
                    >
                      <Edit3 size={12} />
                      <span>编辑</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        setItems((prev) =>
                          prev.map((it) =>
                            it.id === r.id ? { ...it, enabled: !it.enabled } : it,
                          ),
                        );
                        onToast(
                          '字典项状态已更新',
                          `${r.value} 已切换为${r.enabled ? '停用' : '启用'}`,
                        );
                      }}
                    >
                      {r.enabled ? '停用' : '启用'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm text-[var(--danger)]"
                      onClick={() => {
                        setItems((prev) => prev.filter((it) => it.id !== r.id));
                        onToast('已删除字典项', `${r.label} (${r.value})`);
                      }}
                    >
                      <Trash2 size={12} />
                      <span>删除</span>
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      <AppModal
        open={addTypeOpen}
        title="新增字典类型"
        onClose={() => setAddTypeOpen(false)}
      >
        <form onSubmit={handleCreateType} className="space-y-3">
          <label className="block space-y-1">
            <span className="text-[12px] font-medium">字典类型编码</span>
            <input
              className="input w-full mono"
              placeholder="例如 sys_notice_level"
              value={newTypeCode}
              onChange={(e) => setNewTypeCode(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] font-medium">字典类型名称</span>
            <input
              className="input w-full"
              placeholder="例如 通知重要等级"
              value={newTypeName}
              onChange={(e) => setNewTypeName(e.target.value)}
              required
            />
          </label>
          <div className="flex justify-start gap-2 pt-2">
            <button
              type="button"
              className="btn"
              onClick={() => setAddTypeOpen(false)}
            >
              取消
            </button>
            <button type="submit" className="btn btn-primary">
              创建类型
            </button>
          </div>
        </form>
      </AppModal>

      <AppModal
        open={addItemOpen}
        title={`新增字典项 · ${activeType}`}
        onClose={() => setAddItemOpen(false)}
      >
        <form onSubmit={handleCreateItem} className="space-y-3">
          <label className="block space-y-1">
            <span className="text-[12px] font-medium">展示标签</span>
            <input
              className="input w-full"
              placeholder="例如 只读归档"
              value={newItemLabel}
              onChange={(e) => setNewItemLabel(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] font-medium">枚举键值 (Value)</span>
            <input
              className="input w-full mono"
              placeholder="例如 archived"
              value={newItemValue}
              onChange={(e) => setNewItemValue(e.target.value)}
              required
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] font-medium">标签语义色</span>
            <select
              className="select w-full"
              value={newItemBadge}
              onChange={(e) =>
                setNewItemBadge(e.target.value as DictItemRow['badgeClass'])
              }
            >
              <option value="badge-info">信息蓝 (badge-info)</option>
              <option value="badge-success">正常绿 (badge-success)</option>
              <option value="badge-warning">告警橙 (badge-warning)</option>
              <option value="badge-danger">风险红 (badge-danger)</option>
              <option value="badge-neutral">中性灰 (badge-neutral)</option>
            </select>
          </label>
          <div className="flex justify-start gap-2 pt-2">
            <button
              type="button"
              className="btn"
              onClick={() => setAddItemOpen(false)}
            >
              取消
            </button>
            <button type="submit" className="btn btn-primary">
              保存字典项
            </button>
          </div>
        </form>
      </AppModal>

      <AppModal
        open={editType !== null}
        title={editType ? `编辑字典类型 · ${editType.code}` : ''}
        onClose={() => setEditType(null)}
      >
        {editType && (
          <div className="space-y-3">
            <label className="form-field m-0">
              <span>字典类型名称 *</span>
              <input
                value={editType.name}
                onChange={(e) => setEditType({ ...editType, name: e.target.value })}
              />
            </label>
            <label className="form-field m-0">
              <span>备注说明</span>
              <input
                value={editType.remark}
                onChange={(e) => setEditType({ ...editType, remark: e.target.value })}
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn" onClick={() => setEditType(null)}>
                取消
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!editType.name.trim()) return;
                  setTypes((prev) =>
                    prev.map((t) => (t.code === editType.code ? editType : t)),
                  );
                  onToast('字典类型已更新', editType.name);
                  setEditType(null);
                }}
              >
                保存修改
              </button>
            </div>
          </div>
        )}
      </AppModal>

      <AppModal
        open={editItem !== null}
        title={editItem ? `编辑字典项 · ${editItem.label}` : ''}
        onClose={() => setEditItem(null)}
      >
        {editItem && (
          <div className="space-y-3">
            <label className="form-field m-0">
              <span>展示标签 *</span>
              <input
                value={editItem.label}
                onChange={(e) => setEditItem({ ...editItem, label: e.target.value })}
              />
            </label>
            <label className="form-field m-0">
              <span>字典键值 *</span>
              <input
                className="mono"
                value={editItem.value}
                onChange={(e) => setEditItem({ ...editItem, value: e.target.value })}
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="form-field m-0">
                <span>语义样式</span>
                <select
                  value={editItem.badgeClass}
                  onChange={(e) =>
                    setEditItem({
                      ...editItem,
                      badgeClass: e.target.value as DictItemRow['badgeClass'],
                    })
                  }
                >
                  <option value="badge-info">信息蓝</option>
                  <option value="badge-success">正常绿</option>
                  <option value="badge-warning">告警橙</option>
                  <option value="badge-danger">风险红</option>
                  <option value="badge-neutral">中性灰</option>
                </select>
              </label>
              <label className="form-field m-0">
                <span>排序号</span>
                <input
                  type="number"
                  min={1}
                  value={editItem.sort}
                  onChange={(e) =>
                    setEditItem({
                      ...editItem,
                      sort: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn" onClick={() => setEditItem(null)}>
                取消
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!editItem.label.trim() || !editItem.value.trim()) return;
                  setItems((prev) =>
                    prev.map((it) => (it.id === editItem.id ? editItem : it)),
                  );
                  onToast('字典项已更新', `${editItem.label} (${editItem.value})`);
                  setEditItem(null);
                }}
              >
                保存修改
              </button>
            </div>
          </div>
        )}
      </AppModal>
    </PageContainer>
  );
};
