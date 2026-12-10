import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Eye, Trash2, XCircle } from 'lucide-react';
import {
  AppDrawer,
  AppTable,
  DateTimeMeta,
  GovernanceCleanupBar,
  GovernanceSummaryBar,
  PageContainer,
  SearchToolbar,
  TableBatchActionBar,
} from '../../../components';
import { usePublicSettings } from '../../../core/shellState';
import { usePermission } from '../../../hooks/usePermission';

interface LoginLogItem {
  id: string;
  username: string;
  ip: string;
  location: string;
  osBrowser: string;
  authMethod: 'Password + TOTP' | 'Password' | 'SSO OIDC';
  status: 'success' | 'failed';
  reason: string;
  traceId: string;
  createdAt: string;
}

const INITIAL_LOGIN_LOGS: LoginLogItem[] = [
  { id: 'll-9021', username: 'admin', ip: '10.24.1.18', location: '内网办公区', osBrowser: 'Windows 11 · Edge 135', authMethod: 'Password + TOTP', status: 'success', reason: 'AUTH_OK', traceId: 'tr-auth-991a04c2', createdAt: '2026-12-09 09:02:14' },
  { id: 'll-9020', username: 'order_ops', ip: '10.24.6.45', location: '内网研发区', osBrowser: 'macOS 15 · Chrome 135', authMethod: 'Password + TOTP', status: 'success', reason: 'AUTH_OK', traceId: 'tr-auth-873d19b0', createdAt: '2026-12-09 08:54:09' },
  { id: 'll-9019', username: 'legacy_deploy', ip: '192.168.140.88', location: '外部跳板', osBrowser: 'Linux · curl/8.5.0', authMethod: 'Password', status: 'failed', reason: 'ERR_INVALID_CREDENTIAL (第 3 次)', traceId: 'tr-auth-664e02f1', createdAt: '2026-12-09 08:41:52' },
  { id: 'll-9018', username: 'admin', ip: '172.18.99.203', location: '测试网段', osBrowser: 'macOS 15 · Safari', authMethod: 'Password + TOTP', status: 'failed', reason: 'ERR_TOTP_MISMATCH', traceId: 'tr-auth-552a81d4', createdAt: '2026-12-09 07:19:30' },
  { id: 'll-9017', username: 'sec_auditor', ip: '10.24.3.90', location: '内控专网', osBrowser: 'Windows 11 · Chrome 135', authMethod: 'SSO OIDC', status: 'success', reason: 'AUTH_OK', traceId: 'tr-auth-419c73e8', createdAt: '2026-12-09 08:50:19' },
  { id: 'll-9016', username: 'root_probe', ip: '192.168.140.88', location: '外部跳板', osBrowser: 'Python-urllib/3.12', authMethod: 'Password', status: 'failed', reason: 'ERR_IP_RATE_LIMITED (封禁 15m)', traceId: 'tr-auth-302f11a9', createdAt: '2026-12-09 03:12:07' },
];

export interface LoginLogListPageProps {
  onToast: (title: string, desc: string) => void;
}

