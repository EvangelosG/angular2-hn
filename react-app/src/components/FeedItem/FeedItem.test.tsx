import { screen } from '@testing-library/react';

import { makeStory } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import FeedItem from './FeedItem';

describe('FeedItem', () => {
  it('renders an external story with domain, author, points and comments', () => {
    renderWithProviders(<FeedItem item={makeStory({ id: 7, comments_count: 1 })} />);

    const title = screen.getByRole('link', { name: 'A story' });
    expect(title).toHaveAttribute('href', 'https://example.com/story');
    expect(title).not.toHaveAttribute('target');
    expect(title).toHaveStyle({ fontSize: '16px' });
    expect(screen.getByText('(example.com)')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'alice' })[0]).toHaveAttribute('href', '/user/alice');
    expect(screen.getAllByRole('link', { name: /1 comment/ })[0]).toHaveAttribute('href', '/item/7');
    expect(screen.getByText(/42 points by/)).toBeInTheDocument();
  });

  it('links internal (Ask HN) stories to the item page', () => {
    renderWithProviders(<FeedItem item={makeStory({ id: 3, url: 'item?id=3', domain: undefined, comments_count: 0 })} />);
    expect(screen.getByRole('link', { name: 'A story' })).toHaveAttribute('href', '/item/3');
    expect(screen.getAllByRole('link', { name: /discuss/ }).length).toBeGreaterThan(0);
  });

  it('hides author, points and comments for jobs', () => {
    renderWithProviders(<FeedItem item={makeStory({ type: 'job', user: null, points: null })} />);
    expect(screen.queryByText(/points by/)).not.toBeInTheDocument();
    expect(screen.queryByText(/discuss|comment/)).not.toBeInTheDocument();
  });

  it('applies font size, spacing and new-tab settings', () => {
    localStorage.setItem('titleFontSize', '22');
    localStorage.setItem('listSpacing', '9');
    localStorage.setItem('openLinkInNewTab', 'true');
    const { container } = renderWithProviders(<FeedItem item={makeStory()} />);

    const title = screen.getByRole('link', { name: 'A story' });
    expect(title).toHaveStyle({ fontSize: '22px' });
    expect(title).toHaveAttribute('target', '_blank');
    expect(title).toHaveAttribute('rel', 'noopener');
    expect(container.querySelector('.item-block')).toHaveStyle({ marginBottom: '9px' });
  });
});
