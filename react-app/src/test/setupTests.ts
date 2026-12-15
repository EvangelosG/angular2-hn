import '@testing-library/jest-dom/vitest';

// Plain functions (not vi.fn) so restoreMocks between tests does not wipe them.
window.matchMedia = function matchMedia(query: string): MediaQueryList {
  return {
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent() {
      return false;
    },
  } as MediaQueryList;
};

window.scrollTo = function scrollTo() {} as typeof window.scrollTo;

beforeEach(() => {
  window.localStorage.clear();
});
