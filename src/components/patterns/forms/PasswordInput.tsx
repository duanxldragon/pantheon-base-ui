import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export interface PasswordInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  showPrefixIcon?: boolean;
  onPressEnter?: () => void;
  ariaLabel?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  value,
  onChange,
  placeholder = '请输入密码',
  disabled = false,
  autoFocus = false,
  autoComplete = 'current-password',
  showPrefixIcon = true,
  onPressEnter,
  ariaLabel,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="login-input-box w-full">
      {showPrefixIcon && <Lock size={15} className="shrink-0 text-[var(--text-muted)]" />}
      <input
        type={visible ? 'text' : 'password'}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onPressEnter) {
            onPressEnter();
          }
        }}
      />
      <button
        type="button"
        disabled={disabled}
        className="border-0 bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer inline-flex items-center justify-center"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? '隐藏密码' : '显示密码'}
      >
        {visible ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  );
};

export default PasswordInput;
