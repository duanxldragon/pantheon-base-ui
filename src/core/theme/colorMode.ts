import { useCallback, useEffect, useState } from 'react';
import { applyPantheonTheme, getStoredPantheonTheme } from './theme';

export type PantheonColorMode = 'light' | 'dark' | 'system';

const COLOR_MODE_STORAGE_KEY = 'pantheon_color_mode';
const COLOR_MODE_EVENT = 'pantheon-color-mode-change';

export function getStoredColorMode(): PantheonColorMode {
  if (typeof window === 'undefined') return 'light';
  const raw = window.localStorage.getItem(COLOR_MODE_STORAGE_KEY);
  return raw === 'dark' || raw === 'system' ? raw : 'light';
}

export function resolveEffectiveDark(mode: PantheonColorMode): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

export function applyPantheonColorMode(mode: PantheonColorMode) {
  if (typeof document === 'undefined') return;
  const isDark = resolveEffectiveDark(mode);
  document.documentElement.dataset.pantheonColorMode = isDark ? 'dark' : 'light';
  document.documentElement.dataset.pantheonColorPref = mode;
  window.localStorage.setItem(COLOR_MODE_STORAGE_KEY, mode);
  // Sync theme accent & soft surface token with dark/light state
  applyPantheonTheme(getStoredPantheonTheme());
  window.dispatchEvent(
    new CustomEvent<PantheonColorMode>(COLOR_MODE_EVENT, { detail: mode }),
  );
}

export function usePantheonColorMode() {
  const [colorMode, setColorModeState] = useState<PantheonColorMode>(() =>
    getStoredColorMode(),
  );

  useEffect(() => {
    applyPantheonColorMode(colorMode);
    const onChange = (e: Event) => {
      const next = (e as CustomEvent<PantheonColorMode>).detail;
      setColorModeState(next);
    };
    window.addEventListener(COLOR_MODE_EVENT, onChange);
    return () => window.removeEventListener(COLOR_MODE_EVENT, onChange);
  }, []);

  const setColorMode = useCallback((next: PantheonColorMode) => {
    setColorModeState(next);
    applyPantheonColorMode(next);
  }, []);

  return {
    colorMode,
    isDark: resolveEffectiveDark(colorMode),
    setColorMode,
  };
}
