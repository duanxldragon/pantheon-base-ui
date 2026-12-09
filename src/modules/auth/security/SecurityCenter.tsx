import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Laptop,
  LogOut,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  AppModal,
  AppTable,
  DateTimeMeta,
  GovernanceRailPanel,
  GovernanceRailSummary,
  GovernanceRailToggleButton,
  GovernanceSummaryBar,
  PageContainer,
  PageSplitLayout,
  PasswordInput,
  SecondaryVerifyModal,
  SensitiveText,
} from '../../../components';
import type { BaseView } from '../../../core/router/types';
import { usePublicSettings } from '../../../core/shellState';
import { useGovernanceRail } from '../../../hooks/usePermission';
import { useAuthStore } from '../../../store/useAuthStore';

interface PersonalSessionRow {
  id: string;
  device: string;
  osBrowser: string;
  ip: string;
  location: string;
  loginAt: string;
  lastActive: string;
  current: boolean;
}

const INITIAL_MY_SESSIONS: PersonalSessionRow[] = [
  {
    id: 'sess-current-91a4',
    device: '桌面工作站',
    osBrowser: 'Windows 11 · Edge 135',
    ip: '10.24.1.18',
    location: '内网办公区',
    loginAt: '2026-12-09 09:02:14',
    lastActive: '刚刚',
    current: true,
  },
  {
    id: 'sess-mac-38c2',
    device: '值班笔记本',
    osBrowser: 'macOS 15 · Chrome 135',
    ip: '10.24.8.64',
    location: 'VPN 专线',
    loginAt: '2026-12-08 21:40:09',
    lastActive: '18 分钟前',
    current: false,
  },
];

const OWN_LOGIN_LOGS = [
  { id: 'ol-1', time: '2026-12-09 09:02:14', ip: '10.24.1.18', client: 'Windows 11 · Edge 135', mfa: 'Password + TOTP', result: '成功' },
  { id: 'ol-2', time: '2026-12-09 07:19:30', ip: '172.18.99.203', client: 'macOS 15 · Safari', mfa: 'Password + TOTP', result: '口令偏移重试' },
  { id: 'ol-3', time: '2026-12-08 21:40:09', ip: '10.24.8.64', client: 'macOS 15 · Chrome 135', mfa: 'Password + TOTP', result: '成功' },
];

export interface SecurityCenterProps {
  onView: (v: BaseView) => void;
  onToast: (title: string, desc: string) => void;
}

