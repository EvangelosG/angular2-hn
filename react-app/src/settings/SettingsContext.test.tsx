import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';

import { SettingsProvider, useSettings } from './SettingsContext';

const wrapper = ({ children }: { children: ReactNode }) => <SettingsProvider>{children}</SettingsProvider>;

function mockColorScheme(dark: boolean) {
  const listeners: ((event: MediaQueryListEvent) => void)[] = [];
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    matches: dark,
    media: query,
    addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) => listeners.push(listener),
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  return {
    emit: (matches: boolean) => listeners.forEach((listener) => listener({ matches } as MediaQueryListEvent)),
    restore: () => {
      window.matchMedia = original;
    },
  };
}

describe('SettingsProvider', () => {
  it('provides the Angular defaults', () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    expect(result.current.settings).toEqual({
      showSettings: false,
      openLinkInNewTab: false,
      theme: 'default',
      titleFontSize: '16',
      listSpacing: '0',
    });
  });

  it('follows the system dark scheme when no theme is saved, and reacts to changes', () => {
    const scheme = mockColorScheme(true);
    try {
      const { result } = renderHook(() => useSettings(), { wrapper });
      expect(result.current.settings.theme).toBe('night');
      expect(localStorage.getItem('theme')).toBe('night');

      act(() => scheme.emit(false));
      expect(result.current.settings.theme).toBe('default');
    } finally {
      scheme.restore();
    }
  });

  it('prefers a saved theme over the system scheme', () => {
    localStorage.setItem('theme', 'amoledblack');
    const scheme = mockColorScheme(true);
    try {
      const { result } = renderHook(() => useSettings(), { wrapper });
      expect(result.current.settings.theme).toBe('amoledblack');
    } finally {
      scheme.restore();
    }
  });

  it('persists every setting except the popup visibility', () => {
    const { result } = renderHook(() => useSettings(), { wrapper });

    act(() => {
      result.current.toggleSettings();
      result.current.toggleOpenLinksInNewTab();
      result.current.setTheme('night');
      result.current.setFont('20');
      result.current.setSpacing('8');
    });

    expect(result.current.settings).toEqual({
      showSettings: true,
      openLinkInNewTab: true,
      theme: 'night',
      titleFontSize: '20',
      listSpacing: '8',
    });
    expect(localStorage.getItem('openLinkInNewTab')).toBe('true');
    expect(localStorage.getItem('theme')).toBe('night');
    expect(localStorage.getItem('titleFontSize')).toBe('20');
    expect(localStorage.getItem('listSpacing')).toBe('8');
    expect(localStorage.getItem('showSettings')).toBeNull();
  });

  it('throws a helpful error outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useSettings())).toThrow(/SettingsProvider/);
  });
});
