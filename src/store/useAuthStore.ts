import { useSyncExternalStore } from 'react';
import type { PantheonColorMode } from '../core/theme/colorMode';
import type { PantheonThemeKey, ShellDensityMode } from '../core/theme/theme';
import type { ShellLayoutMode, SupportedLocale } from '../core/shellState';

export type OperatorPersonaKey = 'admin' | 'ops_engineer' | 'readonly_auditor';

export interface UserPlatformPreferences {
  theme?: PantheonThemeKey;
  colorMode?: PantheonColorMode;
  language?: SupportedLocale;
  layoutMode?: ShellLayoutMode;
  densityMode?: ShellDensityMode;
}

export interface AuthUserInfo {
  id: number;
  username: string;
  nickname: string;
  email: string;
  phone: string;
  deptName: string;
  roles: string[];
  roleLabels: string[];
  perms: string[];
  mfaEnabled: boolean;
  persona: OperatorPersonaKey;
  preferences: UserPlatformPreferences;
}

export const PERSONA_PROFILES: Record<OperatorPersonaKey, AuthUserInfo> = {
  admin: {
    id: 1,
    username: 'admin',
    nickname: 'Administrator',
    email: 'admin@pantheon.internal',
    phone: '138-0013-8000',
    deptName: '平台技术与架构中心',
    roles: ['admin'],
    roleLabels: ['平台超级管理员'],
    perms: ['*:*:*'],
    mfaEnabled: true,
    persona: 'admin',
    preferences: {
      theme: 'indigo',
      colorMode: 'light',
      language: 'zh-CN',
      layoutMode: 'vertical',
      densityMode: 'comfortable',
    },
  },
  ops_engineer: {
    id: 102,
    username: 'dept_lead',
    nickname: '陈明 (业务主管)',
    email: 'chenming@pantheon.internal',
    phone: '139-0019-6201',
    deptName: '产品与数字化运营部',
    roles: ['dept_manager'],
    roleLabels: ['部门业务主管'],
    perms: ['platform:dashboard:view', 'business:*:*'],
    mfaEnabled: true,
    persona: 'ops_engineer',
    preferences: {
      theme: 'indigo',
      colorMode: 'light',
      language: 'zh-CN',
      layoutMode: 'vertical',
      densityMode: 'comfortable',
    },
  },
  readonly_auditor: {
    id: 205,
    username: 'sec_auditor',
    nickname: '赵敏 (只读审计)',
    email: 'auditor@pantheon.internal',
    phone: '137-0017-3309',
    deptName: '内控与安全合规部',
    roles: ['readonly_auditor'],
    roleLabels: ['只读合规审计员'],
    perms: [
      'platform:dashboard:view',
      'business:*:*',
      'system:operation-log:list',
      'system:login-log:list',
      'system:security-event:list',
      'system:session:list',
    ],
    mfaEnabled: true,
    persona: 'readonly_auditor',
    preferences: {
      theme: 'slate',
      colorMode: 'light',
      language: 'zh-CN',
      layoutMode: 'vertical',
      densityMode: 'compact',
    },
  },
};

let authUserState: AuthUserInfo = PERSONA_PROFILES.admin;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function getAuthUser(): AuthUserInfo {
  return authUserState;
}

export function setAuthPersona(persona: OperatorPersonaKey) {
  authUserState = { ...PERSONA_PROFILES[persona] };
  emit();
}

export function updateAuthUser(patch: Partial<AuthUserInfo>) {
  authUserState = { ...authUserState, ...patch };
  emit();
}

export function useAuthStore() {
  const userInfo = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getAuthUser,
  );
  return {
    userInfo,
    setPersona: setAuthPersona,
    updateUser: updateAuthUser,
  };
}
