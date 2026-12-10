import React from 'react';
import { ShieldOff } from 'lucide-react';
import PageContainer from '../patterns/layout/PageContainer';
import type { OperatorPersonaKey } from '../../store/useAuthStore';

export interface PageForbiddenProps {
  requiredPermission?: string;
  currentRoleLabel?: string;
  onSwitchPersona?: (persona: OperatorPersonaKey) => void;
  onBackHome?: () => void;
}

const PageForbidden: React.FC<PageForbiddenProps> = ({
  requiredPermission,
  currentRoleLabel,
  onSwitchPersona,
  onBackHome,
}) => (
  <PageContainer>
    <div className="panel p-8 my-6 flex flex-col items-center text-center max-w-[540px] mx-auto">
      <div className="w-12 h-12 rounded-lg bg-[var(--danger-bg)] text-[var(--danger)] border border-[var(--danger-border)] grid place-items-center mb-4">
        <ShieldOff size={24} />
      </div>
      <span className="status-chip danger mb-2">HTTP 403 Forbidden · RBAC 权限边界拦截</span>
      <h2 className="text-[20px] font-bold m-0">当前角色无权访问此受保护页面</h2>
      <p className="text-[13px] text-[var(--text-secondary)] mt-2 mb-4 leading-relaxed">
        当前登录角色为 <strong>{currentRoleLabel || '受限角色'}</strong>
        {requiredPermission ? (
          <>
            ，缺少必需权限码 <code className="mono px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)]">{requiredPermission}</code>
          </>
        ) : null}
        。这与 Pantheon Base 的 <code>RoutePermissionGuard</code> 403 反例契约完全一致。
      </p>
      <div className="flex items-center gap-2.5 flex-wrap justify-center">
        {onBackHome && (
          <button type="button" className="btn" onClick={onBackHome}>
            返回工作台首页
          </button>
        )}
        {onSwitchPersona && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSwitchPersona('admin')}
          >
            切换回「平台超级管理员」恢复访问
          </button>
        )}
      </div>
    </div>
  </PageContainer>
);

export default PageForbidden;
