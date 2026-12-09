import { useCallback, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';

export function usePermission() {
  const { userInfo } = useAuthStore();
  const isAdmin = userInfo.roles.includes('admin') || userInfo.perms.includes('*:*:*');

  const hasPerm = useCallback(
    (perm?: string): boolean => {
      if (!perm) return true;
      if (isAdmin) return true;
      if (userInfo.perms.includes(perm)) return true;
      const domain = perm.split(':')[0];
      return Boolean(domain && userInfo.perms.includes(`${domain}:*:*`));
    },
    [isAdmin, userInfo.perms],
  );

  const canWrite = isAdmin || userInfo.persona !== 'readonly_auditor';

  return {
    isAdmin,
    canWrite,
    persona: userInfo.persona,
    roles: userInfo.roles,
    roleLabel: userInfo.roleLabels[0] || '操作员',
    hasPerm,
  };
}

export function useGovernanceRail(defaultExpanded = true) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const toggle = useCallback(() => setExpanded((v) => !v), []);
  const close = useCallback(() => setExpanded(false), []);
  const open = useCallback(() => setExpanded(true), []);
  return { expanded, toggle, close, open };
}
