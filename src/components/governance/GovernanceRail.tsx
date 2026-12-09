import React, { useState } from 'react';
import { Archive, PanelRightClose, PanelRightOpen, Trash2 } from 'lucide-react';
import {
  SideRailItem,
  SideRailPanel,
  SideRailStack,
} from '../patterns/rails/SideRail';

export interface GovernanceSummaryMetric {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'ok' | 'warn' | 'danger' | 'neutral';
}

export const GovernanceSummaryBar: React.FC<{
  metrics: GovernanceSummaryMetric[];
  extra?: React.ReactNode;
}> = ({ metrics, extra }) => (
  <div className="kpi-row">
    {metrics.map((m) => (
      <div
        key={m.label}
        title={m.hint}
        className={`kpi-card ${
          m.tone === 'danger'
            ? 'danger'
            : m.tone === 'warn'
              ? 'warn'
              : m.tone === 'ok'
                ? 'ok'
                : ''
        }`}
      >
        <span className="kpi-label">{m.label}</span>
        <strong className="kpi-value">{m.value}</strong>
      </div>
    ))}
    {extra}
  </div>
);

export const GovernanceRailToggleButton: React.FC<{
  expanded: boolean;
  onToggle: () => void;
  label?: string;
}> = ({ expanded, onToggle, label = '详情栏' }) => (
  <button
    type="button"
    className="btn"
    aria-expanded={expanded}
    onClick={onToggle}
  >
    {expanded ? <PanelRightClose size={13} /> : <PanelRightOpen size={13} />}
    <span>{expanded ? `收起${label}` : label}</span>
  </button>
);

export const GovernanceRailPanel: React.FC<{
  title: React.ReactNode;
  onClose?: () => void;
  noteTitle?: string;
  noteDescription?: string;
  children: React.ReactNode;
}> = ({ title, onClose, children }) => (
  <SideRailStack>
    <SideRailPanel
      title={typeof title === 'string' ? title : '详情'}
      extra={
        onClose ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            收起
          </button>
        ) : undefined
      }
    >
      {children}
    </SideRailPanel>
  </SideRailStack>
);

export const GovernanceRailSummary: React.FC<{
  items: Array<{ label: string; value: string; description?: string }>;
}> = ({ items }) => (
  <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
    {items.map((item) => (
      <SideRailItem
        key={item.label}
        label={item.label}
        value={item.value}
        description={item.description}
      />
    ))}
  </div>
);

export const GovernanceCleanupBar: React.FC<{
  resourceLabel: string;
  retentionDays: number;
  expiredCount: number;
  onCleanup: (days: number) => void;
}> = ({ resourceLabel, retentionDays, expiredCount, onCleanup }) => {
  const [days, setDays] = useState(retentionDays);
  return (
    <div className="mx-3 mb-2.5 px-3 py-2 rounded bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-between gap-3 flex-wrap text-[12px]">
      <div className="flex items-center gap-2 text-[var(--text-secondary)]">
        <Archive size={13} className="text-[var(--primary)]" />
        <span>
          保留期 <strong className="mono">{days} 天</strong> · 待归档{resourceLabel}{' '}
          <strong className="text-[#b54708]">{expiredCount}</strong> 条
        </span>
      </div>
      <div className="flex items-center gap-2">
        <select
          className="filter-select h-7 text-[12px]"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          aria-label="选择清理保留天数"
        >
          <option value={30}>30 天前</option>
          <option value={90}>90 天前</option>
          <option value={180}>180 天前</option>
        </select>
        <button
          type="button"
          className="btn btn-sm"
          disabled={expiredCount === 0}
          onClick={() => onCleanup(days)}
        >
          <Trash2 size={12} />
          <span>归档清理</span>
        </button>
      </div>
    </div>
  );
};
