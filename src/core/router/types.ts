import type React from 'react';

/**
 * All 23 canonical Pantheon Base views (1:1 with `pantheon-base/frontend/src/core/router/componentRegistry.ts`).
 * `pantheon-base-ui` has ZERO knowledge of `pantheon-ops` `business/*` views.
 */
export type BaseView =
  | 'dashboard'
  | 'profile'
  // auth/*
  | 'securityCenter'
  | 'sessionList'
  | 'loginLogs'
  | 'securityEvents'
  // system/iam/*
  | 'sysUsers'
  | 'sysUserDetail'
  | 'sysRoles'
  | 'sysMenus'
  | 'sysPermissions'
  // system/tenant/*
  | 'sysTenantOverview'
  | 'sysTenants'
  | 'sysTenantMembers'
  // system/org/*
  | 'sysDepts'
  | 'sysPosts'
  // system/config/* & i18n & audit
  | 'sysSettings'
  | 'sysSettingGroup'
  | 'sysDicts'
  | 'sysI18n'
  | 'sysOperationLogs'
  // lowcode/*
  | 'lowcodeModules'
  | 'lowcodeGenerator';

export type Overlay = null | 'search' | 'notifications' | 'quick' | 'deployConfirm';

export type Tone = 'ok' | 'warn' | 'danger' | 'run' | 'idle';

export type PantheonLayer = 'platform' | 'business' | 'system' | 'auth' | 'lowcode';

export interface RouteContractMeta<V extends string = BaseView> {
  view: V;
  path: string;
  title: string;
  titleKey: string;
  componentKey: string;
  layer: PantheonLayer;
  pagePermission?: string;
  isSecondaryRoute?: boolean;
  activeMenuView?: V;
}

export interface ModuleConfig<V extends string = BaseView> {
  name: string;
  scope: PantheonLayer;
  ownerRepo: 'pantheon-base' | 'pantheon-ops';
  routes: Array<RouteContractMeta<V>>;
}

export interface KpiItem {
  label: string;
  value: string;
  note: string;
  tone?: Tone;
}

export interface NavLeafItem<V extends string = BaseView> {
  label: string;
  view: V;
  pagePermission?: string;
}

export interface NavSubItem<V extends string = BaseView> {
  label: string;
  view: V;
  pagePermission?: string;
  children?: Array<NavLeafItem<V>>;
}

export interface NavItem<V extends string = BaseView> {
  label: string;
  view: V;
  section: string;
  sectionHeader?: string;
  layer?: PantheonLayer;
  pagePermission?: string;
  children?: Array<NavSubItem<V>>;
}

export interface NotificationItem<V extends string = BaseView> {
  id: string;
  category: '待处理' | '变更' | '系统' | '安全';
  title: string;
  desc: string;
  time: string;
  tone: Tone;
  unread: boolean;
  targetView?: V;
}

export interface QuickActionEntry<V extends string = BaseView> {
  title: string;
  desc: string;
  icon: React.ReactNode;
  targetView?: V;
  openOverlay?: Overlay;
  toastTitle?: string;
  toastDesc?: string;
}

export interface RecentSearchEntry<V extends string = BaseView> {
  id: string;
  title: string;
  subtitle: string;
  targetView: V;
}

export interface ShellRouterContract<V extends string = BaseView> {
  homeView: V;
  navItems: Array<NavItem<V>>;
  sectionMap: Record<V, string>;
  sectionTitles: Record<string, string>;
  sectionIcons?: Record<string, React.ReactNode>;
  viewTitles: Record<V, string>;
  viewPaths: Record<V, string>;
  viewPermissions: Partial<Record<V, string>>;
  activeMenuMap?: Partial<Record<V, V>>;
  searchPlaceholder?: string;
  showQuickActionButton?: boolean;
  quickActionLabel?: string;
  topViewSwitches?: Array<{ views: [V, V]; labels: [string, string] }>;
  quickActions?: Array<QuickActionEntry<V>>;
  recentSearchEntries?: Array<RecentSearchEntry<V>>;
}
