import { screen } from '@testing-library/react';

import * as api from './api/hn';
import App from './App';
import { makeFeed, makeStory, makeUser } from './test/fixtures';
import { renderWithProviders } from './test/render';

describe('App routing', () => {
  beforeEach(() => {
    vi.spyOn(api, 'fetchFeed').mockResolvedValue(makeFeed(30));
    vi.spyOn(api, 'fetchItemContent').mockResolvedValue(makeStory({ title: 'Item page', comments: [] }));
    vi.spyOn(api, 'fetchUser').mockResolvedValue(makeUser());
  });

  it('redirects / to /news/1', async () => {
    renderWithProviders(<App />, { route: '/' });
    expect(await screen.findByRole('link', { name: 'Story 1' })).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/news/1');
    expect(api.fetchFeed).toHaveBeenCalledWith('news', 1, expect.any(AbortSignal));
  });

  it.each(['news', 'newest', 'show', 'ask', 'jobs'] as const)('renders the %s feed', async (type) => {
    renderWithProviders(<App />, { route: `/${type}/2` });
    expect(await screen.findByRole('link', { name: 'Story 1' })).toBeInTheDocument();
    expect(api.fetchFeed).toHaveBeenCalledWith(type, 2, expect.any(AbortSignal));
  });

  it('lazy-loads the item route', async () => {
    renderWithProviders(<App />, { route: '/item/42' });
    expect((await screen.findAllByRole('link', { name: 'Item page' })).length).toBeGreaterThan(0);
    expect(api.fetchItemContent).toHaveBeenCalledWith(42, expect.any(AbortSignal));
  });

  it('lazy-loads the user route', async () => {
    renderWithProviders(<App />, { route: '/user/pg' });
    expect(await screen.findByText('Profile: pg')).toBeInTheDocument();
  });

  it('redirects unknown routes to /news/1', async () => {
    renderWithProviders(<App />, { route: '/nope' });
    expect(await screen.findByRole('link', { name: 'Story 1' })).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/news/1');
  });

  it('applies the theme class to the root element', async () => {
    localStorage.setItem('theme', 'amoledblack');
    const { container } = renderWithProviders(<App />, { route: '/news/1' });
    expect(container.firstChild).toHaveClass('amoledblack');
    expect(container.firstChild).toHaveAttribute('data-theme', 'amoledblack');
    expect(container.querySelector('.wrapper #header')).not.toBeNull();
    expect(container.querySelector('.wrapper #footer')).not.toBeNull();
  });
});
