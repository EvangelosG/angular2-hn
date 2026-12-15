import { formatCommentCount, hasExternalUrl, linkTargetProps } from './format';

describe('formatCommentCount', () => {
  it.each([
    [0, 'discuss'],
    [1, '1 comment'],
    [5, '5 comments'],
  ])('formats %i as %s', (count, expected) => {
    expect(formatCommentCount(count)).toBe(expected);
  });
});

describe('hasExternalUrl', () => {
  it('detects absolute http(s) URLs only', () => {
    expect(hasExternalUrl('https://example.com')).toBe(true);
    expect(hasExternalUrl('item?id=1')).toBe(false);
    expect(hasExternalUrl(undefined)).toBe(false);
  });
});

describe('linkTargetProps', () => {
  it('adds target/rel only when opening in a new tab', () => {
    expect(linkTargetProps(true)).toEqual({ target: '_blank', rel: 'noopener' });
    expect(linkTargetProps(false)).toEqual({});
  });
});
