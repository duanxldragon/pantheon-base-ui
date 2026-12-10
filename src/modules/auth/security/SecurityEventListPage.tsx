import React, { useMemo, useState } from 'react';
import { Check, Download, Eye, ShieldAlert, Trash2 } from 'lucide-react';
import {
  AppTable,
  DateTimeMeta,
  GovernanceCleanupBar,
  GovernanceRailPanel,
  GovernanceRailSummary,
  GovernanceRailToggleButton,
  GovernanceSummaryBar,
  PageContainer,
  PageSplitLayout,
  SearchToolbar,
} from '../../../components';
import { usePublicSettings } from '../../../core/shellState';
import { useGovernanceRail, usePermission } from '../../../hooks/usePermission';

interface SecurityEventItem {
  id: string;
  eventType: string;
  severity: 'critical' | 'high' | 'warning';
  actor: string;
  sourceIp: string;
  targetResource: string;
  summary: string;
  status: 'pending' | 'mitigated';
  occurredAt: string;
}

const INITIAL_SECURITY_EVENTS: SecurityEventItem[] = [
  {
    id: 'sec-401',
    eventType: 'AUTH_BRUTE_FORCE_LOCK',
    severity: 'critical',
    actor: 'root_probe',
    sourceIp: '192.168.140.88',
    targetResource: 'POST /api/v1/auth/login',
    summary: '连续 8 次密码错误，自动封禁 IP 15 分钟',
    status: 'pending',
    occurredAt: '2026-12-09 08:42:01',
  },
  {
    id: 'sec-402',
    eventType: 'RBAC_FORBIDDEN_ACCESS',
    severity: 'high',
    actor: 'sec_auditor',
    sourceIp: '10.24.3.90',
    targetResource: 'PUT /api/v1/system/role/authz',
    summary: '只读审计角色越权请求角色写接口，403 拦截',
    status: 'pending',
    occurredAt: '2026-12-09 09:14:26',
  },
  {
    id: 'sec-403',
    eventType: 'MFA_TOTP_DRIFT_WARN',
    severity: 'warning',
    actor: 'admin',
    sourceIp: '172.18.99.203',
    targetResource: 'POST /api/v1/auth/login/mfa',
    summary: 'TOTP 首次校验偏移，32 秒后复验通过',
    status: 'mitigated',
    occurredAt: '2026-12-09 07:19:30',
  },
];

export interface SecurityEventListPageProps {
  onToast: (title: string, desc: string) => void;
}

