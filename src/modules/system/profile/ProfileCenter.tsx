import React, { useState } from 'react';
import { Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { PageContainer } from '../../../components';
import type { BaseView } from '../../../core/router/types';
import { useAuthStore } from '../../../store/useAuthStore';

export interface ProfileCenterProps {
  operatorName: string;
  onUpdateOperatorName: (name: string) => void;
  onView: (v: BaseView) => void;
  onLockScreen: () => void;
  onToast: (title: string, desc: string) => void;
}

const ProfileCenter: React.FC<ProfileCenterProps> = ({
  operatorName,
  onUpdateOperatorName,
  onView,
  onLockScreen,
  onToast,
}) => {
  const { userInfo } = useAuthStore();
  const [nickname, setNickname] = useState(operatorName);
  const [email, setEmail] = useState(userInfo.email);
  const [phone, setPhone] = useState(userInfo.phone);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      onToast('校验失败', '显示名称不能为空');
      return;
    }
    onUpdateOperatorName(nickname.trim());
    onToast('个人资料已保存', '右上角账号信息与审计署名已更新');
  };

  return (
    <PageContainer
      title="个人中心 (/system/profile)"
      description="对齐 pantheon-base ProfileCenter：管理当前操作员基本资料、联系方式与快捷安全入口。"
      actions={
        <>
          <button type="button" className="btn" onClick={onLockScreen}>
            <Lock size={13} />
            <span>锁定屏幕</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onView('securityCenter')}
          >
            <ShieldCheck size={13} />
            <span>账户安全中心 (MFA)</span>
          </button>
        </>
      }
    >
      <div className="panel p-4 mb-3.5 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-full bg-[var(--primary)] text-white text-[18px] font-bold grid place-items-center shrink-0">
            {(nickname || 'A').slice(0, 1).toUpperCase()}
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <strong className="text-[15.5px] text-[var(--text-primary)]">
                {nickname || 'Administrator'}
              </strong>
              <span className="status-chip run">{userInfo.roleLabels[0]}</span>
              <span className={`status-chip ${userInfo.mfaEnabled ? 'ok' : 'warn'}`}>
                {userInfo.mfaEnabled ? 'MFA 已开启' : 'MFA 未绑定'}
              </span>
            </div>
            <div className="text-[12px] text-[var(--text-muted)] mt-0.5 mono">
              @{userInfo.username} · {userInfo.deptName}
            </div>
          </div>
        </div>

        <dl className="kv-dl m-0 min-w-[240px]">
          <dt>联系邮箱</dt>
          <dd>{email}</dd>
          <dt>联系电话</dt>
          <dd className="tabular">{phone}</dd>
        </dl>
      </div>

      <form className="panel p-4" onSubmit={handleSave}>
        <div className="panel-heading">
          <span>基本信息编辑</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <label className="form-field m-0">
            <span>登录用户名</span>
            <div className="search-input-wrap max-w-none w-full bg-[var(--surface-subtle)]">
              <User size={14} />
              <input type="text" value={userInfo.username} disabled />
            </div>
          </label>

          <label className="form-field m-0">
            <span>显示名称</span>
            <div className="search-input-wrap max-w-none w-full">
              <User size={14} />
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
            </div>
          </label>

          <label className="form-field m-0">
            <span>电子邮箱</span>
            <div className="search-input-wrap max-w-none w-full">
              <Mail size={14} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>

          <label className="form-field m-0">
            <span>联系电话</span>
            <div className="search-input-wrap max-w-none w-full">
              <Phone size={14} />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </label>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setNickname('Administrator');
              setEmail('ops-admin@pantheon.internal');
              setPhone('138-0013-8000');
            }}
          >
            恢复默认
          </button>
          <button type="submit" className="btn btn-primary">
            保存资料
          </button>
        </div>
      </form>
    </PageContainer>
  );
};

export default ProfileCenter;
