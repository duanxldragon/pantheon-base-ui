import React from 'react';
import {
  ArrowRight,
  Building,
  Building2,
  CheckCircle2,
  Code2,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Users,
} from 'lucide-react';
import {
  AppTable,
  DateTimeMeta,
  GovernanceSummaryBar,
  PageContainer,
} from '../../components';
import type { BaseView, Overlay } from '../../core/router/types';

export interface BaseDashboardProps {
  onView: (v: BaseView) => void;
  onOverlay: (v: Overlay) => void;
  onToast: (title: string, desc: string) => void;
  headerExtra?: React.ReactNode;
}

const DOMAIN_CARDS: Array<{
  key: string;
  title: string;
  metric: string;
  status: string;
  icon: React.ReactNode;
  target: BaseView;
}> = [
  {
    key: 'access',
    title: '身份与访问 (IAM)',
    metric: '5 用户 · 4 角色 · 64 权限码',
    status: '契约正常',
    icon: <Users size={15} className="text-[var(--primary)]" />,
    target: 'sysUsers',
  },
  {
    key: 'org',
    title: '组织与岗位 (system/org)',
    metric: '5 部门 · 4 岗位 · 44 成员',
    status: '1 项待办',
    icon: <Building2 size={15} className="text-[var(--primary)]" />,
    target: 'sysDepts',
  },
  {
    key: 'tenant',
    title: '多租户运营 (system/tenant)',
    metric: '4 活跃租户 · 3 档套餐矩阵',
    status: '配额受控',
    icon: <Building size={15} className="text-[var(--primary)]" />,
    target: 'sysTenantOverview',
  },
  {
    key: 'security',
    title: '安全与会话 (system/auth)',
    metric: '5 在线会话 · 2 待处理风险',
    status: '需关注',
    icon: <ShieldCheck size={15} className="text-amber-600" />,
    target: 'securityEvents',
  },
  {
    key: 'config',
    title: '系统配置与多语种',
    metric: '5 参数组 · 4 字典 · 5 语种',
    status: '缓存同步',
    icon: <Sliders size={15} className="text-[var(--primary)]" />,
    target: 'sysSettings',
  },
  {
    key: 'lowcode',
    title: '低代码与审计治理',
    metric: '3 动态模块 · 今日审计 146',
    status: '零漂移',
    icon: <Code2 size={15} className="text-[var(--primary)]" />,
    target: 'lowcodeModules',
  },
];

const GOVERNANCE_TODOS: Array<{
  id: string;
  scope: string;
  issue: string;
  targetName: string;
  actionLabel: string;
  tone: 'warn' | 'danger' | 'ok';
  targetView: BaseView;
}> = [
  {
    id: 'td-1',
    scope: '安全事件',
    issue: '防爆破自动封禁待复核',
    targetName: '192.168.140.88 (POST /auth/login)',
    actionLabel: '去处置',
    tone: 'danger',
    targetView: 'securityEvents',
  },
  {
    id: 'td-2',
    scope: 'IAM 用户',
    issue: '高权限账号未绑定 TOTP MFA',
    targetName: '@payment_sre (林峰)',
    actionLabel: '去核查',
    tone: 'warn',
    targetView: 'sysUsers',
  },
  {
    id: 'td-3',
    scope: '部门治理',
    issue: '新设二级试验组暂未关联岗位',
    targetName: '边缘创新实验室 (D-150)',
    actionLabel: '补岗位',
    tone: 'warn',
    targetView: 'sysPosts',
  },
];

const RECENT_LOGINS = [
  { user: 'admin', ip: '10.24.1.18', client: 'Windows 11 · Edge 135', mfa: 'TOTP', status: '成功', time: '2026-12-09 09:02:14' },
  { user: 'order_ops', ip: '10.24.6.45', client: 'macOS 15 · Chrome 135', mfa: 'TOTP', status: '成功', time: '2026-12-09 08:54:09' },
  { user: 'sec_auditor', ip: '10.24.3.90', client: 'Windows 11 · Chrome 135', mfa: 'OIDC', status: '成功', time: '2026-12-09 08:50:19' },
  { user: 'legacy_deploy', ip: '192.168.140.88', client: 'Linux · curl/8.5.0', mfa: '无', status: '失败', time: '2026-12-09 08:41:52' },
];

