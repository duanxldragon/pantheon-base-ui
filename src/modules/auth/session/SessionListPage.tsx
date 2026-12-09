import React, { useMemo, useState } from 'react';
import { Download, Eye, LogOut, MonitorSmartphone, Trash2 } from 'lucide-react';
import {
  AppModal,
  AppTable,
  DateTimeMeta,
  GovernanceSummaryBar,
  PageContainer,
  SearchToolbar,
  SecondaryVerifyModal,
  SensitiveText,
  TableBatchActionBar,
} from '../../../components';
import { usePermission } from '../../../hooks/usePermission';

interface GlobalSessionRecord {
  id: string;
  tokenPreview: string;
  username: string;
  nickname: string;
  roleLabel: string;
  tenantName: string;
  ip: string;
  osBrowser: string;
  userAgentRaw: string;
  loginAt: string;
  expiresAt: string;
  lastActive: string;
  risk: 'normal' | 'cross_subnet' | 'idle';
  isCurrent?: boolean;
}

const INITIAL_GLOBAL_SESSIONS: GlobalSessionRecord[] = [
  {
    id: 'gs-101',
    tokenPreview: 'jti_9f82a40e11b77c3d',
    username: 'admin',
    nickname: 'Administrator',
    roleLabel: '平台超级管理员',
    tenantName: '平台全局',
    ip: '10.24.1.18',
    osBrowser: 'Windows 11 · Edge 135',
    userAgentRaw: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/135.0',
    loginAt: '2026-12-09 09:02:14',
    expiresAt: '2026-12-09 21:02:14',
    lastActive: '刚刚',
    risk: 'normal',
    isCurrent: true,
  },
  {
    id: 'gs-102',
    tokenPreview: 'jti_4c19d82b03e65a91',
    username: 'order_ops',
    nickname: '王晨',
    roleLabel: '业务域发布工程师',
    tenantName: '订单中心租户',
    ip: '10.24.6.45',
    osBrowser: 'macOS 15 · Chrome 135',
    userAgentRaw: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_1) Chrome/135.0',
    loginAt: '2026-12-09 09:35:08',
    expiresAt: '2026-12-09 21:35:08',
    lastActive: '2 分钟前',
    risk: 'normal',
  },
  {
    id: 'gs-103',
    tokenPreview: 'jti_7a31e09c55d12f08',
    username: 'k8s_oncall',
    nickname: '陈拓',
    roleLabel: '容器平台 SRE',
    tenantName: '平台全局',
    ip: '172.18.92.14',
    osBrowser: 'Ubuntu 24.04 · Firefox 134',
    userAgentRaw: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64) Firefox/134.0',
    loginAt: '2026-12-09 08:12:51',
    expiresAt: '2026-12-09 20:12:51',
    lastActive: '5 分钟前',
    risk: 'cross_subnet',
  },
  {
    id: 'gs-104',
    tokenPreview: 'jti_2e70b64f88a31c44',
    username: 'sec_auditor',
    nickname: '赵敏',
    roleLabel: '只读合规审计员',
    tenantName: '平台全局',
    ip: '10.24.3.90',
    osBrowser: 'Windows 11 · Chrome 135',
    userAgentRaw: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/135.0',
    loginAt: '2026-12-09 08:50:19',
    expiresAt: '2026-12-09 20:50:19',
    lastActive: '26 分钟前',
    risk: 'idle',
  },
  {
    id: 'gs-105',
    tokenPreview: 'jti_6d04c18a92b77e53',
    username: 'payment_sre',
    nickname: '林峰',
    roleLabel: '支付核心运维',
    tenantName: '支付清结算租户',
    ip: '10.24.7.21',
    osBrowser: 'macOS 15 · Arc',
    userAgentRaw: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_1) AppleWebKit/537.36',
    loginAt: '2026-12-09 10:04:32',
    expiresAt: '2026-12-09 22:04:32',
    lastActive: '1 分钟前',
    risk: 'normal',
  },
];

export interface SessionListPageProps {
  onToast: (title: string, desc: string) => void;
}

