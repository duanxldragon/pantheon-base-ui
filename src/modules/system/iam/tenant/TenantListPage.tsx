import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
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
        <div className="flex justify-between text-[11.5px] tabular mb-1">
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
      title="租户列表与配额 (/system/tenant)"
      description="对齐 pantheon-base TenantList + QuotaRatio：管理租户创建、启停状态、配额水位及顶栏租户视角一键代入。"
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
      <GovernanceSummaryBar
        metrics={[
          { label: '租户总数', value: tenants.length },
          {
            label: '正常启用',
            value: tenants.filter((t) => t.status === 'active').length,
            tone: 'ok',
          },
          {
            label: '配额预警',
            value: tenants.filter((t) => t.membersUsed / t.membersLimit >= 0.85).length,
            tone: 'warn',
          },
          {
            label: '当前视角',
            value: currentViewpoint === 'platform' ? '平台全局 ALL' : currentViewpoint,
          },
        ]}
      />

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
              <th className="text-right">操作</th>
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
                  <td className="text-right">
                    <div className="inline-flex items-center gap-1">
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
    </PageContainer>
  );
};

export default TenantListPage;