export const LoginLogListPage: React.FC<LoginLogListPageProps> = ({ onToast }) => {
  const publicSettings = usePublicSettings();
  const { canWrite } = usePermission();

  const [logs, setLogs] = useState<LoginLogItem[]>(INITIAL_LOGIN_LOGS);
  const [expiredCount, setExpiredCount] = useState(28);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'failed'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detail, setDetail] = useState<LoginLogItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.username.toLowerCase().includes(q) ||
        item.ip.includes(q) ||
        item.reason.toLowerCase().includes(q)
      );
    });
  }, [logs, query, statusFilter]);

  const failCount = logs.filter((l) => l.status === 'failed').length;

  return (
    <PageContainer
      title="登录日志"
      description="记录全平台账号认证流水，支持按状态过滤、批量导出与超期归档清理。"
      actions={
        <button
          type="button"
          className="btn"
          onClick={() => onToast('已导出全量登录日志', `共 ${filtered.length} 条记录 (CSV)`)}
        >
          <Download size={13} />
          <span>导出全量 CSV</span>
        </button>
      }
    >
      <section className="panel">
        <SearchToolbar
          value={query}
          onChange={setQuery}
          placeholder="搜索账号、来源 IP 或返回码…"
          filters={
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'success' | 'failed')
              }
              aria-label="登录结果筛选"
            >
              <option value="all">全部结果</option>
              <option value="success">成功</option>
              <option value="failed">失败/拦截</option>
            </select>
          }
        />

        {canWrite && (
          <GovernanceCleanupBar
            resourceLabel="登录日志"
            retentionDays={publicSettings.auditRetentionDays}
            expiredCount={expiredCount}
            onCleanup={(days) => {
              setExpiredCount(0);
              onToast('归档清理完成', `已清理 ${days} 天前记录`);
            }}
          />
        )}

        <TableBatchActionBar
          selectedCount={selectedIds.length}
          onClear={() => setSelectedIds([])}
          actions={
            <>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  onToast('已导出所选日志', `已导出 ${selectedIds.length} 条记录 (CSV)`)
                }
              >
                <Download size={12} />
                <span>导出所选</span>
              </button>
              {canWrite && (
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => {
                    const rm = new Set(selectedIds);
                    setLogs((prev) => prev.filter((l) => !rm.has(l.id)));
                    setSelectedIds([]);
                    onToast('已批量删除日志', `共移除 ${rm.size} 条记录`);
                  }}
                >
                  <Trash2 size={12} />
                  <span>批量删除</span>
                </button>
              )}
            </>
          }
        />

        <AppTable>
          <thead>
            <tr>
              <th className="w-9">
                <input
                  type="checkbox"
                  aria-label="全选登录日志"
                  checked={
                    filtered.length > 0 &&
                    filtered.every((r) => selectedIds.includes(r.id))
                  }
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? filtered.map((r) => r.id) : [])
                  }
                />
              </th>
              <th>登录账号</th>
              <th>认证方式</th>
              <th>来源 IP / 区域</th>
              <th>客户端</th>
              <th>结果</th>
              <th>返回码</th>
              <th>时间</th>
              <th className="whitespace-nowrap">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(row.id)}
                    onChange={() =>
                      setSelectedIds((prev) =>
                        prev.includes(row.id)
                          ? prev.filter((x) => x !== row.id)
                          : [...prev, row.id],
                      )
                    }
                    aria-label={`勾选 ${row.id}`}
                  />
                </td>
                <td className="mono font-semibold">@{row.username}</td>
                <td>{row.authMethod}</td>
                <td>
                  <span className="mono block">{row.ip}</span>
                  <small className="text-[11px] text-[var(--text-muted)]">{row.location}</small>
                </td>
                <td>{row.osBrowser}</td>
                <td>
                  {row.status === 'success' ? (
                    <span className="status-chip ok">
                      <CheckCircle2 size={11} />
                      成功
                    </span>
                  ) : (
                    <span className="status-chip danger">
                      <XCircle size={11} />
                      失败
                    </span>
                  )}
                </td>
                <td className="mono text-[12px]">{row.reason}</td>
                <td>
                  <DateTimeMeta value={row.createdAt} secondary={row.traceId} />
                </td>
                <td className="whitespace-nowrap">
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setDetail(row)}
                    >
                      <Eye size={12} />
                      <span>详情</span>
                    </button>
                    {canWrite && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm text-[var(--danger)]"
                        onClick={() => {
                          setLogs((prev) => prev.filter((item) => item.id !== row.id));
                          setSelectedIds((prev) => prev.filter((id) => id !== row.id));
                          onToast('已删除登录日志', `${row.id} (@${row.username})`);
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

      <AppDrawer
        visible={detail !== null}
        title={detail ? `登录审计详情 · ${detail.id}` : ''}
        subtitle={detail ? `TraceID: ${detail.traceId}` : undefined}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div className="p-4">
            <dl className="kv-dl m-0">
              <dt>账号</dt>
              <dd className="mono">@{detail.username}</dd>
              <dt>来源地址</dt>
              <dd className="mono">
                {detail.ip} ({detail.location})
              </dd>
              <dt>终端</dt>
              <dd>{detail.osBrowser}</dd>
              <dt>认证链路</dt>
              <dd>{detail.authMethod}</dd>
              <dt>返回码</dt>
              <dd className="mono">{detail.reason}</dd>
            </dl>
          </div>
        )}
      </AppDrawer>
    </PageContainer>
  );
};

export default LoginLogListPage;
