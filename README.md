# Pantheon Base UI (`@duanxldragon/pantheon-base-ui`)

Pantheon 标准后台底座纯前端 UI 工程，1:1 对齐 `pantheon-base/frontend` 全部 **23 个注册路由页面 + 登录认证流**，采用克制、紧凑的蓝鲸企业级设计规范（`#3a84ff` 品牌蓝、手风琴互斥一级菜单、多页签栏、单行页头 + `ⓘ` 悬浮说明、32px 控件与 42px 紧凑表格）。

## 覆盖范围

- **后台壳层与组件库 (`src/core/layout`, `src/components`, `src/styles/base.css`)**：`AppLayout`、手风琴互斥 `LayoutSideMenu`、`LayoutOpenedTabs`、`CommandAndOverlayHost`、`PageContainer`、`AppTable`、`AppModal`、`AppDrawer`、`PasswordInput`、`SensitiveText`、`SecondaryVerifyModal`、`GovernanceRail`。
- **平台与认证安全域 (`platform` + `auth/*`)**：`BaseDashboard`、`Login`（5 语种、主题切换、TOTP 二次挑战）、`SecurityCenter`、`SessionListPage`、`LoginLogListPage`、`SecurityEventListPage`。
- **系统治理域 (`system/*`，16 个页面)**：`UserListPage`、`UserDetailPage` (`/system/user/:id`)、`RoleListPage`、`MenuListPage`、`PermissionWorkbenchPage`、`DeptListPage`、`PostListPage`、`TenantOverviewPage`、`TenantListPage`、`TenantMemberListPage`、`SettingOverviewPage`、`SettingGroupPage` (`/system/setting/:groupKey`)、`DictPage`、`I18nListPage`、`OperationLogListPage`、`ProfileCenter`。
- **低代码与生成器域 (`lowcode/*`)**：`ModuleManagerPage` (`/system/modules`)、`ModuleWizardPage` (`/system/generator`)。

## 本地运行与派生继承

```bash
npm install
npm run dev      # 默认 http://127.0.0.1:3001
npm run lint     # tsc --noEmit
npm run build    # vite build
```

派生业务 UI 工程（如 `pantheon-ops-ui`）通过 `@pantheon/base-ui` 直接引用本仓库导出的壳层、样式与 `useBasePagesController`，仅需维护自身 `business/*` 页面。
