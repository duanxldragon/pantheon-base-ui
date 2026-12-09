import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import AppModal from '../patterns/modals/AppModal';
import PasswordInput from '../patterns/forms/PasswordInput';

export interface SecondaryVerifyModalProps {
  visible: boolean;
  actionTitle: string;
  targetDescription?: string;
  onCancel: () => void;
  onVerified: () => void;
}

const SecondaryVerifyModal: React.FC<SecondaryVerifyModalProps> = ({
  visible,
  actionTitle,
  targetDescription,
  onCancel,
  onVerified,
}) => {
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const handleConfirm = () => {
    if (!password.trim()) {
      setErr('请输入当前操作员登录密码完成高危操作二次核身（演示可输入任意非空密码）');
      return;
    }
    setPassword('');
    setErr(null);
    onVerified();
  };

  return (
    <AppModal
      visible={visible}
      size="sm"
      title="高危变更二次身份核验"
      subtitle="继承 Pantheon Base 二次验证令牌契约 (/auth/security/verify-password)"
      onCancel={() => {
        setPassword('');
        setErr(null);
        onCancel();
      }}
      footer={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setPassword('');
              setErr(null);
              onCancel();
            }}
          >
            取消
          </button>
          <button type="button" className="btn btn-primary" onClick={handleConfirm}>
            <ShieldCheck size={14} />
            <span>核验通过并继续执行</span>
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="insight-box mb-0 flex items-start gap-2">
          <ShieldAlert size={16} className="text-[#b54708] shrink-0 mt-0.5" />
          <div className="text-[12.5px]">
            <strong>受保护操作：{actionTitle}</strong>
            {targetDescription && <p className="m-0 mt-0.5">{targetDescription}</p>}
          </div>
        </div>

        <label className="form-field m-0">
          <span>当前操作员密码 *</span>
          <PasswordInput
            autoFocus
            value={password}
            onChange={(v) => {
              setPassword(v);
              setErr(null);
            }}
            placeholder="输入密码换取短期 X-Operation-Token"
            onPressEnter={handleConfirm}
          />
        </label>

        {err && <p className="text-[12px] text-[var(--danger)] m-0">{err}</p>}
      </div>
    </AppModal>
  );
};

export default SecondaryVerifyModal;
