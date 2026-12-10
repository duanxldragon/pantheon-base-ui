import React from 'react';
import type { BaseView, ShellRouterContract } from '../router/types';

export interface LayoutBreadcrumbProps<V extends string = BaseView> {
  view: V;
  onView: (v: V) => void;
  contract: ShellRouterContract<V>;
}

export function LayoutBreadcrumb<V extends string = BaseView>({
  view,
  onView,
  contract,
}: LayoutBreadcrumbProps<V>) {
  const activeMenuView = contract.activeMenuMap?.[view] ?? view;
  const currentSection =
    contract.sectionMap[view] ?? contract.sectionMap[activeMenuView];
  const secTitle = contract.sectionTitles[currentSection] || currentSection;
  const vTitle = contract.viewTitles[view] || view;

  // Resolve optional 2nd-level parent group when active view is a 3rd-level menu item
  let subGroupLabel: string | null = null;
  let subGroupDefaultView: V | null = null;
  for (const item of contract.navItems) {
    if (!item.children) continue;
    for (const sub of item.children) {
      if (sub.children && sub.children.some((leaf) => leaf.view === activeMenuView)) {
        subGroupLabel = sub.label;
        subGroupDefaultView = sub.view;
        break;
      }
    }
    if (subGroupLabel) break;
  }

  return (
    <nav className="breadcrumbs" aria-label="面包屑导航">
      <button type="button" onClick={() => onView(contract.homeView)}>
        首页
      </button>
      {view !== contract.homeView && (
        <>
          <span aria-hidden="true">/</span>
          <b>{secTitle}</b>
          {subGroupLabel && subGroupLabel !== vTitle && (
            <>
              <span aria-hidden="true">/</span>
              {subGroupDefaultView ? (
                <button
                  type="button"
                  onClick={() => onView(subGroupDefaultView!)}
                >
                  {subGroupLabel}
                </button>
              ) : (
                <b>{subGroupLabel}</b>
              )}
            </>
          )}
          {vTitle !== secTitle && (
            <>
              <span aria-hidden="true">/</span>
              <em>{vTitle}</em>
            </>
          )}
        </>
      )}
    </nav>
  );
}

export default LayoutBreadcrumb;