export const SecurityCenter: React.FC<SecurityCenterProps> = ({ onView, onToast }) => {
  const { userInfo, updateUser } = useAuthStore();
  const publicSettings = usePublicSettings();
  const rail = useGovernanceRail(true);

  const [sessions, setSessions] = useState<PersonalSessionRow[]>(INITIAL_MY_SESSIONS);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState<string | null>(null);

  const [verifyIntent, setVerifyIntent] = useState<
    null | 'toggleMfa' | 'regenRecovery' | 'changePassword' | 'revokeOthers'
  >(null);
  const [mfaModalOpen, setMfaModalOpen] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryBatch, setRecoveryBatch] = useState(1);

  const otherSessionCount = sessions.filter((s) => !s.current).length;

  const handlePasswordPrecheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPwd || !newPwd || !confirmPwd) {
      setPwdError('请完整填写当前密码、新密码与确认密码');
      return;
    }
    if (newPwd.length < publicSettings.passwordMinLength) {
      setPwdError(`新密码长度至少 ${publicSettings.passwordMinLength} 位`);
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError('两次输入的新密码不一致');
      return;
    }
    setPwdError(null);
    setVerifyIntent('changePassword');
  };

  const handleSecondaryVerified = () => {
    const action = verifyIntent;
    setVerifyIntent(null);
    if (action === 'toggleMfa') {
      if (userInfo.mfaEnabled) {
        updateUser({ mfaEnabled: false });
        onToast('已解绑 MFA', '建议尽快重新绑定');
      } else {
        setMfaModalOpen(true);
      }
      return;
    }
    if (action === 'regenRecovery') {
      setRecoveryBatch((b) => b + 1);
      setRecoveryOpen(true);
      onToast('已重新生成恢复码', '旧恢复码已立即失效');
      return;
    }
    if (action === 'changePassword') {
      setOldPwd('');
      setNewPwd('');
      setConfirmPwd('');
      onToast('登录密码已更新', '其他旧刷新令牌已标记重验');
      return;
    }
    if (action === 'revokeOthers') {
      setSessions((prev) => prev.filter((s) => s.current));
      onToast('已下线其他设备', '仅保留当前窗口');
    }
  };

  const recoveryCodes = [
    `PNTH-${1040 + recoveryBatch}-88A2`,
    `PNTH-${2090 + recoveryBatch}-39C7`,
    `PNTH-${4180 + recoveryBatch}-71F4`,
    `PNTH-${6320 + recoveryBatch}-15D9`,
    `PNTH-${8470 + recoveryBatch}-62E1`,
    `PNTH-${9510 + recoveryBatch}-44B8`,
  ];

  return (
    <PageContainer
      title="账户安全中心 (/auth/security)"
      description="对齐 pantheon-base SecurityCenter：TOTP 双因素认证、应急恢复码、密码策略修改、个人活跃设备与本人登录审计。"
      actions={
        <>
          <button type="button" className="btn" onClick={() => onView('loginLogs')}>
            全局登录日志
          </button>
          <GovernanceRailToggleButton
            expanded={rail.expanded}
            onToggle={rail.toggle}
            label="安全策略"
          />
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          {
            label: 'TOTP 多因子',
            value: userInfo.mfaEnabled ? '已保护' : '未绑定',
            tone: userInfo.mfaEnabled ? 'ok' : 'warn',
          },
          { label: '本人活跃会话', value: sessions.length },
          { label: '密码最小长度', value: `${publicSettings.passwordMinLength} 位`, tone: 'ok' },
          { label: '二次验证 TTL', value: '5 分钟' },
        ]}
      />

      <PageSplitLayout
        railWidth={310}
        railCollapsed={!rail.expanded}
        rail={
          <GovernanceRailPanel title="当前生效安全策略" onClose={rail.close}>
            <GovernanceRailSummary
              items={[
                {
                  label: '管理员强制 MFA',
                  value: publicSettings.mfaEnforcedForAdmin ? '强制' : '推荐',
                },
                {
                  label: '会话空闲锁定',
                  value: `${publicSettings.sessionIdleMinutes} 分钟`,
                },
                { label: '防爆破锁定阈值', value: '5 次 / 15m' },
                { label: '高危二次核验', value: 'X-Operation-Token' },
                {
                  label: '审计保留周期',
                  value: `${publicSettings.auditRetentionDays} 天`,
                },
              ]}
            />
          </GovernanceRailPanel>
        }
      >
        <div className="flex flex-col gap-3.5">
          {/* 1. MFA */}
          <section className="panel p-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded grid place-items-center shrink-0 ${
                    userInfo.mfaEnabled
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  <Smartphone size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-[14px] text-[var(--text-primary)]">
                      TOTP 多因子认证
                    </strong>
                    <span className={`status-chip ${userInfo.mfaEnabled ? 'ok' : 'warn'}`}>
                      {userInfo.mfaEnabled ? '已绑定' : '未绑定'}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-[12px] text-[var(--text-muted)]">
                    <span>@{userInfo.username}</span>
                    <SensitiveText value="" writeOnly label="种子已加密托管" />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {userInfo.mfaEnabled && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setVerifyIntent('regenRecovery')}
                  >
                    <RefreshCw size={12} />
                    <span>重置应急恢复码</span>
                  </button>
                )}
                <button
                  type="button"
                  className={`btn btn-sm ${
                    userInfo.mfaEnabled ? 'btn-danger' : 'btn-primary'
                  }`}
                  onClick={() => setVerifyIntent('toggleMfa')}
                >
                  <QrCode size={12} />
                  <span>{userInfo.mfaEnabled ? '解绑 MFA' : '扫码绑定 MFA'}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 2. 修改密码 */}
          <section className="panel p-4">
            <div className="flex items-center gap-2 mb-3">
              <KeyRound size={15} className="text-[var(--primary)]" />
              <strong className="text-[13.5px]">修改登录密码</strong>
            </div>
            <form
              onSubmit={handlePasswordPrecheck}
              className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
            >
              <label className="form-field m-0">
                <span>当前密码 *</span>
                <PasswordInput value={oldPwd} onChange={setOldPwd} placeholder="当前密码" />
              </label>
              <label className="form-field m-0">
                <span>新密码 (≥{publicSettings.passwordMinLength}位) *</span>
                <PasswordInput
                  value={newPwd}
                  onChange={setNewPwd}
                  autoComplete="new-password"
                  placeholder="新密码"
                />
              </label>
              <label className="form-field m-0">
                <span>确认新密码 *</span>
                <PasswordInput
                  value={confirmPwd}
                  onChange={setConfirmPwd}
                  autoComplete="new-password"
                  placeholder="再次输入"
                />
              </label>
              <button type="submit" className="btn btn-primary">
                <ShieldCheck size={13} />
                <span>核验并更新</span>
              </button>
              {pwdError && (
                <p className="md:col-span-4 text-[12px] text-[var(--danger)] m-0">
                  {pwdError}
                </p>
              )}
            </form>
          </section>

          {/* 3. 本人在线设备 */}
          <section className="panel">
            <div className="card-head">
              <div className="card-head-title">
                <strong>我的在线会话</strong>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                disabled={otherSessionCount === 0}
                onClick={() => setVerifyIntent('revokeOthers')}
              >
                <LogOut size={12} />
                <span>下线其他设备 ({otherSessionCount})</span>
              </button>
            </div>
            <AppTable>
              <thead>
                <tr>
                  <th>设备</th>
                  <th>系统与浏览器</th>
                  <th>来源 IP</th>
                  <th>登录时间</th>
                  <th>最近活跃</th>
                  <th className="text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
                        <Laptop size={13} className="text-[var(--primary)]" />
                        {s.device}
                        {s.current && <span className="status-chip ok">当前</span>}
                      </span>
                    </td>
                    <td>{s.osBrowser}</td>
                    <td className="mono">{s.ip}</td>
                    <td>
                      <DateTimeMeta value={s.loginAt} />
                    </td>
                    <td>{s.lastActive}</td>
                    <td className="text-right">
                      {!s.current && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm text-[var(--danger)]"
                          onClick={() => {
                            setSessions((prev) => prev.filter((item) => item.id !== s.id));
                            onToast('会话已下线', s.ip);
                          }}
                        >
                          下线
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </AppTable>
          </section>

          {/* 4. 本人最近登录记录 (对齐 pantheon-base getOwnLoginLogs) */}
          <section className="panel">
            <div className="card-head">
              <div className="card-head-title">
                <strong>我的最近登录记录</strong>
              </div>
            </div>
            <AppTable>
              <thead>
                <tr>
                  <th>登录时间</th>
                  <th>来源 IP</th>
                  <th>客户端</th>
                  <th>认证链路</th>
                  <th>结果</th>
                </tr>
              </thead>
              <tbody>
                {OWN_LOGIN_LOGS.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <DateTimeMeta value={row.time} />
                    </td>
                    <td className="mono">{row.ip}</td>
                    <td>{row.client}</td>
                    <td>{row.mfa}</td>
                    <td>
                      <span
                        className={`status-chip ${
                          row.result === '成功' ? 'ok' : 'warn'
                        }`}
                      >
                        {row.result}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </AppTable>
          </section>
        </div>
      </PageSplitLayout>

      <SecondaryVerifyModal
        visible={verifyIntent !== null}
        actionTitle={
          verifyIntent === 'toggleMfa'
            ? userInfo.mfaEnabled
              ? '解绑 TOTP MFA'
              : '绑定 TOTP MFA'
            : verifyIntent === 'regenRecovery'
              ? '重新签发一次性 MFA 应急恢复码'
              : verifyIntent === 'changePassword'
                ? '更新账户密码'
                : '批量下线其他全部会话'
        }
        targetDescription={`账号：@${userInfo.username}`}
        onCancel={() => setVerifyIntent(null)}
        onVerified={handleSecondaryVerified}
      />

      <AppModal
        visible={mfaModalOpen}
        size="sm"
        title="扫码绑定 TOTP 验证器"
        onCancel={() => setMfaModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setMfaModalOpen(false)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                updateUser({ mfaEnabled: true });
                setTotpCode('');
                setMfaModalOpen(false);
                onToast('MFA 已启用', '下次登录起要求校验 6 位动态口令');
              }}
            >
              <CheckCircle2 size={13} />
              <span>完成绑定</span>
            </button>
          </>
        }
      >
        <div className="flex flex-col items-center gap-3">
          <div className="p-4 rounded border border-[var(--border)] bg-[var(--surface-subtle)]">
            <QrCode size={104} />
          </div>
          <label className="form-field w-full m-0">
            <span>6 位动态验证码 *</span>
            <input
              type="text"
              maxLength={6}
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
              placeholder="482910"
              className="w-full h-9 px-3 rounded border border-[var(--border)] mono text-center tracking-widest"
            />
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={recoveryOpen}
        size="sm"
        title="一次性 MFA 应急恢复码"
        onCancel={() => setRecoveryOpen(false)}
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setRecoveryOpen(false)}
          >
            我已安全离线备份
          </button>
        }
      >
        <div className="flex flex-col gap-2.5">
          <div className="insight-box m-0 flex items-center gap-2">
            <ShieldAlert size={14} className="text-amber-600 shrink-0" />
            <span className="text-[12px]">每个恢复码仅可使用一次，请离线妥善保存。</span>
          </div>
          <div className="grid grid-cols-2 gap-2 p-2.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)]">
            {recoveryCodes.map((code) => (
              <code
                key={code}
                className="mono text-[12px] py-1.5 px-2 rounded bg-[var(--surface)] border border-[var(--border-subtle)] text-center font-semibold"
              >
                {code}
              </code>
            ))}
          </div>
        </div>
      </AppModal>
    </PageContainer>
  );
};

export default SecurityCenter;