export const SessionListPage: React.FC<SessionListPageProps> = ({ onToast }) => {
  const { canWrite } = usePermission();
  const [rows, setRows] = useState<GlobalSessionRecord[]>(INITIAL_GLOBAL_SESSIONS);
  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'cross_subnet' | 'idle'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailRow, setDetailRow] = useState<GlobalSessionRecord | null>(null);
  const [revokeTargets, setRevokeTargets] = useState<GlobalSessionRecord[] | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (riskFilter !== 'all' && r.risk !== riskFilter) return false;
      if (!q) return true;
      return (
        r.username.toLowerCase().includes(q) ||
        r.nickname.toLowerCase().includes(q) ||
        r.ip.includes(q) ||
        r.tenantName.toLowerCase().includes(q)
      );
    });
  }, [query, riskFilter, rows]);

  return (
    <PageContainer
      title="在线会话管理 (/system/session)"
      description="对齐 pantheon-base SessionList + SessionDetailModal：支持客户端 UA 解析、会话详情检视、空闲会话清理、导出与批量吊销。"
      actions={
        <>
          {canWrite && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                const idleCount = rows.filter((r) => r.risk === 'idle').length;
                setRows((prev) => prev.filter((r) => r.risk !== 'idle'));
                onToast('已清理超期空闲会话', `共回收 ${idleCount} 个空闲令牌`);
              }}
            >
              <Trash2 size={13} />
              <span>清理空闲会话</span>
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => onToast('已导出会话清单', `导出 ${filtered.length} 条记录 (CSV)`)}
          >
            <Download size={13} />
            <span>导出 CSV</span>
          </button>
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '当前在线会话', value: rows.length },
          { label: '管理员会话', value: rows.filter((r) => r.username === 'admin').length },
          {
            label: '跨网段接入',
            value: rows.filter((r) => r.risk === 'cross_subnet').length,
            tone: rows.some((r) => r.risk === 'cross_subnet') ? 'warn' : 'ok',
          },
          { label: '空闲待回收', value: rows.filter((r) => r.risk === 'idle').length },
        ]}
      />

      <section className="panel">
        <SearchToolbar
          value={query}
          onChange={setQuery}
          placeholder="搜索账号、姓名、IP 或租户…"
          filters={
            <select
              className="filter-select"
              value={riskFilter}
              onChange={(e) =>
                setRiskFilter(e.target.value as 'all' | 'cross_subnet' | 'idle')
              }
              aria-label="筛选会话状态"
            >
              <option value="all">全部状态</option>
              <option value="cross_subnet">跨网段接入</option>
              <option value="idle">空闲待回收</option>
            </select>
          }
        />

        <TableBatchActionBar
          selectedCount={selectedIds.length}
          onClear={() => setSelectedIds([])}
          actions={
            <button
              type="button"
              className="btn btn-sm btn-danger"
              disabled={!canWrite}
              onClick={() => {
                const targets = rows.filter(
                  (r) => selectedIds.includes(r.id) && !r.isCurrent,
                );
                if (targets.length > 0) setRevokeTargets(targets);
              }}
            >
              <LogOut size={12} />
              <span>批量强制下线</span>
            </button>
          }
        />

        <AppTable>
          <thead>
            <tr>
              <th className="w-9">
                <input
                  type="checkbox"
                  aria-label="全选非当前会话"
                  checked={
                    filtered.filter((r) => !r.isCurrent).length > 0 &&
                    filtered
                      .filter((r) => !r.isCurrent)
                      .every((r) => selectedIds.includes(r.id))
                  }
                  onChange={(e) =>
                    setSelectedIds(
                      e.target.checked
                        ? filtered.filter((r) => !r.isCurrent).map((r) => r.id)
                        : [],
                    )
                  }
                />
              </th>
              <th>用户 / 角色</th>
              <th>租户上下文</th>
              <th>令牌标识 (JTI)</th>
              <th>来源 IP / 客户端</th>
              <th>登录与活跃时间</th>
              <th>状态</th>
              <th className="text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>
                  <input
                    type="checkbox"
                    disabled={r.isCurrent}
                    checked={selectedIds.includes(r.id)}
                    onChange={() =>
                      setSelectedIds((prev) =>
                        prev.includes(r.id)
                          ? prev.filter((x) => x !== r.id)
                          : [...prev, r.id],
                      )
                    }
                    aria-label={`选择 ${r.username}`}
                  />
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    <MonitorSmartphone size={14} className="text-[var(--primary)] shrink-0" />
                    <div>
                      <strong className="text-[12.5px] text-[var(--text-primary)]">
                        {r.nickname}{' '}
                        <span className="mono text-[11.5px] font-normal text-[var(--text-muted)]">
                          @{r.username}
                        </span>
                      </strong>
                      <small className="block text-[11px] text-[var(--text-muted)]">
                        {r.roleLabel}
                      </small>
                    </div>
                  </div>
                </td>
                <td>{r.tenantName}</td>
                <td>
                  <SensitiveText value={r.tokenPreview} kind="token" writeOnly={false} />
                </td>
                <td>
                  <span className="mono block">{r.ip}</span>
                  <small className="text-[11px] text-[var(--text-muted)]">{r.osBrowser}</small>
                </td>
                <td>
                  <DateTimeMeta value={r.loginAt} secondary={`活跃：${r.lastActive}`} />
                </td>
                <td>
                  {r.isCurrent ? (
                    <span className="status-chip ok">当前窗口</span>
                  ) : r.risk === 'cross_subnet' ? (
                    <span className="status-chip warn">跨网段</span>
                  ) : r.risk === 'idle' ? (
                    <span className="status-chip idle">空闲</span>
                  ) : (
                    <span className="status-chip ok">活跃</span>
                  )}
                </td>
                <td className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setDetailRow(r)}
                    >
                      <Eye size={12} />
                      <span>详情</span>
                    </button>
                    {!r.isCurrent && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm text-[var(--danger)]"
                        disabled={!canWrite}
                        onClick={() => setRevokeTargets([r])}
                      >
                        下线
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </AppTable>
      </section>

      {/* SessionDetailModal (对齐 pantheon-base SessionDetailModal.tsx) */}
      <AppModal
        visible={detailRow !== null}
        size="md"
        title={detailRow ? `会话详情 · @${detailRow.username}` : ''}
        onCancel={() => setDetailRow(null)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setDetailRow(null)}>
            关闭
          </button>
        }
      >
        {detailRow && (
          <dl className="kv-dl m-0">
            <dt>会话 ID</dt>
            <dd className="mono">{detailRow.id}</dd>
            <dt>操作员</dt>
            <dd>
              {detailRow.nickname} (@{detailRow.username})
            </dd>
            <dt>所属租户</dt>
            <dd>{detailRow.tenantName}</dd>
            <dt>JTI 摘要</dt>
            <dd>
              <SensitiveText value={detailRow.tokenPreview} kind="token" writeOnly={false} />
            </dd>
            <dt>来源 IP</dt>
            <dd className="mono">{detailRow.ip}</dd>
            <dt>终端摘要</dt>
            <dd>{detailRow.osBrowser}</dd>
            <dt>原始 UA</dt>
            <dd className="mono text-[11.5px]">{detailRow.userAgentRaw}</dd>
            <dt>签发时间</dt>
            <dd className="mono">{detailRow.loginAt}</dd>
            <dt>过期时间</dt>
            <dd className="mono">{detailRow.expiresAt}</dd>
          </dl>
        )}
      </AppModal>

      <SecondaryVerifyModal
        visible={revokeTargets !== null}
        actionTitle={`强制吊销 ${revokeTargets?.length || 0} 个在线会话`}
        targetDescription={
          revokeTargets
            ? revokeTargets.map((t) => `@${t.username} (${t.ip})`).join('、')
            : undefined
        }
        onCancel={() => setRevokeTargets(null)}
        onVerified={() => {
          if (!revokeTargets) return;
          const removeSet = new Set(revokeTargets.map((t) => t.id));
          setRows((prev) => prev.filter((r) => !removeSet.has(r.id)));
          setSelectedIds((prev) => prev.filter((id) => !removeSet.has(id)));
          onToast('已强制吊销会话', `共吊销 ${revokeTargets.length} 个 JTI`);
          setRevokeTargets(null);
        }}
      />
    </PageContainer>
  );
};

export default SessionListPage;
