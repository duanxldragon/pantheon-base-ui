import React, { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw, RotateCcw, Save } from 'lucide-react';
import {
  AppTable,
  DateTimeMeta,
  PageContainer,
  PasswordInput,
} from '../../../components';
import {
  getDefaultSiteBrand,
  updatePublicSettings,
  usePublicSettings,
} from '../../../core/shellState';
import { usePermission } from '../../../hooks/usePermission';
import {
  RECENT_SETTING_AUDITS,
  SETTING_GROUPS,
  type SettingGroupKey,
} from './SettingOverviewPage';

export interface SettingGroupPageProps {
  groupKey: SettingGroupKey;
  onChangeGroup: (next: SettingGroupKey) => void;
  onBack: () => void;
  onToast: (title: string, desc: string) => void;
}

export const SettingGroupPage: React.FC<SettingGroupPageProps> = ({
  groupKey,
  onChangeGroup,
  onBack,
  onToast,
}) => {
  const settings = usePublicSettings();
  const { canWrite } = usePermission();

  const [siteName, setSiteName] = useState(settings.siteName);
  const [footerText, setFooterText] = useState(settings.footerText);
  const [enableTabBar, setEnableTabBar] = useState(settings.enableTabBar);
  const [passwordMinLength, setPasswordMinLength] = useState(settings.passwordMinLength);
  const [mfaEnforcedForAdmin, setMfaEnforcedForAdmin] = useState(settings.mfaEnforcedForAdmin);
  const [sessionIdleMinutes, setSessionIdleMinutes] = useState(settings.sessionIdleMinutes);
  const [tenantMode, setTenantMode] = useState<'multi' | 'single'>(settings.tenantMode);
  const [orgEnabled, setOrgEnabled] = useState(settings.orgEnabled);
  const [auditRetentionDays, setAuditRetentionDays] = useState(settings.auditRetentionDays);
  const [writeOnlySecret, setWriteOnlySecret] = useState('');

  useEffect(() => {
    setSiteName(settings.siteName);
    setFooterText(settings.footerText);
    setEnableTabBar(settings.enableTabBar);
    setPasswordMinLength(settings.passwordMinLength);
    setMfaEnforcedForAdmin(settings.mfaEnforcedForAdmin);
    setSessionIdleMinutes(settings.sessionIdleMinutes);
    setTenantMode(settings.tenantMode);
    setOrgEnabled(settings.orgEnabled);
    setAuditRetentionDays(settings.auditRetentionDays);
    setWriteOnlySecret('');
  }, [groupKey, settings]);

  const activeMeta =
    SETTING_GROUPS.find((g) => g.key === groupKey) ?? SETTING_GROUPS[0];
  const groupAudits = RECENT_SETTING_AUDITS.filter(
    (item) => item.groupKey === activeMeta.key,
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) {
      onToast('只读审计视角拦截', '当前角色缺少 system:setting:update 写权限');
      return;
    }
    updatePublicSettings({
      siteName: siteName.trim() || getDefaultSiteBrand().siteName,
      footerText: footerText.trim() || getDefaultSiteBrand().footerText,
      enableTabBar,
      passwordMinLength: Math.max(8, Math.min(32, Number(passwordMinLength) || 10)),
      mfaEnforcedForAdmin,
      sessionIdleMinutes: Math.max(5, Math.min(480, Number(sessionIdleMinutes) || 30)),
      tenantMode,
      orgEnabled,
      auditRetentionDays: Math.max(30, Math.min(730, Number(auditRetentionDays) || 180)),
    });
    const rotatedSecret = Boolean(writeOnlySecret.trim());
    setWriteOnlySecret('');
    onToast(
      `已保存「${activeMeta.title}」`,
      rotatedSecret
        ? '公开配置已实时同步至顶栏/多页签壳层，加密密钥已只写轮换（不回显明文）'
        : '配置项已实时同步至当前控制台壳层并写入参数审计流水',
    );
  };

  const handleResetDefaults = () => {
    const brand = getDefaultSiteBrand();
    updatePublicSettings({
      ...brand,
      enableTabBar: true,
      tenantMode: 'multi',
      orgEnabled: true,
      sessionIdleMinutes: 30,
      mfaEnforcedForAdmin: false,
      passwordMinLength: 10,
      auditRetentionDays: 180,
    });
    onToast('已恢复默认基线', `${activeMeta.codePrefix} 已重置为平台标准参数`);
  };

  return (
    <PageContainer
      title={`分组参数配置 · ${activeMeta.title} (/system/setting/${activeMeta.key})`}
      description="对齐 pantheon-base system/setting/SettingGroupPage 二级路由页：支持实时联动壳层状态与只写加密参数轮换。"
      actions={
        <>
          <button type="button" className="btn" onClick={onBack}>
            <ArrowLeft size={13} />
            <span>返回参数总览</span>
          </button>
          <button type="button" className="btn" onClick={handleResetDefaults}>
            <RotateCcw size={13} />
            <span>恢复默认基线</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              onToast('分组缓存已刷新', `${activeMeta.codePrefix} 缓存键已重新加载`)
            }
          >
            <RefreshCw size={13} />
            <span>刷新分组缓存</span>
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="card p-2 lg:col-span-3">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-2)]">
            参数分组切换
          </div>
          <div className="space-y-0.5">
            {SETTING_GROUPS.map((g) => {
              const active = g.key === activeMeta.key;
              return (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => onChangeGroup(g.key)}
                  className={`flex w-full items-center justify-between rounded-[2px] px-2.5 py-2 text-left text-[12px] transition-colors ${
                    active
                      ? 'bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
                      : 'text-[var(--ink-2)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <span className="truncate">{g.title}</span>
                  <span className="mono text-[11px] text-[var(--muted-2)]">
                    {g.totalItems}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 lg:col-span-9">
          <form onSubmit={handleSave} className="card p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  {activeMeta.title}
                </span>
                <span className="mono badge badge-info">{activeMeta.codePrefix}</span>
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!canWrite}
              >
                <Save size={13} />
                <span>保存分组参数</span>
              </button>
            </div>

            {activeMeta.key === 'site' && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[var(--ink-2)]">
                    站点名称 (<code className="mono">sys.site.name</code>)
                  </span>
                  <input
                    className="input w-full"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[var(--ink-2)]">
                    页脚版权标识 (<code className="mono">sys.site.footer_text</code>)
                  </span>
                  <input
                    className="input w-full"
                    value={footerText}
                    onChange={(e) => setFooterText(e.target.value)}
                  />
                </label>
                <label className="flex items-center justify-between rounded-[2px] border border-[var(--line)] px-3 py-2 md:col-span-2">
                  <div>
                    <div className="text-[12px] font-medium text-[var(--ink)]">
                      启用顶部多页签栏 (<code className="mono">sys.site.enable_tab_bar</code>)
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableTabBar}
                    onChange={(e) => setEnableTabBar(e.target.checked)}
                  />
                </label>
              </div>
            )}

            {activeMeta.key === 'security' && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[var(--ink-2)]">
                    密码最小长度 (<code className="mono">sys.security.password_min_length</code>)
                  </span>
                  <input
                    type="number"
                    min={8}
                    max={32}
                    className="input w-full"
                    value={passwordMinLength}
                    onChange={(e) => setPasswordMinLength(Number(e.target.value))}
                  />
                </label>
                <div className="block space-y-1">
                  <span className="text-[12px] font-medium text-[var(--ink-2)]">
                    TOTP 签发主密钥轮换 (<code className="mono">sys.security.totp_hmac_key</code> · 只写加密)
                  </span>
                  <PasswordInput
                    value={writeOnlySecret}
                    onChange={setWriteOnlySecret}
                    placeholder="已加密托管 [ENCRYPTED:v2]，留空保持不变"
                  />
                </div>
                <label className="flex items-center justify-between rounded-[2px] border border-[var(--line)] px-3 py-2 md:col-span-2">
                  <span className="text-[12px] font-medium text-[var(--ink)]">
                    高权限管理员登录强制校验 TOTP MFA (<code className="mono">sys.security.mfa_enforced_admin</code>)
                  </span>
                  <input
                    type="checkbox"
                    checked={mfaEnforcedForAdmin}
                    onChange={(e) => setMfaEnforcedForAdmin(e.target.checked)}
                  />
                </label>
              </div>
            )}

            {activeMeta.key === 'session' && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[var(--ink-2)]">
                    会话空闲超时分钟数 (<code className="mono">sys.session.idle_timeout_minutes</code>)
                  </span>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    className="input w-full"
                    value={sessionIdleMinutes}
                    onChange={(e) => setSessionIdleMinutes(Number(e.target.value))}
                  />
                </label>
                <div className="block space-y-1">
                  <span className="text-[12px] font-medium text-[var(--ink-2)]">
                    会话签名密钥 (<code className="mono">sys.session.jwt_signing_secret</code> · 只写加密)
                  </span>
                  <PasswordInput
                    value={writeOnlySecret}
                    onChange={setWriteOnlySecret}
                    placeholder="已加密托管 [ENCRYPTED:v3]，留空保持不变"
                  />
                </div>
              </div>
            )}

            {activeMeta.key === 'tenant' && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[var(--ink-2)]">
                    租户隔离运行模式 (<code className="mono">sys.tenant.mode</code>)
                  </span>
                  <select
                    className="select w-full"
                    value={tenantMode}
                    onChange={(e) =>
                      setTenantMode(e.target.value as 'multi' | 'single')
                    }
                  >
                    <option value="multi">多租户隔离模式 (显示顶栏租户视角切换器)</option>
                    <option value="single">单租户精简模式 (隐藏顶栏租户切换器)</option>
                  </select>
                </label>
                <label className="flex items-center justify-between rounded-[2px] border border-[var(--line)] px-3 py-2 self-end">
                  <span className="text-[12px] font-medium text-[var(--ink)]">
                    启用部门与岗位组织架构 (<code className="mono">sys.org.enabled</code>)
                  </span>
                  <input
                    type="checkbox"
                    checked={orgEnabled}
                    onChange={(e) => setOrgEnabled(e.target.checked)}
                  />
                </label>
              </div>
            )}

            {activeMeta.key === 'audit' && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[var(--ink-2)]">
                    审计与安全日志保留天数 (<code className="mono">sys.audit.retention_days</code>)
                  </span>
                  <input
                    type="number"
                    min={30}
                    max={730}
                    className="input w-full"
                    value={auditRetentionDays}
                    onChange={(e) => setAuditRetentionDays(Number(e.target.value))}
                  />
                </label>
                <div className="block space-y-1">
                  <span className="text-[12px] font-medium text-[var(--ink-2)]">
                    审计归档信封密钥 (<code className="mono">sys.audit.kms_envelope_key</code> · 只写加密)
                  </span>
                  <PasswordInput
                    value={writeOnlySecret}
                    onChange={setWriteOnlySecret}
                    placeholder="已加密托管 [ENCRYPTED:v2]，留空保持不变"
                  />
                </div>
              </div>
            )}
          </form>

          <div className="card">
            <div className="border-b border-[var(--line)] px-4 py-2.5 text-[13px] font-semibold text-[var(--ink)]">
              本组变更记录 ({groupAudits.length})
            </div>
            <AppTable
              data={groupAudits}
              rowKey={(r) => r.id}
              emptyText="当前分组暂无近期变更流水"
              columns={[
                {
                  key: 'paramKey',
                  title: '参数键',
                  render: (r) => <span className="mono text-[12px]">{r.paramKey}</span>,
                },
                {
                  key: 'diff',
                  title: '变更值',
                  render: (r) => (
                    <span className="mono text-[12px]">
                      {r.oldVal} → <strong>{r.newVal}</strong>
                    </span>
                  ),
                },
                {
                  key: 'operator',
                  title: '操作人',
                  width: '110px',
                  render: (r) => <span className="mono text-[12px]">@{r.operator}</span>,
                },
                {
                  key: 'updatedAt',
                  title: '时间',
                  width: '165px',
                  render: (r) => <DateTimeMeta value={r.updatedAt} />,
                },
              ]}
            />
          </div>
        </div>
      </div>
    </PageContainer>
  );
};
