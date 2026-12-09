import React, { useState } from 'react';
import { Crown, Edit3, Users } from 'lucide-react';
import {
  AppModal,
  AppTable,
  GovernanceSummaryBar,
  PageContainer,
} from '../../../../components';
import type { BaseView } from '../../../../core/router/types';

export interface PlanDefinition {
  key: 'Starter' | 'Pro' | 'Enterprise';
  maxMembers: string;
  maxDepts: string;
  maxRoles: string;
  auditDays: string;
  lowcodeEnabled: string;
}

const INITIAL_PLANS: PlanDefinition[] = [
  { key: 'Starter', maxMembers: '5 人', maxDepts: '3 个', maxRoles: '3 个', auditDays: '30 天', lowcodeEnabled: '只读' },
  { key: 'Pro', maxMembers: '25 人', maxDepts: '15 个', maxRoles: '10 个', auditDays: '90 天', lowcodeEnabled: '启用' },
  { key: 'Enterprise', maxMembers: '不限', maxDepts: '不限', maxRoles: '不限', auditDays: '180–365 天', lowcodeEnabled: '完整生成引擎' },
];

export const SHARED_TENANTS = [
  { id: 'tn-order', viewpointKey: 'tenant-order', name: '订单中心租户', plan: 'Enterprise' as const, adminUser: 'order_ops (王晨)', membersUsed: 18, membersLimit: 30, deptsUsed: 4, rolesUsed: 5, status: 'active' as const },
  { id: 'tn-pay', viewpointKey: 'tenant-payment', name: '支付清结算租户', plan: 'Enterprise' as const, adminUser: 'payment_sre (林峰)', membersUsed: 12, membersLimit: 25, deptsUsed: 3, rolesUsed: 4, status: 'active' as const },
  { id: 'tn-member', viewpointKey: 'tenant-member', name: '会员增长租户', plan: 'Pro' as const, adminUser: 'growth_lead (陈瑶)', membersUsed: 9, membersLimit: 15, deptsUsed: 2, rolesUsed: 3, status: 'active' as const },
  { id: 'tn-edge', viewpointKey: 'tenant-edge', name: '边缘沙箱租户', plan: 'Starter' as const, adminUser: 'iot_dev (许航)', membersUsed: 5, membersLimit: 5, deptsUsed: 1, rolesUsed: 2, status: 'active' as const },
];

export interface TenantOverviewPageProps {
  onView: (v: BaseView) => void;
  onToast: (title: string, desc: string) => void;
}

