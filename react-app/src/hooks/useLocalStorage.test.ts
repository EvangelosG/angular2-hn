import { act, renderHook } from '@testing-library/react';

import { stringCodec, useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  it('returns the initial value when nothing is stored, without writing it', () => {
    const { result } = renderHook(() => useLocalStorage('flag', false));
    expect(result.current[0]).toBe(false);
    expect(localStorage.getItem('flag')).toBeNull();
  });

  it('reads and writes JSON values', () => {
    localStorage.setItem('flag', 'true');
    const { result } = renderHook(() => useLocalStorage('flag', false));
    expect(result.current[0]).toBe(true);

    act(() => result.current[1]((value) => !value));
    expect(result.current[0]).toBe(false);
    expect(localStorage.getItem('flag')).toBe('false');
  });

  it('stores raw strings with the string codec (compatible with the Angular app)', () => {
    localStorage.setItem('titleFontSize', '20');
    const { result } = renderHook(() => useLocalStorage('titleFontSize', '16', stringCodec));
    expect(result.current[0]).toBe('20');

    act(() => result.current[1]('18'));
    expect(localStorage.getItem('titleFontSize')).toBe('18');
  });

  it('falls back to the initial value when stored JSON is corrupt', () => {
    localStorage.setItem('flag', '{not json');
    const { result } = renderHook(() => useLocalStorage('flag', true));
    expect(result.current[0]).toBe(true);
  });
});
