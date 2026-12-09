import React, { useEffect, useRef, useState } from 'react';
import {
  Building,
  Building2,
  ChevronDown,
  ChevronRight,
  Code2,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Sliders,
  Users,
  X,
} from 'lucide-react';
import { usePermission } from '../../hooks/usePermission';
import { useAuthStore } from '../../store/useAuthStore';
import type { BaseView, ShellRouterContract } from '../router/types';
import { usePublicSettings } from '../shellState';

export const defaultBaseSectionIcons: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard size={15} />,
  sysIam: <Users size={15} />,
  sysOrg: <Building2 size={15} />,
  sysTenant: <Building size={15} />,
  sysSecurity: <ShieldCheck size={15} />,
  sysConfig: <Sliders size={15} />,
  sysLowcode: <Code2 size={15} />,
};

export interface LayoutSideMenuProps<V extends string = BaseView> {
  view: V;
  onView: (v: V) => void;
  contract: ShellRouterContract<V>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed?: boolean;
  isHorizontalLayout?: boolean;
  operatorName: string;
  onOpenProfile: () => void;
}

export function LayoutSideMenu<V extends string = BaseView>({
  view,
  onView,
  contract,
  mobileOpen,
  onCloseMobile,
  collapsed = false,
  isHorizontalLayout = false,
  operatorName,
  onOpenProfile,
}: LayoutSideMenuProps<V>) {
  const activeMenuView = contract.activeMenuMap?.[view] ?? view;
  const activeSection = contract.sectionMap[activeMenuView] ?? contract.sectionMap[view];
  const { userInfo } = useAuthStore();
  const { hasPerm, roleLabel } = usePermission();
  const publicSettings = usePublicSettings();

  // Accordion single-expanded primary menu: opening one primary menu collapses the previous one
  const [expandedSection, setExpandedSection] = useState<string | null>(activeSection);
  const [openHorizontalGroup, setOpenHorizontalGroup] = useState<string | null>(null);
  const horizontalRef = useRef<HTMLElement>(null);

  const sectionIcons = {
    ...defaultBaseSectionIcons,
    ...(contract.sectionIcons || {}),
  };

  useEffect(() => {
    setExpandedSection(activeSection);
  }, [activeSection]);

  useEffect(() => {
    if (!isHorizontalLayout) return;
    const onDocDown = (e: MouseEvent) => {
      if (horizontalRef.current && !horizontalRef.current.contains(e.target as Node)) {
        setOpenHorizontalGroup(null);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [isHorizontalLayout]);

  if (isHorizontalLayout) {
    return (
      <nav
        ref={horizontalRef}
        className="horizontal-nav-bar"
        aria-label="顶部水平主导航"
      >
        {contract.navItems.map((item) => {
          const isActive = activeSection === item.section;
          const isMenuOpen = openHorizontalGroup === item.section;
          const groupRestricted = !hasPerm(
            item.pagePermission || contract.viewPermissions[item.view],
          );

          return (
            <div key={item.section} className="relative">
              <button
                type="button"
                className={`horizontal-nav-item ${isActive ? 'active' : ''}`}
                aria-expanded={item.children ? isMenuOpen : undefined}
                onClick={() => {
                  if (!item.children) {
                    setOpenHorizontalGroup(null);
                    onView(item.view);
                  } else {
                    setOpenHorizontalGroup((prev) =>
                      prev === item.section ? null : item.section,
                    );
                  }
                }}
              >
                <span className="inline-flex items-center">
                  {sectionIcons[item.section]}
                </span>
                <span>{item.label}</span>
                {groupRestricted && (
                  <Lock size={11} className="text-amber-600 opacity-80" />
                )}
                {item.children && <ChevronDown size={13} className="opacity-70" />}
              </button>

              {item.children && isMenuOpen && (
                <div className="shell-popover-menu left-0 top-full mt-1 w-48 p-1 z-40">
                  {item.children.map((child) => {
                    const perm =
                      child.pagePermission || contract.viewPermissions[child.view];
                    const restricted = !hasPerm(perm);
                    return (
                      <button
                        type="button"
                        key={child.view}
                        className={`shell-menu-item justify-between ${
                          view === child.view ? 'active' : ''
                        }`}
                        onClick={() => {
                          setOpenHorizontalGroup(null);
                          onView(child.view);
                        }}
                      >
                        <span>{child.label}</span>
                        {restricted && (
                          <Lock
                            size={11}
                            className="text-amber-600 shrink-0"
                            aria-label="受限"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    );
  }

  const isRailCollapsed = collapsed && !mobileOpen;
  const displayName = userInfo.nickname || operatorName || 'Administrator';
  const brandInitial = (publicSettings.siteName || 'P').slice(0, 1).toUpperCase();

  const handleGroupClick = (
    section: string,
    defaultView: V,
    hasChildren: boolean,
  ) => {
    if (!hasChildren || isRailCollapsed) {
      setExpandedSection(section);
      onView(defaultView);
      onCloseMobile();
      return;
    }
    if (expandedSection === section) {
      setExpandedSection(null);
      return;
    }
    setExpandedSection(section);
    if (activeSection !== section) {
      onView(defaultView);
    }
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="overlay-scrim subtle lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`sidebar ${mobileOpen ? 'open' : ''} ${
          isRailCollapsed ? 'collapsed' : ''
        }`}
        aria-label="主导航"
      >
        <div className="brand" title={publicSettings.siteName}>
          <span className="brand-mark" aria-hidden="true">
            {brandInitial}
          </span>
          {!isRailCollapsed && (
            <strong className="truncate flex-1">{publicSettings.siteName}</strong>
          )}
          <button
            type="button"
            className="mobile-menu-btn ml-auto"
            onClick={onCloseMobile}
            aria-label="关闭导航"
          >
            <X size={16} />
          </button>
        </div>
        <nav>
          {contract.navItems.map((item) => {
            const isActive = activeSection === item.section;
            const isOpen = expandedSection === item.section;
            const groupPerm =
              item.pagePermission || contract.viewPermissions[item.view];
            const groupRestricted = !hasPerm(groupPerm);

            return (
              <div className="nav-section-wrap" key={item.label}>
                {item.sectionHeader &&
                  (isRailCollapsed ? (
                    <span className="nav-section-divider" aria-hidden="true" />
                  ) : (
                    <span className="nav-section-label">{item.sectionHeader}</span>
                  ))}
                <div className="nav-group">
                  <button
                    type="button"
                    title={isRailCollapsed ? item.label : undefined}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    aria-expanded={
                      item.children && !isRailCollapsed ? isOpen : undefined
                    }
                    onClick={() =>
                      handleGroupClick(item.section, item.view, !!item.children)
                    }
                  >
                    <span className="nav-icon" aria-hidden="true">
                      {sectionIcons[item.section]}
                    </span>
                    {!isRailCollapsed && (
                      <span className="truncate flex-1">{item.label}</span>
                    )}
                    {!isRailCollapsed && groupRestricted && (
                      <Lock
                        size={11}
                        className="text-amber-600 shrink-0"
                        aria-label="受限菜单"
                      />
                    )}
                    {!isRailCollapsed && item.children && (
                      <span className="nav-chevron" aria-hidden="true">
                        {isOpen ? (
                          <ChevronDown size={13} />
                        ) : (
                          <ChevronRight size={13} />
                        )}
                      </span>
                    )}
                  </button>
                  {!isRailCollapsed && isOpen && item.children && (
                    <div className="subnav">
                      {item.children.map((child) => {
                        const childPerm =
                          child.pagePermission || contract.viewPermissions[child.view];
                        const restricted = !hasPerm(childPerm);
                        return (
                          <button
                            type="button"
                            key={child.view}
                            className={`flex items-center justify-between gap-1.5 ${
                              activeMenuView === child.view ? 'current' : ''
                            }`}
                            onClick={() => {
                              onView(child.view);
                              onCloseMobile();
                            }}
                          >
                            <span className="truncate">{child.label}</span>
                            {restricted && (
                              <span
                                className="inline-flex shrink-0 text-amber-600"
                                title={`缺少权限 ${childPerm}`}
                              >
                                <Lock size={10} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </nav>
        <button
          type="button"
          title={isRailCollapsed ? `${displayName} · ${roleLabel}` : undefined}
          className="sidebar-foot w-full border-0 bg-transparent text-left hover:bg-[var(--surface-hover)] transition-colors"
          onClick={() => {
            onOpenProfile();
            onCloseMobile();
          }}
        >
          <span className="avatar" aria-hidden="true">
            {displayName.slice(0, 1).toUpperCase()}
          </span>
          {!isRailCollapsed && (
            <div className="min-w-0 flex-1">
              <strong className="truncate">{displayName}</strong>
              <small className="block truncate">{roleLabel}</small>
            </div>
          )}
        </button>
      </aside>
    </>
  );
}

export default LayoutSideMenu;
