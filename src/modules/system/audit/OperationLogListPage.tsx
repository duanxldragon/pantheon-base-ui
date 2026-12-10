import React, { useMemo, useState } from 'react';
import { Download, Eye, Trash2 } from 'lucide-react';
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

interface OperationLogRow {
  id: string;
  module: string;
  action: string;
  method: 'POST' | 'PUT' | 'DELETE';
  path: string;
  operator: string;
  ip: string;
  statusCode: number;
  latencyMs: number;
  traceId: string;
  createdAt: string;
  requestSanitized: string;
  responseSanitized: string;
}

const INITIAL_OPERATION_LOGS: OperationLogRow[] = [
  {
    id: 'op-8841',
    module: 'system/role',
    action: '变更角色授权矩阵',
    method: 'PUT',
    path: '/api/v1/system/roles/role_release_eng/permissions',
    operator: 'admin',
    ip: '10.24.1.18',
    statusCode: 200,
    latencyMs: 28,
    traceId: 'tr-op-91c204a8',
    createdAt: '2026-12-09 10:12:41',
    requestSanitized: '{"roleCode":"role_release_eng","added":["system:dict:list"],"removed":[]}',
    responseSanitized: '{"code":0,"message":"ok","affectedMembers":18}',
  },
  {
    id: 'op-8840',
    module: 'system/user',
    action: '重置用户登录密码',
    method: 'POST',
    path: '/api/v1/system/users/115/reset-password',
    operator: 'admin',
    ip: '10.24.1.18',
    statusCode: 200,
    latencyMs: 41,
    traceId: 'tr-op-88f19b02',
    createdAt: '2026-12-09 09:48:15',
    requestSanitized: '{"userId":115,"newPassword":"[REDACTED]","forceResetOnNextLogin":true}',
    responseSanitized: '{"code":0,"message":"ok"}',
  },
  {
    id: 'op-8839',
    module: 'system/setting',
    action: '轮换分组加密参数',
    method: 'PUT',
    path: '/api/v1/system/settings/group/security',
    operator: 'admin',
    ip: '10.24.1.18',
    statusCode: 200,
    latencyMs: 19,
    traceId: 'tr-op-73d08e51',
    createdAt: '2026-12-09 09:20:03',
    requestSanitized: '{"passwordMinLength":10,"totpHmacKey":"[REDACTED]"}',
    responseSanitized: '{"code":0,"keyVersion":"v2"}',
  },
  {
    id: 'op-8838',
    module: 'system/role',
    action: '越权修改角色被拦截',
    method: 'PUT',
    path: '/api/v1/system/roles/admin/permissions',
    operator: 'sec_auditor',
    ip: '10.24.3.90',
    statusCode: 403,
    latencyMs: 6,
    traceId: 'tr-op-65a44d19',
    createdAt: '2026-12-09 09:14:26',
    requestSanitized: '{"roleCode":"admin"}',
    responseSanitized: '{"code":403,"message":"ERR_PERMISSION_DENIED: system:role:update"}',
  },
  {
    id: 'op-8837',
    module: 'lowcode/dynamicmodule',
    action: '修复动态模块注册表',
    method: 'POST',
    path: '/api/v1/lowcode/modules/repair-registries',
    operator: 'admin',
    ip: '10.24.1.18',
    statusCode: 200,
    latencyMs: 64,
    traceId: 'tr-op-54b82c77',
    createdAt: '2026-12-09 08:35:50',
    requestSanitized: '{"dryRun":false}',
    responseSanitized: '{"code":0,"repairedMenus":0,"repairedPermissions":0}',
  },
];

export interface OperationLogListPageProps {
  onToast: (title: string, desc: string) => void;
}