export const TenantOverviewPage: React.FC<TenantOverviewPageProps> = ({
  onView,
  onToast,
}) => {
  const [plans, setPlans] = useState<PlanDefinition[]>(INITIAL_PLANS);
  const [editingPlan, setEditingPlan] = useState<PlanDefinition | null>(null);

  const totalMembers = SHARED_TENANTS.reduce((a, t) => a + t.membersUsed, 0);
  const totalDepts = SHARED_TENANTS.reduce((a, t) => a + t.deptsUsed, 0);
  const totalRoles = SHARED_TENANTS.reduce((a, t) => a + t.rolesUsed, 0);

  return (
    <PageContainer
      title="租户运营概览 (/system/tenant-ops/overview)"
      description="对齐 pantheon-base TenantOverview + TenantPlanMatrix + TenantPlanEditor：统一检视多租户总体规模、套餐能力矩阵及配额水位。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => onView('sysTenants')}
          >
            租户列表管理
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setEditingPlan({ ...plans[1] })}
          >
            <Crown size={13} />
            <span>编辑套餐配额</span>
          </button>
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '运营中租户', value: SHARED_TENANTS.length },
          { label: '跨租户总成员', value: totalMembers, tone: 'ok' },
          { label: '租户部门 / 角色', value: `${totalDepts} / ${totalRoles}` },
          { label: '配额满载租户', value: 1, tone: 'warn' },
        ]}
      />

      {/* TenantPlanMatrix */}
      <section className="panel mb-3.5">
        <div className="card-head">
          <div className="card-head-title">
            <strong>套餐能力与配额矩阵 (TenantPlanMatrix)</strong>
          </div>
        </div>
        <AppTable>
          <thead>
            <tr>
              <th>套餐等级</th>
              <th>成员席位上限</th>
              <th>部门树上限</th>
              <th>自定义角色上限</th>
              <th>审计保留周期</th>
              <th>低代码引擎</th>
              <th className="text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((p) => (
              <tr key={p.key}>
                <td>
                  <span
                    className={`status-chip ${
                      p.key === 'Enterprise'
                        ? 'ok'
                        : p.key === 'Pro'
                          ? 'run'
                          : 'idle'
                    }`}
                  >
                    {p.key}
                  </span>
                </td>
                <td className="tabular">{p.maxMembers}</td>
                <td className="tabular">{p.maxDepts}</td>
                <td className="tabular">{p.maxRoles}</td>
                <td className="tabular">{p.auditDays}</td>
                <td>{p.lowcodeEnabled}</td>
                <td className="text-right">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setEditingPlan({ ...p })}
                  >
                    <Edit3 size={12} />
                    <span>调整配额</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </AppTable>
      </section>

      {/* 租户配额使用总览 */}
      <section className="panel">
        <div className="card-head">
          <div className="card-head-title">
            <strong>各租户配额消耗</strong>
          </div>
        </div>
        <AppTable>
          <thead>
            <tr>
              <th>租户名称</th>
              <th>套餐</th>
              <th>租户管理员</th>
              <th>成员配额使用</th>
              <th>部门 / 角色</th>
              <th className="text-right">成员治理</th>
            </tr>
          </thead>
          <tbody>
            {SHARED_TENANTS.map((t) => {
              const pct = Math.round((t.membersUsed / t.membersLimit) * 100);
              return (
                <tr key={t.id}>
                  <td>
                    <strong className="text-[var(--text-primary)]">{t.name}</strong>
                    <small className="block mono text-[11px] text-[var(--text-muted)]">
                      {t.id}
                    </small>
                  </td>
                  <td>
                    <span className="status-chip ok">{t.plan}</span>
                  </td>
                  <td>{t.adminUser}</td>
                  <td>
                    <span className={`mono font-semibold ${pct >= 90 ? 'text-amber-600' : ''}`}>
                      {t.membersUsed} / {t.membersLimit} ({pct}%)
                    </span>
                  </td>
                  <td className="tabular">
                    {t.deptsUsed} 部门 · {t.rolesUsed} 角色
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onView('sysTenantMembers')}
                    >
                      <Users size={12} />
                      <span>管理成员</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </AppTable>
      </section>

      {/* TenantPlanEditor */}
      <AppModal
        visible={editingPlan !== null}
        size="sm"
        title={editingPlan ? `编辑套餐配额 · ${editingPlan.key}` : ''}
        onCancel={() => setEditingPlan(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setEditingPlan(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!editingPlan) return;
                setPlans((prev) =>
                  prev.map((p) => (p.key === editingPlan.key ? editingPlan : p)),
                );
                onToast('套餐配额已保存', editingPlan.key);
                setEditingPlan(null);
              }}
            >
              保存套餐
            </button>
          </>
        }
      >
        {editingPlan && (
          <div className="flex flex-col gap-3">
            <label className="form-field m-0">
              <span>成员席位上限</span>
              <input
                type="text"
                value={editingPlan.maxMembers}
                onChange={(e) =>
                  setEditingPlan({ ...editingPlan, maxMembers: e.target.value })
                }
              />
            </label>
            <label className="form-field m-0">
              <span>部门树上限</span>
              <input
                type="text"
                value={editingPlan.maxDepts}
                onChange={(e) =>
                  setEditingPlan({ ...editingPlan, maxDepts: e.target.value })
                }
              />
            </label>
            <label className="form-field m-0">
              <span>审计日志保留期</span>
              <input
                type="text"
                value={editingPlan.auditDays}
                onChange={(e) =>
                  setEditingPlan({ ...editingPlan, auditDays: e.target.value })
                }
              />
            </label>
          </div>
        )}
      </AppModal>
    </PageContainer>
  );
};

export default TenantOverviewPage;
