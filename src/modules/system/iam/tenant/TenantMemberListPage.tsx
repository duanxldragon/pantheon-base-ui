import React, { useMemo, useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import {
  AppModal,
  AppTable,
  DateTimeMeta,
  GovernanceSummaryBar,
  PageContainer,
  SearchToolbar,
} from '../../../../components';
import { SHARED_TENANTS } from './TenantOverviewPage';

interface TenantMemberBinding {
  id: string;
  tenantId: string;
  tenantName: string;
  username: string;
  nickname: string;
  tenantRole: string;
  joinedAt: string;
}

const INITIAL_BINDINGS: TenantMemberBinding[] = [
  { id: 'tm-1', tenantId: 'tn-order', tenantName: '订单中心租户', username: 'order_ops', nickname: '王晨', tenantRole: '租户管理员', joinedAt: '2026-06-10 10:00:00' },
  { id: 'tm-2', tenantId: 'tn-order', tenantName: '订单中心租户', username: 'k8s_oncall', nickname: '陈拓', tenantRole: '基础设施协作者', joinedAt: '2026-08-14 14:20:00' },
  { id: 'tm-3', tenantId: 'tn-pay', tenantName: '支付清结算租户', username: 'payment_sre', nickname: '林峰', tenantRole: '租户管理员', joinedAt: '2026-06-18 09:30:00' },
  { id: 'tm-4', tenantId: 'tn-member', tenantName: '会员增长租户', username: 'growth_lead', nickname: '陈瑶', tenantRole: '租户管理员', joinedAt: '2026-09-02 11:15:00' },
];

export interface TenantMemberListPageProps {
  onToast: (title: string, desc: string) => void;
}

export const TenantMemberListPage: React.FC<TenantMemberListPageProps> = ({
  onToast,
}) => {
  const [rows, setRows] = useState<TenantMemberBinding[]>(INITIAL_BINDINGS);
  const [tenantFilter, setTenantFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [targetTenant, setTargetTenant] = useState('tn-order');
  const [memberUser, setMemberUser] = useState('');
  const [memberRole, setMemberRole] = useState('租户协作成员');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (tenantFilter !== 'all' && r.tenantId !== tenantFilter) return false;
      if (!q) return true;
      return (
        r.username.toLowerCase().includes(q) ||
        r.nickname.toLowerCase().includes(q) ||
        r.tenantName.toLowerCase().includes(q)
      );
    });
  }, [query, rows, tenantFilter]);

  return (
    <PageContainer
      title="租户成员管理 (/system/tenant-ops/member)"
      description="对齐 pantheon-base TenantMemberList：支持按租户过滤成员席位、跨租户授权添加成员与移除席位。"
      actions={
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setAddOpen(true)}
        >
          <UserPlus size={13} />
          <span>添加租户成员</span>
        </button>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '成员授权关系', value: rows.length },
          { label: '覆盖租户', value: SHARED_TENANTS.length },
          {
            label: '租户管理员数',
            value: rows.filter((r) => r.tenantRole === '租户管理员').length,
            tone: 'ok',
          },
          { label: '跨租户协作席位', value: 1 },
        ]}
      />

      <section className="panel">
        <SearchToolbar
          value={query}
          onChange={setQuery}
          placeholder="搜索成员账号、姓名或租户…"
          filters={
            <select
              className="filter-select"
              value={tenantFilter}
              onChange={(e) => setTenantFilter(e.target.value)}
              aria-label="筛选租户"
            >
              <option value="all">全部租户</option>
              {SHARED_TENANTS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          }
        />

        <AppTable>
          <thead>
            <tr>
              <th>成员身份</th>
              <th>归属租户</th>
              <th>租户内角色</th>
              <th>加入时间</th>
              <th className="text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>
                  <strong className="text-[var(--text-primary)]">{r.nickname}</strong>{' '}
                  <span className="mono text-[11.5px] text-[var(--text-muted)]">
                    @{r.username}
                  </span>
                </td>
                <td>{r.tenantName}</td>
                <td>
                  <span className="status-chip ok">{r.tenantRole}</span>
                </td>
                <td>
                  <DateTimeMeta value={r.joinedAt} />
                </td>
                <td className="text-right">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm text-[var(--danger)]"
                    onClick={() => {
                      setRows((prev) => prev.filter((x) => x.id !== r.id));
                      onToast('已移除租户成员', `@${r.username}`);
                    }}
                  >
                    <Trash2 size={12} />
                    <span>移除</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </AppTable>
      </section>

      <AppModal
        visible={addOpen}
        size="sm"
        title="添加租户成员"
        onCancel={() => setAddOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setAddOpen(false)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!memberUser.trim()) return;
                const tn =
                  SHARED_TENANTS.find((t) => t.id === targetTenant) || SHARED_TENANTS[0];
                setRows((prev) => [
                  {
                    id: `tm-${Date.now()}`,
                    tenantId: tn.id,
                    tenantName: tn.name,
                    username: memberUser.trim(),
                    nickname: memberUser.trim(),
                    tenantRole: memberRole,
                    joinedAt: '2026-12-09 17:30:00',
                  },
                  ...prev,
                ]);
                setMemberUser('');
                setAddOpen(false);
                onToast('已绑定租户成员', `${tn.name} ← @${memberUser.trim()}`);
              }}
            >
              确认添加
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>目标租户</span>
            <select
              value={targetTenant}
              onChange={(e) => setTargetTenant(e.target.value)}
            >
              {SHARED_TENANTS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field m-0">
            <span>用户账号 *</span>
            <input
              type="text"
              value={memberUser}
              onChange={(e) => setMemberUser(e.target.value)}
              placeholder="sec_auditor"
              className="mono"
            />
          </label>
          <label className="form-field m-0">
            <span>租户角色</span>
            <select
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value)}
            >
              <option value="租户协作成员">租户协作成员</option>
              <option value="租户管理员">租户管理员</option>
              <option value="只读观察员">只读观察员</option>
            </select>
          </label>
        </div>
      </AppModal>
    </PageContainer>
  );
};

export default TenantMemberListPage;
