import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Clock,
  Edit3,
  FileSearch,
  Globe,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  AppModal,
  AppTable,
  DateTimeMeta,
  GovernanceSummaryBar,
  PageContainer,
} from '../../../components';
import {
  usePublicSettings,
  type PublicSiteSettings,
} from '../../../core/shellState';

export type SettingGroupKey = 'site' | 'security' | 'session' | 'tenant' | 'audit';

export interface SettingGroupMeta {
  key: SettingGroupKey;
  title: string;
  codePrefix: string;
  totalItems: number;
  publicItems: number;
  encryptedItems: number;
  summary: (s: PublicSiteSettings) => string;
}

export const SETTING_GROUPS: SettingGroupMeta[] = [
  {
    key: 'site',
    title: '站点品牌与壳层布局',
    codePrefix: 'sys.site.*',
    totalItems: 6,
    publicItems: 5,
    encryptedItems: 0,
    summary: (s) =>
      `${s.siteName} · 多页签栏 ${s.enableTabBar ? '开启' : '关闭'}`,
  },
  {
    key: 'security',
    title: '密码复杂度与 MFA 策略',
    codePrefix: 'sys.security.*',
    totalItems: 6,
    publicItems: 2,
    encryptedItems: 2,
    summary: (s) =>
      `最小密码 ${s.passwordMinLength} 位 · 管理员强制 MFA ${s.mfaEnforcedForAdmin ? '开启' : '按需'}`,
  },
  {
    key: 'session',
    title: '会话空闲超时与锁屏',
    codePrefix: 'sys.session.*',
    totalItems: 4,
    publicItems: 1,
    encryptedItems: 1,
    summary: (s) => `空闲超时 ${s.sessionIdleMinutes} 分钟 · 单用户最大并发 5 会话`,
  },
  {
    key: 'tenant',
    title: '多租户与组织架构开关',
    codePrefix: 'sys.tenant.*',
    totalItems: 4,
    publicItems: 1,
    encryptedItems: 0,
    summary: (s) =>
      `${s.tenantMode === 'multi' ? '多租户隔离模式' : '单租户模式'} · 组织部门 ${s.orgEnabled ? '启用' : '隐藏'}`,
  },
  {
    key: 'audit',
    title: '审计留存与加密托管密钥',
    codePrefix: 'sys.audit.*',
    totalItems: 4,
    publicItems: 0,
    encryptedItems: 1,
    summary: (s) => `审计归档保留 ${s.auditRetentionDays} 天 · 敏感字段自动脱敏`,
  },
];

interface SettingAuditRecord {
  id: string;
  groupKey: SettingGroupKey;
  paramKey: string;
  oldVal: string;
  newVal: string;
  operator: string;
  updatedAt: string;
}

export const RECENT_SETTING_AUDITS: SettingAuditRecord[] = [
  {
    id: 'sa-101',
    groupKey: 'site',
    paramKey: 'sys.site.enable_tab_bar',
    oldVal: 'false',
    newVal: 'true',
    operator: 'admin',
    updatedAt: '2026-12-09 09:12:04',
  },
  {
    id: 'sa-102',
    groupKey: 'security',
    paramKey: 'sys.security.password_min_length',
    oldVal: '8',
    newVal: '10',
    operator: 'admin',
    updatedAt: '2026-12-08 17:40:18',
  },
  {
    id: 'sa-103',
    groupKey: 'audit',
    paramKey: 'sys.audit.kms_envelope_key',
    oldVal: '[ENCRYPTED:v1]',
    newVal: '[ENCRYPTED:v2]',
    operator: 'admin',
    updatedAt: '2026-12-07 11:05:52',
  },
  {
    id: 'sa-104',
    groupKey: 'session',
    paramKey: 'sys.session.idle_timeout_minutes',
    oldVal: '60',
    newVal: '30',
    operator: 'sec_auditor',
    updatedAt: '2026-12-05 15:22:10',
  },
];

