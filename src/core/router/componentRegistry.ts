/**
 * Exact 23 static component keys registered in `pantheon-base/frontend/src/core/router/componentRegistry.ts`.
 */
export const baseFoundationComponentKeys = [
  'dashboard',
  'auth/SecurityCenter',
  'auth/LoginLogList',
  'auth/SecurityEventList',
  'auth/SessionList',
  'system/profile/ProfileCenter',
  'system/dict/DictPage',
  'system/i18n/I18nList',
  'system/dept/DeptList',
  'system/menu/MenuList',
  'system/permission/PermissionList',
  'system/post/PostList',
  'system/role/RoleList',
  'system/setting/SettingOverviewPage',
  'system/setting/SettingGroupPage',
  'system/user/UserList',
  'system/user/UserDetail',
  'system/tenant/TenantList',
  'system/tenant/TenantOverview',
  'system/tenant/TenantMemberList',
  'system/audit/OperationLogList',
  'lowcode/dynamicmodule/ModuleManager',
  'lowcode/generator/ModuleWizard',
] as const;

export type BaseFoundationComponentKey = (typeof baseFoundationComponentKeys)[number];

export function isBaseFoundationComponentKey(
  key: string,
): key is BaseFoundationComponentKey {
  return (baseFoundationComponentKeys as readonly string[]).includes(key);
}
