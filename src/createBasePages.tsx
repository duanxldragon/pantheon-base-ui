import React, { useMemo, useState } from 'react';
import type {
  BaseView,
  NavItem,
  Overlay,
  RouteContractMeta,
} from './core/router/types';
import {
  LoginLogListPage,
  SecurityCenter,
  SecurityEventListPage,
  SessionListPage,
} from './modules/auth';
import {
  INITIAL_DYNAMIC_MODULES,
  ModuleManagerPage,
  ModuleWizardPage,
  type DynamicModuleRecord,
} from './modules/lowcode';
import { BaseDashboard } from './modules/platform';
import {
  DeptListPage,
  DictPage,
  I18nListPage,
  INITIAL_SYS_USERS,
  MenuListPage,
  OperationLogListPage,
  PermissionWorkbenchPage,
  PostListPage,
  ProfileCenter,
  RoleListPage,
  SettingGroupPage,
  SettingOverviewPage,
  TenantListPage,
  TenantMemberListPage,
  TenantOverviewPage,
  UserDetailPage,
  UserListPage,
  type SettingGroupKey,
  type SysUserRecord,
} from './modules/system';

export interface BaseMenuContractOverrides<V extends string> {
  navItems?: Array<NavItem<BaseView | V>>;
  viewPaths?: Record<BaseView | V, string>;
  viewPermissions?: Partial<Record<BaseView | V, string>>;
  overlayRoutes?: Array<RouteContractMeta<BaseView | V>>;
  extraRegisteredComponentKeys?: readonly string[];
}

export interface UseBasePagesControllerOptions<V extends string = BaseView> {
  onView: (v: BaseView | V) => void;
  onOverlay: (v: Overlay) => void;
  onToast: (title: string, desc: string) => void;
  operatorName: string;
  onUpdateOperatorName: (name: string) => void;
  tenantViewpoint: string;
  onSwitchTenantViewpoint: (viewpointId: string) => void;
  onLockScreen: () => void;
  dashboardHeaderExtra?: React.ReactNode;
  menuContractOverrides?: BaseMenuContractOverrides<V>;
  extraStaticModules?: DynamicModuleRecord[];
}

