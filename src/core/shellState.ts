import { useSyncExternalStore } from 'react';

export type ShellLayoutMode = 'vertical' | 'horizontal';

export interface OpenedPageTab<V extends string = string> {
  view: V;
  path: string;
  title: string;
  closable: boolean;
  pinned: boolean;
}

export type TabActionKey =
  | 'refresh'
  | 'togglePin'
  | 'close'
  | 'closeOthers'
  | 'closeRight'
  | 'closeAll';

export type SupportedLocale = 'zh-CN' | 'en-US' | 'ja-JP' | 'ko-KR' | 'fr-FR';

export const SUPPORTED_LOCALES: SupportedLocale[] = [
  'zh-CN',
  'en-US',
  'ja-JP',
  'ko-KR',
  'fr-FR',
];

export const LOCALE_LABELS: Record<SupportedLocale, string> = {
  'zh-CN': '简体中文',
  'en-US': 'English',
  'ja-JP': '日本語',
  'ko-KR': '한국어',
  'fr-FR': 'Français',
};

export interface PublicSiteSettings {
  siteName: string;
  footerText: string;
  enableTabBar: boolean;
  tenantMode: 'multi' | 'single';
  orgEnabled: boolean;
  sessionIdleMinutes: number;
  mfaEnforcedForAdmin: boolean;
  passwordMinLength: number;
  auditRetentionDays: number;
}

const LAYOUT_MODE_KEY = 'pantheon_shell_layout_mode';
const LOCALE_KEY = 'pantheon_shell_locale';

let defaultBrand: Pick<PublicSiteSettings, 'siteName' | 'footerText'> & {
  enableTabBar?: boolean;
} = {
  siteName: 'Pantheon Base',
  footerText: 'Pantheon Base · Enterprise Foundation Admin UI',
  enableTabBar: true,
};

let publicSettingsState: PublicSiteSettings = {
  siteName: defaultBrand.siteName,
  footerText: defaultBrand.footerText,
  enableTabBar: true,
  tenantMode: 'multi',
  orgEnabled: true,
  sessionIdleMinutes: 30,
  mfaEnforcedForAdmin: false,
  passwordMinLength: 10,
  auditRetentionDays: 180,
};

let currentLocaleState: SupportedLocale =
  typeof window !== 'undefined' &&
  SUPPORTED_LOCALES.includes(
    window.localStorage.getItem(LOCALE_KEY) as SupportedLocale,
  )
    ? (window.localStorage.getItem(LOCALE_KEY) as SupportedLocale)
    : 'zh-CN';

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((fn) => fn());
}

export function configureDefaultSiteBrand(
  brand: Pick<PublicSiteSettings, 'siteName' | 'footerText'> & {
    enableTabBar?: boolean;
  },
) {
  const unchanged =
    publicSettingsState.siteName === defaultBrand.siteName &&
    publicSettingsState.footerText === defaultBrand.footerText;
  defaultBrand = { ...defaultBrand, ...brand };
  if (unchanged) {
    publicSettingsState = {
      ...publicSettingsState,
      siteName: brand.siteName,
      footerText: brand.footerText,
      ...(typeof brand.enableTabBar === 'boolean'
        ? { enableTabBar: brand.enableTabBar }
        : {}),
    };
    emit();
  }
}

export function getDefaultSiteBrand() {
  return defaultBrand;
}

export function subscribeShellSettings(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getPublicSettings(): PublicSiteSettings {
  return publicSettingsState;
}

export function updatePublicSettings(patch: Partial<PublicSiteSettings>) {
  publicSettingsState = { ...publicSettingsState, ...patch };
  emit();
}

export function usePublicSettings(): PublicSiteSettings {
  return useSyncExternalStore(subscribeShellSettings, getPublicSettings);
}

export function getShellLocale(): SupportedLocale {
  return currentLocaleState;
}

export function setShellLocale(next: SupportedLocale) {
  currentLocaleState = next;
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LOCALE_KEY, next);
  }
  emit();
}

export function useShellLocale(): [SupportedLocale, (next: SupportedLocale) => void] {
  const locale = useSyncExternalStore(subscribeShellSettings, getShellLocale);
  return [locale, setShellLocale];
}

export function readShellLayoutMode(): ShellLayoutMode {
  if (typeof window === 'undefined') return 'vertical';
  return window.localStorage.getItem(LAYOUT_MODE_KEY) === 'horizontal'
    ? 'horizontal'
    : 'vertical';
}

export function persistShellLayoutMode(mode: ShellLayoutMode) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LAYOUT_MODE_KEY, mode);
  }
}