export const SecurityEventListPage: React.FC<SecurityEventListPageProps> = ({
  onToast,
}) => {
  const publicSettings = usePublicSettings();
  const rail = useGovernanceRail(true);
  const { canWrite } = usePermission();

  const [events, setEvents] = useState<SecurityEventItem[]>(INITIAL_SECURITY_EVENTS);
  const [expiredCount, setExpiredCount] = useState(12);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'mitigated'>('all');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_SECURITY_EVENTS[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ev.eventType.toLowerCase().includes(q) ||
        ev.actor.toLowerCase().includes(q) ||
        ev.sourceIp.includes(q) ||
        ev.summary.toLowerCase().includes(q)
      );
    });
  }, [events, query, statusFilter]);

  const activeEvent =
    events.find((e) => e.id === selectedId) || filtered[0] || events[0];
  const pendingCount = events.filter((e) => e.status === 'pending').length;

  return (
    <PageContainer
      title="安全事件"
      description="汇聚防爆破封禁、越权拦截与异常认证风险，支持人工复核确认与超期归档。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('已导出安全事件', `共 ${filtered.length} 条记录 (CSV)`)}
          >
            <Download size={13} />
            <span>导出 CSV</span>
          </button>
          <GovernanceRailToggleButton
            expanded={rail.expanded}
            onToggle={rail.toggle}
            label="事件详情"
          />
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '待处置风险', value: pendingCount, tone: pendingCount > 0 ? 'danger' : 'ok' },
          { label: '防爆破封禁', value: 1, tone: 'warn' },
          { label: '403 越权拦截', value: 1, tone: 'ok' },
          { label: '已闭环事件', value: events.length - pendingCount },
        ]}
      />

      <PageSplitLayout
        railWidth={320}
        railCollapsed={!rail.expanded}
        rail={
          activeEvent && (
            <GovernanceRailPanel title={`事件 · ${activeEvent.id}`} onClose={rail.close}>
              <GovernanceRailSummary
                items={[
                  { label: '类型码', value: activeEvent.eventType },
                  { label: '触发主体', value: `@${activeEvent.actor}` },
                  { label: '来源 IP', value: activeEvent.sourceIp },
                  { label: '受保护接口', value: activeEvent.targetResource },
                ]}
              />
              {activeEvent.status === 'pending' && canWrite && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm mt-3 w-full"
                  onClick={() => {
                    setEvents((prev) =>
                      prev.map((item) =>
                        item.id === activeEvent.id
                          ? { ...item, status: 'mitigated' }
                          : item,
                      ),
                    );
                    onToast('已确认处置', activeEvent.id);
                  }}
                >
                  <Check size={12} />
                  <span>确认处置 (Acknowledge)</span>
                </button>
              )}
            </GovernanceRailPanel>
          )
        }
      >
        <section className="panel">
          <SearchToolbar
            value={query}
            onChange={setQuery}
            placeholder="搜索事件类型、账号、IP 或摘要…"
            filters={
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | 'pending' | 'mitigated')
                }
                aria-label="处置状态"
              >
                <option value="all">全部状态</option>
                <option value="pending">待处置</option>
                <option value="mitigated">已闭环</option>
              </select>
            }
          />

          {canWrite && (
            <GovernanceCleanupBar
              resourceLabel="安全事件"
              retentionDays={publicSettings.auditRetentionDays}
              expiredCount={expiredCount}
              onCleanup={(days) => {
                setExpiredCount(0);
                onToast('清理完成', `已清理 ${days} 天前已闭环事件`);
              }}
            />
          )}

          <AppTable>
            <thead>
              <tr>
                <th>级别</th>
                <th>事件类型 / 接口</th>
                <th>主体 / IP</th>
                <th>摘要</th>
                <th>时间</th>
                <th>状态</th>
                <th className="whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ev) => (
                <tr
                  key={ev.id}
                  onClick={() => setSelectedId(ev.id)}
                  className={ev.id === activeEvent?.id ? 'selected' : ''}
                >
                  <td>
                    <span
                      className={`status-chip ${
                        ev.severity === 'critical'
                          ? 'danger'
                          : ev.severity === 'high'
                            ? 'warn'
                            : 'idle'
                      }`}
                    >
                      {ev.severity === 'critical'
                        ? '严重'
                        : ev.severity === 'high'
                          ? '高危'
                          : '关注'}
                    </span>
                  </td>
                  <td>
                    <strong className="mono text-[12px] block text-[var(--text-primary)]">
                      {ev.eventType}
                    </strong>
                    <small className="mono text-[11px] text-[var(--text-muted)]">
                      {ev.targetResource}
                    </small>
                  </td>
                  <td>
                    <span className="mono block">@{ev.actor}</span>
                    <small className="mono text-[11px] text-[var(--text-muted)]">
                      {ev.sourceIp}
                    </small>
                  </td>
                  <td>{ev.summary}</td>
                  <td>
                    <DateTimeMeta value={ev.occurredAt} />
                  </td>
                  <td>
                    {ev.status === 'pending' ? (
                      <span className="status-chip danger">
                        <ShieldAlert size={11} />
                        待处置
                      </span>
                    ) : (
                      <span className="status-chip ok">已闭环</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setSelectedId(ev.id);
                          if (!rail.expanded) rail.toggle();
                        }}
                      >
                        <Eye size={12} />
                        <span>详情</span>
                      </button>
                      {ev.status === 'pending' && canWrite && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setEvents((prev) =>
                              prev.map((item) =>
                                item.id === ev.id ? { ...item, status: 'mitigated' } : item,
                              ),
                            );
                            onToast('已确认处置', ev.eventType);
                          }}
                        >
                          <Check size={12} />
                          <span>处置</span>
                        </button>
                      )}
                      {canWrite && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm text-[var(--danger)]"
                          onClick={() => {
                            setEvents((prev) => prev.filter((item) => item.id !== ev.id));
                            onToast('已归档移除安全事件', ev.id);
                          }}
                        >
                          <Trash2 size={12} />
                          <span>删除</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AppTable>
        </section>
      </PageSplitLayout>
    </PageContainer>
  );
};

export default SecurityEventListPage;