const GROUP_ICONS: Record<SettingGroupKey, React.ReactNode> = {
  site: <Globe size={15} className="text-[var(--primary)]" />,
  security: <Lock size={15} className="text-[var(--primary)]" />,
  session: <Clock size={15} className="text-[var(--primary)]" />,
  tenant: <Building2 size={15} className="text-[var(--primary)]" />,
  audit: <FileSearch size={15} className="text-[var(--primary)]" />,
};

export interface SettingOverviewPageProps {
  onOpenGroup: (groupKey: SettingGroupKey) => void;
  onToast: (title: string, desc: string) => void;
}

export const SettingOverviewPage: React.FC<SettingOverviewPageProps> = ({
  onOpenGroup,
  onToast,
}) => {
  const settings = usePublicSettings();
  const [audits, setAudits] = useState<SettingAuditRecord[]>(RECENT_SETTING_AUDITS);
  const [addOpen, setAddOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<SettingAuditRecord | null>(null);
  const [paramGroup, setParamGroup] = useState<SettingGroupKey>('site');
  const [paramKey, setParamKey] = useState('');
  const [paramVal, setParamVal] = useState('');

  return (
    <PageContainer
      title="系统参数设置"
      description="按领域分组管理站点品牌、认证安全策略、会话超时与审计保留期，点击任意分组进入明细配置。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() =>
              onToast('参数缓存已刷新', 'Redis sys:setting:* 与前端公开配置快照已同步')
            }
          >
            <RefreshCw size={13} />
            <span>刷新配置缓存</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setParamKey('');
              setParamVal('');
              setAddOpen(true);
            }}
          >
            <Plus size={13} />
            <span>新增参数项</span>
          </button>
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '总配置项', value: '24 项' },
          { label: '公开壳层配置', value: '9 项', tone: 'ok' },
          { label: '加密只写配置', value: '4 项' },
          { label: '基线风险漂移', value: '0 项', tone: 'ok' },
        ]}
      />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {SETTING_GROUPS.map((group) => (
          <div
            key={group.key}
            role="button"
            tabIndex={0}
            onClick={() => onOpenGroup(group.key)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenGroup(group.key);
              }
            }}
            className="card group cursor-pointer p-4 transition-colors hover:border-[var(--primary)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] bg-[var(--primary-soft)]">
                  {GROUP_ICONS[group.key]}
                </span>
                <div>
                  <div className="text-[13px] font-semibold text-[var(--ink)] group-hover:text-[var(--primary)]">
                    {group.title}
                  </div>
                  <div className="mono text-[11px] text-[var(--muted-2)]">
                    {group.codePrefix}
                  </div>
                </div>
              </div>
              <ArrowRight
                size={14}
                className="text-[var(--muted-2)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--primary)]"
              />
            </div>

            <div className="mt-3 rounded-[2px] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-[12px] text-[var(--muted)]">
              {group.summary(settings)}
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--muted-2)]">
              <div className="flex items-center gap-2">
                <span>共 {group.totalItems} 项</span>
                {group.publicItems > 0 && (
                  <span className="badge badge-info">公开 {group.publicItems}</span>
                )}
                {group.encryptedItems > 0 && (
                  <span className="badge badge-neutral">加密 {group.encryptedItems}</span>
                )}
              </div>
              <span className="font-medium text-[var(--primary)]">进入配置</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5">
          <span className="text-[13px] font-semibold text-[var(--ink)]">
            最近参数变更记录
          </span>
          <span className="mono text-[11px] text-[var(--muted-2)]">
            加密值自动以版本号掩码审计
          </span>
        </div>
        <AppTable
          data={audits}
          rowKey={(r) => r.id}
          columns={[
            {
              key: 'paramKey',
              title: '参数键',
              render: (r) => (
                <button
                  type="button"
                  className="mono text-[13px] font-medium text-[var(--primary)] hover:underline"
                  onClick={() => onOpenGroup(r.groupKey)}
                >
                  {r.paramKey}
                </button>
              ),
            },
            {
              key: 'groupKey',
              title: '所属分组',
              width: '120px',
              render: (r) => <span className="badge badge-neutral">{r.groupKey}</span>,
            },
            {
              key: 'diff',
              title: '当前生效值 / 变更',
              render: (r) => (
                <span className="mono text-[13px]">
                  <span className="text-[var(--muted-2)]">{r.oldVal}</span>
                  <span className="mx-1.5 text-[var(--muted-2)]">→</span>
                  <span className="font-medium text-[var(--ink)]">{r.newVal}</span>
                </span>
              ),
            },
            {
              key: 'operator',
              title: '操作人',
              width: '120px',
              render: (r) => <span className="mono text-[13px]">@{r.operator}</span>,
            },
            {
              key: 'updatedAt',
              title: '变更时间',
              width: '165px',
              render: (r) => <DateTimeMeta value={r.updatedAt} />,
            },
            {
              key: 'actions',
              title: '操作',
              width: '190px',
              render: (r) => (
                <div className="table-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setEditRecord({ ...r })}
                  >
                    <Edit3 size={12} />
                    <span>编辑</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onOpenGroup(r.groupKey)}
                  >
                    <span>分组配置</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm text-[var(--danger)]"
                    onClick={() => {
                      setAudits((prev) => prev.filter((item) => item.id !== r.id));
                      onToast('已删除自定义参数项', r.paramKey);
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

      <AppModal
        visible={addOpen}
        size="sm"
        title="新增系统参数项"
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
                if (!paramKey.trim() || !paramVal.trim()) return;
                setAudits((prev) => [
                  {
                    id: `sa-${Date.now()}`,
                    groupKey: paramGroup,
                    paramKey: paramKey.trim(),
                    oldVal: '(新增)',
                    newVal: paramVal.trim(),
                    operator: 'admin',
                    updatedAt: '2026-12-10 10:08:00',
                  },
                  ...prev,
                ]);
                onToast('已新增系统参数', `${paramKey.trim()} = ${paramVal.trim()}`);
                setAddOpen(false);
              }}
            >
              保存参数
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>所属领域分组</span>
            <select
              value={paramGroup}
              onChange={(e) => setParamGroup(e.target.value as SettingGroupKey)}
            >
              {SETTING_GROUPS.map((g) => (
                <option key={g.key} value={g.key}>
                  {g.title} ({g.codePrefix})
                </option>
              ))}
            </select>
          </label>
          <label className="form-field m-0">
            <span>参数键 (Key) *</span>
            <input
              type="text"
              className="mono"
              value={paramKey}
              onChange={(e) => setParamKey(e.target.value)}
              placeholder="sys.site.support_contact"
            />
          </label>
          <label className="form-field m-0">
            <span>参数值 (Value) *</span>
            <input
              type="text"
              value={paramVal}
              onChange={(e) => setParamVal(e.target.value)}
              placeholder="sre-support@pantheon.internal"
            />
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={editRecord !== null}
        size="sm"
        title={editRecord ? `修改参数值 · ${editRecord.paramKey}` : ''}
        onCancel={() => setEditRecord(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setEditRecord(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!editRecord || !editRecord.newVal.trim()) return;
                setAudits((prev) =>
                  prev.map((item) =>
                    item.id === editRecord.id
                      ? { ...editRecord, updatedAt: '刚刚' }
                      : item,
                  ),
                );
                onToast('参数值已更新', `${editRecord.paramKey} → ${editRecord.newVal}`);
                setEditRecord(null);
              }}
            >
              保存修改
            </button>
          </>
        }
      >
        {editRecord && (
          <div className="flex flex-col gap-3">
            <label className="form-field m-0">
              <span>参数键</span>
              <input type="text" className="mono" value={editRecord.paramKey} disabled />
            </label>
            <label className="form-field m-0">
              <span>参数新值 *</span>
              <input
                type="text"
                className="mono"
                value={editRecord.newVal}
                onChange={(e) =>
                  setEditRecord({ ...editRecord, newVal: e.target.value })
                }
              />
            </label>
          </div>
        )}
      </AppModal>
    </PageContainer>
  );
};
