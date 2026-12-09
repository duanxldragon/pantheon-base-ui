import React, { useState } from 'react';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';

export type SensitiveTextType = 'secret' | 'phone' | 'email' | 'token';

export function maskSensitiveValue(value: string, kind: SensitiveTextType = 'secret'): string {
  if (!value) return '—';
  if (kind === 'phone' && value.length >= 7) {
    return `${value.slice(0, 3)}****${value.slice(-4)}`;
  }
  if (kind === 'email' && value.includes('@')) {
    const [local, dom] = value.split('@');
    return `${local.slice(0, 2)}***@${dom}`;
  }
  if (kind === 'token' && value.length > 8) {
    return `${value.slice(0, 4)}••••••••${value.slice(-4)}`;
  }
  return '••••••••••••';
}

export interface SensitiveTextProps {
  value: string;
  kind?: SensitiveTextType;
  writeOnly?: boolean;
  label?: string;
}

const SensitiveText: React.FC<SensitiveTextProps> = ({
  value,
  kind = 'secret',
  writeOnly = true,
  label,
}) => {
  const [revealed, setRevealed] = useState(false);

  if (writeOnly) {
    return (
      <span className="inline-flex items-center gap-1.5 mono text-[12px] text-[#067647]">
        <ShieldCheck size={12} className="shrink-0" />
        <span>{label || '•••••••• (Write-Only 永不回显)'}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 mono text-[12.5px]">
      <span>{revealed ? value : maskSensitiveValue(value, kind)}</span>
      <button
        type="button"
        className="border-0 bg-transparent text-[var(--text-muted)] hover:text-[var(--primary)] p-0.5 cursor-pointer"
        onClick={() => setRevealed((v) => !v)}
        aria-label={revealed ? '脱敏隐藏' : '临时查看脱敏字段'}
      >
        {revealed ? <EyeOff size={12} /> : <Eye size={12} />}
      </button>
    </span>
  );
};

export default SensitiveText;