export const BaseDashboard: React.FC<BaseDashboardProps> = ({
  onView,
  onOverlay,
  headerExtra,
}) => {
  return (
    <PageContainer
      title="平台治理工作台"
      description="Pantheon Base 标准底座总览：汇聚六大系统域健康度、治理待办与最近认证流水。"
      actions={
        <>
          {headerExtra}
          <button
            type="button"
            className="btn"
            onClick={() => onView('lowcodeGenerator')}
          >
            代码生成器
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOverlay('quick')}
          >
            快捷操作
          </button>
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '注册用户 / 角色', value: '5 / 4' },
          { label: '活跃租户 / 部门', value: '4 / 5', tone: 'ok' },
          { label: '待处置安全风险', value: 2, tone: 'danger' },
          { label: '今日写操作审计', value: 146, tone: 'ok' },
        ]}
      />

      {/* 六大系统域概览卡片 (1:1 对齐 pantheon-base DOMAIN_CARD_PRIORITY) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 mb-3.5">
        {DOMAIN_CARDS.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={() => onView(card.target)}
            className="panel p-3.5 text-left hover:border-[var(--primary)] transition-colors flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded bg-[var(--surface-subtle)] border border-[var(--border-subtle)] grid place-items-center shrink-0">
                {card.icon}
              </span>
              <div className="min-w-0">
                <strong className="block text-[13px] text-[var(--text-primary)] truncate">
                  {card.title}
                </strong>
                <span className="block mono text-[11.5px] text-[var(--text-muted)] mt-0.5 truncate">
                  {card.metric}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className={`status-chip ${
                  card.status === '需关注' || card.status.includes('待办')
                    ? 'warn'
                    : 'ok'
                }`}
              >
                {card.status}
              </span>
              <ArrowRight size={13} className="text-[var(--text-muted)]" />
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
        {/* 治理待办事项 */}
        <section className="panel">
          <div className="card-head">
            <div className="card-head-title">
              <strong>底座治理待办</strong>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onView('securityEvents')}
            >
              安全台账
            </button>
          </div>
          <AppTable>
            <thead>
              <tr>
                <th>治理域</th>
                <th>异常项</th>
                <th>目标对象</th>
                <th className="text-right">处置</th>
              </tr>
            </thead>
            <tbody>
              {GOVERNANCE_TODOS.map((td) => (
                <tr key={td.id}>
                  <td>
                    <span className={`status-chip ${td.tone}`}>
                      {td.tone === 'danger' ? (
                        <ShieldAlert size={11} />
                      ) : (
                        <CheckCircle2 size={11} />
                      )}
                      {td.scope}
                    </span>
                  </td>
                  <td className="font-medium text-[var(--text-primary)]">{td.issue}</td>
                  <td className="mono text-[12px]">{td.targetName}</td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onView(td.targetView)}
                    >
                      {td.actionLabel}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </AppTable>
        </section>

        {/* 最近认证流水 */}
        <section className="panel">
          <div className="card-head">
            <div className="card-head-title">
              <strong>最近认证审计</strong>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onView('loginLogs')}
            >
              全部日志
            </button>
          </div>
          <AppTable>
            <thead>
              <tr>
                <th>账号</th>
                <th>来源 IP / 终端</th>
                <th>因子</th>
                <th>结果</th>
                <th>时间</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_LOGINS.map((lg, idx) => (
                <tr key={`${lg.user}-${idx}`}>
                  <td className="mono font-semibold">@{lg.user}</td>
                  <td>
                    <span className="mono text-[12px] block">{lg.ip}</span>
                    <small className="text-[11px] text-[var(--text-muted)]">
                      {lg.client}
                    </small>
                  </td>
                  <td className="mono text-[12px]">{lg.mfa}</td>
                  <td>
                    <span
                      className={`status-chip ${
                        lg.status === '成功' ? 'ok' : 'danger'
                      }`}
                    >
                      {lg.status}
                    </span>
                  </td>
                  <td>
                    <DateTimeMeta value={lg.time} />
                  </td>
                </tr>
              ))}
            </tbody>
          </AppTable>
        </section>
      </div>
    </PageContainer>
  );
};

export default BaseDashboard;
