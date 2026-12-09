import React, { useCallback, useEffect, useState } from 'react';
import { AppLayout } from './core/layout/AppLayout';
import {
  baseInitialNotifications,
  baseShellRouterContract,
} from './core/router/baseModules';
import type { BaseView, NotificationItem, Overlay } from './core/router/types';
import { configureDefaultSiteBrand } from './core/shellState';
import { useBasePagesController } from './createBasePages';
import { Login } from './modules/auth';
import { useAuthStore } from './store/useAuthStore';

configureDefaultSiteBrand({
  siteName: 'Pantheon Base',
  footerText: 'Pantheon Base · Enterprise Foundation Admin UI',
});

export default function App() {
  const { userInfo, updateUser } = useAuthStore();
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [view, setView] = useState<BaseView>('dashboard');
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<
    Array<NotificationItem<BaseView>>
  >(baseInitialNotifications);
  const [toast, setToast] = useState<{ title: string; desc: string } | null>(
    null,
  );
  const [tenantViewpoint, setTenantViewpoint] = useState('platform-all');
  const [locked, setLocked] = useState(false);
  const [logoutNotice, setLogoutNotice] = useState<string | null>(null);

  const notify = useCallback((title: string, desc: string) => {
    setToast({ title, desc });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const { allBasePages } = useBasePagesController<BaseView>({
    onView: setView,
    onOverlay: setOverlay,
    onToast: notify,
    operatorName: userInfo.nickname,
    onUpdateOperatorName: (nickname) => updateUser({ nickname }),
    tenantViewpoint,
    onSwitchTenantViewpoint: (id) => {
      setTenantViewpoint(id);
      notify('租户视角已切换', `当前租户上下文: ${id}`);
    },
    onLockScreen: () => setLocked(true),
  });

  if (!isAuthenticated) {
    return (
      <Login
        notice={logoutNotice}
        onLoginSuccess={(username) => {
          setIsAuthenticated(true);
          updateUser({ username });
          setLogoutNotice(null);
          notify('欢迎回到 Pantheon Base', `当前登录账号: @${username}`);
        }}
      />
    );
  }

  return (
    <AppLayout<BaseView>
      view={view}
      onView={setView}
      routerContract={baseShellRouterContract}
      overlay={overlay}
      onOverlay={setOverlay}
      mobileOpen={mobileOpen}
      onOpenMobile={() => setMobileOpen(true)}
      onCloseMobile={() => setMobileOpen(false)}
      notifications={notifications}
      onMarkAllRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
      }
      onMarkRead={(id) =>
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, unread: false } : n)),
        )
      }
      toast={toast}
      onDismissToast={() => setToast(null)}
      onNotifyToast={notify}
      operatorName={userInfo.nickname}
      tenantViewpoint={tenantViewpoint}
      onTenantViewpointChange={setTenantViewpoint}
      locked={locked}
      onLockScreen={() => setLocked(true)}
      onUnlockScreen={() => setLocked(false)}
      onLogout={(notice) => {
        setLocked(false);
        setLogoutNotice(notice ?? '已安全退出 Pantheon Base 控制台');
        setIsAuthenticated(false);
      }}
    >
      {allBasePages[view]}
    </AppLayout>
  );
}
