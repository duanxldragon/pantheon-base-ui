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
    <div className="search-input-wrap max-w-none w-full h-10">
      {showPrefixIcon && <Lock size={15} className="shrink-0" />}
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
        className="border-0 bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? '隐藏密码' : '显示密码'}
      >
        {visible ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  );
};

export default PasswordInput;
