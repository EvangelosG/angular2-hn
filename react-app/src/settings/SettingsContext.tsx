import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { stringCodec, useLocalStorage, type StorageCodec } from '../hooks/useLocalStorage';
import type { Settings, Theme } from '../types';

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export interface SettingsContextValue {
  settings: Settings;
  toggleSettings: () => void;
  toggleOpenLinksInNewTab: () => void;
  setTheme: (theme: Theme) => void;
  setFont: (fontSize: string) => void;
  setSpacing: (listSpacing: string) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const themeCodec = stringCodec as StorageCodec<Theme>;
const booleanCodec: StorageCodec<boolean> = {
  parse: (raw) => JSON.parse(raw) === true,
  stringify: (value) => JSON.stringify(value),
};

function systemTheme(): Theme {
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'night' : 'default';
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [hadSavedTheme] = useState(() => !!window.localStorage.getItem('theme'));
  const [showSettings, setShowSettings] = useState(false);
  const [openLinkInNewTab, setOpenLinkInNewTab] = useLocalStorage('openLinkInNewTab', false, booleanCodec);
  const [theme, setTheme] = useLocalStorage<Theme>('theme', systemTheme, themeCodec);
  const [titleFontSize, setFont] = useLocalStorage('titleFontSize', '16', stringCodec);
  const [listSpacing, setSpacing] = useLocalStorage('listSpacing', '0', stringCodec);

  useEffect(() => {
    if (!hadSavedTheme) {
      setTheme(systemTheme());
    }
  }, [hadSavedTheme, setTheme]);

  useEffect(() => {
    const media = window.matchMedia(DARK_SCHEME_QUERY);
    const onChange = (event: MediaQueryListEvent) => setTheme(event.matches ? 'night' : 'default');
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, [setTheme]);

  const toggleSettings = useCallback(() => setShowSettings((shown) => !shown), []);
  const toggleOpenLinksInNewTab = useCallback(() => setOpenLinkInNewTab((open) => !open), [setOpenLinkInNewTab]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings: { showSettings, openLinkInNewTab, theme, titleFontSize, listSpacing },
      toggleSettings,
      toggleOpenLinksInNewTab,
      setTheme,
      setFont,
      setSpacing,
    }),
    [showSettings, openLinkInNewTab, theme, titleFontSize, listSpacing, toggleSettings, toggleOpenLinksInNewTab, setTheme, setFont, setSpacing]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used inside a SettingsProvider');
  }
  return context;
}