export function useBasePagesController<V extends string = BaseView>({
  onView,
  onOverlay,
  onToast,
  operatorName,
  onUpdateOperatorName,
  tenantViewpoint,
  onSwitchTenantViewpoint,
  onLockScreen,
  dashboardHeaderExtra,
  menuContractOverrides,
  extraStaticModules,
}: UseBasePagesControllerOptions<V>) {
  const [selectedUser, setSelectedUser] = useState<SysUserRecord | null>(
    INITIAL_SYS_USERS[0],
  );
  const [selectedSettingGroup, setSelectedSettingGroup] =
    useState<SettingGroupKey>('site');
  const [dynamicModules, setDynamicModules] = useState<DynamicModuleRecord[]>(
    () => [
      ...INITIAL_DYNAMIC_MODULES.slice(0, 2),
      ...(extraStaticModules ?? []),
      ...INITIAL_DYNAMIC_MODULES.slice(2),
    ],
  );

  const openUserDetail = (user: SysUserRecord) => {
    setSelectedUser(user);
    onView('sysUserDetail');
  };

  const openSettingGroup = (groupKey: SettingGroupKey) => {
    setSelectedSettingGroup(groupKey);
    onView('sysSettingGroup');
  };

  const baseDashboard = useMemo(
    () => (
      <BaseDashboard
        onView={onView}
        onOverlay={onOverlay}
        onToast={onToast}
        headerExtra={dashboardHeaderExtra}
      />
    ),
    [onView, onOverlay, onToast, dashboardHeaderExtra],
  );

  const basePages: Record<Exclude<BaseView, 'dashboard'>, React.ReactNode> = {
    profile: (
      <ProfileCenter
        operatorName={operatorName}
        onUpdateOperatorName={onUpdateOperatorName}
        onView={onView}
        onLockScreen={onLockScreen}
        onToast={onToast}
      />
    ),
    securityCenter: <SecurityCenter onView={onView} onToast={onToast} />,
    sessionList: <SessionListPage onToast={onToast} />,
    loginLogs: <LoginLogListPage onToast={onToast} />,
    securityEvents: <SecurityEventListPage onToast={onToast} />,
    sysUsers: (
      <UserListPage onOpenUserDetail={openUserDetail} onToast={onToast} />
    ),
    sysUserDetail: (
      <UserDetailPage
        user={selectedUser}
        onBack={() => onView('sysUsers')}
        onToast={onToast}
      />
    ),
    sysRoles: <RoleListPage onToast={onToast} />,
    sysMenus: (
      <MenuListPage<BaseView | V>
        onView={onView}
        onToast={onToast}
        navItems={menuContractOverrides?.navItems}
        viewPaths={menuContractOverrides?.viewPaths}
        viewPermissions={menuContractOverrides?.viewPermissions}
        overlayRoutes={menuContractOverrides?.overlayRoutes}
        extraRegisteredComponentKeys={
          menuContractOverrides?.extraRegisteredComponentKeys
        }
      />
    ),
    sysPermissions: <PermissionWorkbenchPage onToast={onToast} />,
    sysTenantOverview: (
      <TenantOverviewPage onView={onView} onToast={onToast} />
    ),
    sysTenants: (
      <TenantListPage
        currentViewpoint={tenantViewpoint}
        onSwitchViewpoint={onSwitchTenantViewpoint}
        onToast={onToast}
      />
    ),
    sysTenantMembers: <TenantMemberListPage onToast={onToast} />,
    sysDepts: <DeptListPage onToast={onToast} />,
    sysPosts: <PostListPage onToast={onToast} />,
    sysSettings: (
      <SettingOverviewPage onOpenGroup={openSettingGroup} onToast={onToast} />
    ),
    sysSettingGroup: (
      <SettingGroupPage
        groupKey={selectedSettingGroup}
        onChangeGroup={setSelectedSettingGroup}
        onBack={() => onView('sysSettings')}
        onToast={onToast}
      />
    ),
    sysDicts: <DictPage onToast={onToast} />,
    sysI18n: <I18nListPage onToast={onToast} />,
    sysOperationLogs: <OperationLogListPage onToast={onToast} />,
    lowcodeModules: (
      <ModuleManagerPage
        modules={dynamicModules}
        onToggleMount={(id) => {
          setDynamicModules((prev) =>
            prev.map((m) =>
              m.id === id
                ? {
                    ...m,
                    status: m.status === 'mounted' ? 'unmounted' : 'mounted',
                  }
                : m,
            ),
          );
          onToast('模块挂载状态已更新', '动态路由与菜单可见性已同步刷新');
        }}
        onPurgeModule={(id) => {
          setDynamicModules((prev) => prev.filter((m) => m.id !== id));
          onToast('动态模块已彻底清理', '关联菜单种子与权限注册表已安全移除');
        }}
        onOpenWizard={() => onView('lowcodeGenerator')}
        onToast={onToast}
      />
    ),
    lowcodeGenerator: (
      <ModuleWizardPage
        onBackToModules={() => onView('lowcodeModules')}
        onToast={onToast}
        onRegisterGeneratedModule={(mod) => {
          const now = '2026-12-09 17:50:00';
          setDynamicModules((prev) => [
            {
              ...mod,
              id: `mod-${Date.now()}`,
              updatedAt: now,
            },
            ...prev,
          ]);
          onToast(
            '代码生成并注册成功',
            `${mod.name} (${mod.routePrefix}) 已挂载至动态模块注册表`,
          );
          onView('lowcodeModules');
        }}
      />
    ),
  };

  const allBasePages: Record<BaseView, React.ReactNode> = {
    dashboard: baseDashboard,
    ...basePages,
  };

  return {
    baseDashboard,
    basePages,
    allBasePages,
    selectedUser,
    openUserDetail,
    selectedSettingGroup,
    openSettingGroup,
    dynamicModules,
  };
}
