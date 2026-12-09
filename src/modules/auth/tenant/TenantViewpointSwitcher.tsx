import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Eye, X } from 'lucide-react';

export interface TenantOption {
  id: string;
  name: string;
  code: string;
}

export const PLATFORM_VIEWPOINT: TenantOption = {
  id: 'platform',
  name: '平台视角',
  code: 'ALL',
};

export const TENANT_OPTIONS: TenantOption[] = [
  PLATFORM_VIEWPOINT,
  { id: 'tenant-order', name: '华东企业旗舰租户', code: 'EAST' },
  { id: 'tenant-payment', name: '华南数字商业租户', code: 'SOUTH' },
  { id: 'tenant-member', name: '创新业务专业租户', code: 'PRO' },
  { id: 'tenant-edge', name: '生态伙伴沙箱租户', code: 'SBX' },
];

export const TenantViewpointSwitcher: React.FC<{
  value: string;
  onChange: (id: string) => void;
}> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const current = TENANT_OPTIONS.find((item) => item.id === value) ?? PLATFORM_VIEWPOINT;
  const isPinned = current.id !== 'platform';

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        className={`btn tenant-viewpoint-trigger ${isPinned ? 'pinned' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title="切换租户视角"
      >
        <Eye size={13} />
        <span className="hidden xl:inline">{current.name}</span>
        <span className="tenant-code-tag">{current.code}</span>
        <ChevronDown size={12} className="text-[var(--text-muted)]" />
      </button>

      {open && (
        <div className="shell-popover-menu right-0 mt-1.5 w-48 p-1" role="menu">
          <div className="px-2.5 py-1.5 text-[11.5px] font-semibold text-[var(--text-muted)]">
            租户视角
          </div>
          {TENANT_OPTIONS.map((item) => {
            const active = item.id === current.id;
            return (
              <button
                type="button"
                key={item.id}
                role="menuitem"
                className={`shell-menu-item justify-between text-[12.5px] ${
                  active ? 'active' : ''
                }`}
                onClick={() => {
                  onChange(item.id);
                  setOpen(false);
                }}
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <span className="tenant-code-tag shrink-0">{item.code}</span>
                  <span className="truncate">{item.name}</span>
                </span>
                {active && <Check size={13} className="text-[var(--primary)] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const TenantViewpointBanner: React.FC<{
  value: string;
  onExit: () => void;
}> = ({ value, onExit }) => {
  const current = TENANT_OPTIONS.find((item) => item.id === value);
  if (!current || current.id === 'platform') return null;

  return (
    <output className="tenant-viewpoint-banner">
      <span className="tenant-code-tag">{current.code}</span>
      <span className="text-[12px] text-[var(--text-secondary)]">
        当前租户视角：<strong>{current.name}</strong>
      </span>
      <button
        type="button"
        className="btn btn-ghost btn-sm ml-auto"
        onClick={onExit}
      >
        <X size={12} />
        <span>返回全局</span>
      </button>
    </output>
  );
};
