import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Edit3, Eye, Plus, Trash2 } from 'lucide-react';
import {
  AppModal,
  AppTable,
  GovernanceSummaryBar,
  PageContainer,
  SearchToolbar,
} from '../../../../components';
import { SHARED_TENANTS } from './TenantOverviewPage';

interface TenantRow {
  id: string;
  viewpointKey: string;
  name: string;
  plan: 'Enterprise' | 'Pro' | 'Starter';
  adminUser: string;
  membersUsed: number;
  membersLimit: number;
  status: 'active' | 'suspended';
}

export interface TenantListPageProps {
  currentViewpoint: string;
  onSwitchViewpoint: (viewpointId: string) => void;
  onToast: (title: string, desc: string) => void;
}

export const TenantListPage: React.FC<TenantListPageProps> = ({
  currentViewpoint,
  onSwitchViewpoint,
  onToast,
}) => {
  const [tenants, setTenants] = useState<TenantRow[]>(
    SHARED_TENANTS.map((t) => ({ ...t })),
  );
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPlan, setNewPlan] = useState<'Enterprise' | 'Pro' | 'Starter'>('Pro');
  const [detailTarget, setDetailTarget] = useState<TenantRow | null>(null);
  const [editTarget, setEditTarget] = useState<TenantRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TenantRow | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tenants;
    return tenants.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.adminUser.toLowerCase().includes(q),
    );
  }, [query, tenants]);

  const renderQuotaRatio = (used: number, limit: number) => {
    const pct = Math.min(100, Math.round((used / limit) * 100));
    const high = pct >= 85;
    return (
      <div className="min-w-[132px]">
        <div className="flex justify-between text-[12px] tabular mb-1">
          <span>
            {used} / {limit} 人
          </span>
          <span className={high ? 'text-amber-600 font-semibold' : 'text-[var(--text-muted)]'}>
            {pct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
          <div
            className={`h-full rounded-full ${high ? 'bg-amber-500' : 'bg-[var(--primary)]'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <PageContainer
      title="租户列表与配额"
      description="管理企业租户创建、冻结/启用状态、成员配额水位及顶栏租户视角一键切换。"
      actions={
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setCreateOpen(true)}
        >
          <Plus size={13} />
          <span>新建租户</span>
        </button>
      }
    >
      <section className="panel">
        <SearchToolbar
          value={query}
          onChange={setQuery}
          placeholder="搜索租户名称、编码或管理员…"
        />
        <AppTable>
          <thead>
            <tr>
              <th>租户名称 / ID</th>
              <th>套餐</th>
              <th>租户负责人</th>
              <th>成员配额 (QuotaRatio)</th>
              <th>状态</th>
              <th className="whitespace-nowrap">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => {
              const activeView = currentViewpoint === t.viewpointKey;
              return (
                <tr key={t.id}>
                  <td>
                    <strong className="text-[var(--text-primary)] block">{t.name}</strong>
                    <small className="mono text-[11px] text-[var(--text-muted)]">
                      {t.id}
                    </small>
                  </td>
                  <td>
                    <span
                      className={`status-chip ${
                        t.plan === 'Enterprise'
                          ? 'ok'
                          : t.plan === 'Pro'
                            ? 'run'
                            : 'idle'
                      }`}
                    >
                      {t.plan}
                    </span>
                  </td>
                  <td>{t.adminUser}</td>
                  <td>{renderQuotaRatio(t.membersUsed, t.membersLimit)}</td>
                  <td>
                    <span
                      className={`status-chip ${
                        t.status === 'active' ? 'ok' : 'warn'
                      }`}
                    >
                      {t.status === 'active' ? '正常' : '已冻结'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setDetailTarget(t)}
                      >
                        <Eye size={12} />
                        <span>详情</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setEditTarget({ ...t })}
                      >
                        <Edit3 size={12} />
                        <span>编辑</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setTenants((prev) =>
                            prev.map((item) =>
                              item.id === t.id
                                ? {
                                    ...item,
                                    status:
                                      item.status === 'active' ? 'suspended' : 'active',
                                  }
                                : item,
                            ),
                          );
                          onToast('租户状态已切换', t.name);
                        }}
                      >
                        {t.status === 'active' ? '冻结' : '启用'}
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${activeView ? 'btn-primary' : ''}`}
                        onClick={() => {
                          const next = activeView ? 'platform' : t.viewpointKey;
                          onSwitchViewpoint(next);
                          onToast(
                            activeView ? '已退出租户视角' : `已代入租户视角：${t.name}`,
                            next,
                          );
                        }}
                      >
                        <ArrowUpRight size={12} />
                        <span>{activeView ? '退出视角' : '代入视角'}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm text-[var(--danger)]"
                        onClick={() => setDeleteTarget(t)}
                      >
                        <Trash2 size={12} />
                        <span>删除</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </AppTable>
      </section>

      <AppModal
        visible={createOpen}
        size="sm"
        title="新建业务租户"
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
                if (!newName.trim()) return;
                const slug = `tn-${Date.now().toString().slice(-4)}`;
                setTenants((prev) => [
                  {
                    id: slug,
                    viewpointKey: 'tenant-order',
                    name: newName.trim(),
                    plan: newPlan,
                    adminUser: 'admin (Administrator)',
                    membersUsed: 1,
                    membersLimit: newPlan === 'Enterprise' ? 50 : newPlan === 'Pro' ? 25 : 5,
                    status: 'active',
                  },
                  ...prev,
                ]);
                setNewName('');
                setCreateOpen(false);
                onToast('租户已创建', newName.trim());
              }}
            >
              创建
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>租户名称 *</span>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="供应链履约租户"
            />
          </label>
          <label className="form-field m-0">
            <span>套餐等级</span>
            <select
              value={newPlan}
              onChange={(e) =>
                setNewPlan(e.target.value as 'Enterprise' | 'Pro' | 'Starter')
              }
            >
              <option value="Starter">Starter</option>
              <option value="Pro">Pro</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={detailTarget !== null}
        size="sm"
        title={detailTarget ? `租户详情 · ${detailTarget.name}` : ''}
        onCancel={() => setDetailTarget(null)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setDetailTarget(null)}>
            关闭
          </button>
        }
      >
        {detailTarget && (
          <dl className="kv-dl">
            <dt>租户编码</dt>
            <dd className="mono">{detailTarget.id}</dd>
            <dt>租户名称</dt>
            <dd>{detailTarget.name}</dd>
            <dt>套餐等级</dt>
            <dd>{detailTarget.plan}</dd>
            <dt>租户负责人</dt>
            <dd>{detailTarget.adminUser}</dd>
            <dt>成员配额</dt>
            <dd className="tabular">{detailTarget.membersUsed} / {detailTarget.membersLimit} 人</dd>
            <dt>当前状态</dt>
            <dd>{detailTarget.status === 'active' ? '正常' : '已冻结'}</dd>
          </dl>
        )}
      </AppModal>

      <AppModal
        visible={editTarget !== null}
        size="sm"
        title={editTarget ? `编辑租户 · ${editTarget.name}` : ''}
        onCancel={() => setEditTarget(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setEditTarget(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!editTarget || !editTarget.name.trim()) return;
                setTenants((prev) =>
                  prev.map((item) => (item.id === editTarget.id ? editTarget : item)),
                );
                onToast('租户配置已保存', editTarget.name);
                setEditTarget(null);
              }}
            >
              保存修改
            </button>
          </>
        }
      >
        {editTarget && (
          <div className="flex flex-col gap-3">
            <label className="form-field m-0">
              <span>租户名称 *</span>
              <input
                type="text"
                value={editTarget.name}
                onChange={(e) => setEditTarget({ ...editTarget, name: e.target.value })}
              />
            </label>
            <label className="form-field m-0">
              <span>套餐等级</span>
              <select
                value={editTarget.plan}
                onChange={(e) =>
                  setEditTarget({
                    ...editTarget,
                    plan: e.target.value as 'Enterprise' | 'Pro' | 'Starter',
                  })
                }
              >
                <option value="Starter">Starter</option>
                <option value="Pro">Pro</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </label>
            <label className="form-field m-0">
              <span>租户负责人</span>
              <input
                type="text"
                value={editTarget.adminUser}
                onChange={(e) =>
                  setEditTarget({ ...editTarget, adminUser: e.target.value })
                }
              />
            </label>
            <label className="form-field m-0">
              <span>成员配额上限</span>
              <input
                type="number"
                min={1}
                value={editTarget.membersLimit}
                onChange={(e) =>
                  setEditTarget({
                    ...editTarget,
                    membersLimit: Math.max(1, Number(e.target.value) || 5),
                  })
                }
              />
            </label>
          </div>
        )}
      </AppModal>

      <AppModal
        visible={deleteTarget !== null}
        size="sm"
        title="确认删除租户"
        onCancel={() => setDeleteTarget(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setDeleteTarget(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                if (!deleteTarget) return;
                setTenants((prev) => prev.filter((item) => item.id !== deleteTarget.id));
                onToast('已删除租户', `${deleteTarget.name} (${deleteTarget.id})`);
                setDeleteTarget(null);
              }}
            >
              确认删除
            </button>
          </>
        }
      >
        <p className="m-0 text-[14px] text-[var(--text-secondary)]">
          确认删除租户 <strong>{deleteTarget?.name}</strong>（{deleteTarget?.id}）吗？删除后该租户的数据空间与成员关联将一并清理。
        </p>
      </AppModal>
    </PageContainer>
  );
};

export default TenantListPage;