export const OperationLogListPage: React.FC<OperationLogListPageProps> = ({
  onToast,
}) => {
  const settings = usePublicSettings();
  const { canWrite } = usePermission();

  const [logs, setLogs] = useState<OperationLogRow[]>(INITIAL_OPERATION_LOGS);
  const [expiredArchiveCount, setExpiredArchiveCount] = useState(46);
  const [query, setQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detail, setDetail] = useState<OperationLogRow | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((r) => {
      if (methodFilter !== 'all' && r.method !== methodFilter) return false;
      if (!q) return true;
      return (
        r.module.toLowerCase().includes(q) ||
        r.action.toLowerCase().includes(q) ||
        r.operator.toLowerCase().includes(q) ||
        r.path.toLowerCase().includes(q) ||
        r.traceId.toLowerCase().includes(q)
      );
    });
  }, [logs, query, methodFilter]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <PageContainer
      title="操作审计日志"
      description="记录全平台写操作请求与响应摘要，所有密码、密钥与令牌字段均自动脱敏。"
      actions={
        <button
          type="button"
          className="btn"
          onClick={() =>
            onToast('已导出审计流水 CSV', `共导出 ${filtered.length} 条脱敏审计记录`)
          }
        >
          <Download size={13} />
          <span>导出 CSV</span>
        </button>
      }
    >
      <GovernanceCleanupBar
        resourceLabel="操作审计"
        retentionDays={settings.auditRetentionDays}
        expiredCount={expiredArchiveCount}
        onCleanup={(days) => {
          if (!canWrite) {
            onToast('只读审计视角拦截', '当前角色无归档清理写权限');
            return;
          }
          setExpiredArchiveCount(0);
          onToast(
            '超期审计归档清理完成',
            `已清理超过 ${days} 天的历史归档分片`,
          );
        }}
      />

      <div className="card p-3 flex flex-wrap items-center gap-2">
        <SearchToolbar
          query={query}
          onQueryChange={setQuery}
          placeholder="搜索模块、动作、账号、接口路径或 TraceID..."
        />
        <select
          className="select"
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
        >
          <option value="all">全部方法</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="DELETE">DELETE</option>
        </select>
      </div>

      <TableBatchActionBar
        selectedCount={selectedIds.length}
        totalCount={filtered.length}
        onClear={() => setSelectedIds([])}
        actions={
          <>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                onToast('已导出所选审计记录', `共 ${selectedIds.length} 条`)
              }
            >
              <Download size={12} />
              <span>导出所选</span>
            </button>
            <button
              type="button"
              className="btn btn-sm text-[var(--danger)]"
              disabled={!canWrite}
              onClick={() => {
                setLogs((prev) => prev.filter((r) => !selectedIds.includes(r.id)));
                onToast('已删除所选审计记录', `共清理 ${selectedIds.length} 条`);
                setSelectedIds([]);
              }}
            >
              <Trash2 size={12} />
              <span>批量删除</span>
            </button>
          </>
        }
      />

      <div className="card">
        <AppTable
          data={filtered}
          rowKey={(r) => r.id}
          columns={[
            {
              key: 'select',
              title: '',
              width: '36px',
              render: (r) => (
                <input
                  type="checkbox"
                  checked={selectedIds.includes(r.id)}
                  onChange={() => toggleSelect(r.id)}
                />
              ),
            },
            {
              key: 'moduleAction',
              title: '模块 / 操作动作',
              render: (r) => (
                <div>
                  <div className="text-[12px] font-medium text-[var(--ink)]">
                    {r.action}
                  </div>
                  <div className="mono text-[11px] text-[var(--muted-2)]">
                    {r.module}
                  </div>
                </div>
              ),
            },
            {
              key: 'endpoint',
              title: 'HTTP 接口',
              render: (r) => (
                <div className="flex items-center gap-1.5">
                  <span
                    className={`badge mono ${
                      r.method === 'DELETE'
                        ? 'badge-danger'
                        : r.method === 'PUT'
                          ? 'badge-warning'
                          : 'badge-info'
                    }`}
                  >
                    {r.method}
                  </span>
                  <span className="mono truncate text-[12px] text-[var(--ink-2)]">
                    {r.path}
                  </span>
                </div>
              ),
            },
            {
              key: 'operator',
              title: '操作人 / IP',
              width: '150px',
              render: (r) => (
                <div className="mono text-[12px]">
                  <div>@{r.operator}</div>
                  <div className="text-[11px] text-[var(--muted-2)]">{r.ip}</div>
                </div>
              ),
            },
            {
              key: 'status',
              title: '状态 / 耗时',
              width: '125px',
              render: (r) => (
                <div className="flex items-center gap-1.5">
                  <span
                    className={`badge mono ${
                      r.statusCode === 200 ? 'badge-success' : 'badge-danger'
                    }`}
                  >
                    {r.statusCode}
                  </span>
                  <span className="mono text-[11px] text-[var(--muted-2)]">
                    {r.latencyMs}ms
                  </span>
                </div>
              ),
            },
            {
              key: 'createdAt',
              title: '操作时间',
              width: '165px',
              render: (r) => <DateTimeMeta value={r.createdAt} />,
            },
            {
              key: 'detail',
              title: '操作',
              width: '150px',
              render: (r) => (
                <div className="table-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setDetail(r)}
                  >
                    <Eye size={12} />
                    <span>详情</span>
                  </button>
                  {canWrite && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm text-[var(--danger)]"
                      onClick={() => {
                        setLogs((prev) => prev.filter((item) => item.id !== r.id));
                        setSelectedIds((prev) => prev.filter((id) => id !== r.id));
                        onToast('已删除审计流水', r.id);
                      }}
                    >
                      <Trash2 size={12} />
                      <span>删除</span>
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      <AppDrawer
        open={Boolean(detail)}
        title={detail ? `审计报文详情 · ${detail.action}` : '审计报文详情'}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div className="space-y-3 text-[12px]">
            <div className="grid grid-cols-2 gap-2 rounded-[2px] border border-[var(--line)] bg-[var(--bg-subtle)] p-3">
              <div>
                <div className="text-[11px] text-[var(--muted-2)]">Trace ID</div>
                <div className="mono font-medium">{detail.traceId}</div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--muted-2)]">操作账号 / IP</div>
                <div className="mono">
                  @{detail.operator} ({detail.ip})
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-[11px] text-[var(--muted-2)]">请求端点</div>
                <div className="mono">
                  {detail.method} {detail.path}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1 font-semibold text-[var(--ink)]">
                脱敏请求载荷 (Request Body)
              </div>
              <pre className="mono overflow-x-auto rounded-[2px] border border-[var(--line)] bg-[var(--bg-subtle)] p-2.5 text-[11px]">
                {detail.requestSanitized}
              </pre>
            </div>

            <div>
              <div className="mb-1 font-semibold text-[var(--ink)]">
                响应摘要 (Response Body)
              </div>
              <pre className="mono overflow-x-auto rounded-[2px] border border-[var(--line)] bg-[var(--bg-subtle)] p-2.5 text-[11px]">
                {detail.responseSanitized}
              </pre>
            </div>
          </div>
        )}
      </AppDrawer>
    </PageContainer>
  );
};
