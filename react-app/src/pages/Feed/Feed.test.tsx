import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as api from '../../api/hn';
import { makeFeed } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import Feed from './Feed';

describe('Feed', () => {
  it('shows a loader, then a numbered list with a More link on full pages', async () => {
    const fetchFeed = vi.spyOn(api, 'fetchFeed').mockResolvedValue(makeFeed(30));
    const { container } = renderWithProviders(<Feed type="news" />, { route: '/news/1', path: '/news/:page' });

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Story 1' })).toBeInTheDocument();
    expect(fetchFeed).toHaveBeenCalledWith('news', 1, expect.any(AbortSignal));
    expect(container.querySelector('ol')).toHaveAttribute('start', '1');
    expect(container.querySelector('ol')).toHaveClass('list-margin');
    expect(screen.queryByRole('link', { name: /Prev/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /More/ })).toHaveAttribute('href', '/news/2');
  });

  it('paginates with Prev and offsets the list numbering', async () => {
    vi.spyOn(api, 'fetchFeed').mockImplementation(async (_type, page) => makeFeed(page === 3 ? 10 : 30, page * 100));
    const user = userEvent.setup();
    const { container } = renderWithProviders(<Feed type="newest" />, { route: '/newest/2', path: '/newest/:page' });

    expect(await screen.findByRole('link', { name: 'Story 200' })).toBeInTheDocument();
    expect(container.querySelector('ol')).toHaveAttribute('start', '31');
    expect(screen.getByRole('link', { name: /Prev/ })).toHaveAttribute('href', '/newest/1');

    await user.click(screen.getByRole('link', { name: /More/ }));
    expect(await screen.findByRole('link', { name: 'Story 300' })).toBeInTheDocument();
    expect(container.querySelector('ol')).toHaveAttribute('start', '61');
    expect(screen.queryByRole('link', { name: /More/ })).not.toBeInTheDocument();
  });

  it('shows the jobs header without the list margin', async () => {
    vi.spyOn(api, 'fetchFeed').mockResolvedValue(makeFeed(3));
    const { container } = renderWithProviders(<Feed type="jobs" />, { route: '/jobs/1', path: '/jobs/:page' });

    expect(await screen.findByText(/jobs at startups that were funded by Y Combinator/)).toBeInTheDocument();
    expect(container.querySelector('ol')).not.toHaveClass('list-margin');
  });

  it('shows an error when the feed fails to load', async () => {
    vi.spyOn(api, 'fetchFeed').mockRejectedValue(new Error('offline'));
    renderWithProviders(<Feed type="ask" />, { route: '/ask/1', path: '/ask/:page' });
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load ask stories.');
  });
});
