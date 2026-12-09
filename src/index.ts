// Shared UI Components & Design Patterns
export * from './components';

// Foundation Layout Shell, Overlays, Multi-Tab Bar, Accordion Side Menu
export { AppLayout, type AppLayoutProps } from './core/layout/AppLayout';
export { default as LayoutSideMenu } from './core/layout/LayoutSideMenu';
export { default as LayoutOpenedTabs } from './core/layout/LayoutOpenedTabs';
export { default as LayoutBreadcrumb } from './core/layout/LayoutBreadcrumb';
export { CommandAndOverlayHost } from './core/layout/commandPaletteRegistry';

// Router Contracts & Static Component Registry (23 canonical Base routes)
export * from './core/router/types';
export * from './core/router/componentRegistry';
export * from './core/router/baseModules';

// Shell Settings, Brand Override, i18n Locales & Theme Engines
export * from './core/shellState';
export * from './core/theme/theme';
export * from './core/theme/colorMode';

// Auth Store & RBAC Permission Hooks
export * from './store/useAuthStore';
export * from './hooks/usePermission';

// Foundation Domain Pages (platform / auth / system / lowcode)
export * from './modules/platform';
export * from './modules/auth';
export * from './modules/system';
export * from './modules/lowcode';

// Composable 23-Page Foundation Controller for Derived Projects (e.g. pantheon-ops-ui)
export {
  useBasePagesController,
  type BaseMenuContractOverrides,
  type UseBasePagesControllerOptions,
} from './createBasePages';
