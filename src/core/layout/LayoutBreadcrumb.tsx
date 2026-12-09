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
  const currentSection = contract.sectionMap[view];
  const secTitle = contract.sectionTitles[currentSection] || currentSection;
  const vTitle = contract.viewTitles[view] || view;

  return (
    <nav className="breadcrumbs" aria-label="面包屑导航">
      <button type="button" onClick={() => onView(contract.homeView)}>
        首页
      </button>
      {view !== contract.homeView && (
        <>
          <span aria-hidden="true">/</span>
          <b>{secTitle}</b>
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
