import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as api from '../../api/hn';
import { makeComment, makeStory } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import ItemDetails from './ItemDetails';

const renderItem = (id = 5) => renderWithProviders(<ItemDetails />, { route: `/item/${id}`, path: '/item/:id' });

describe('ItemDetails', () => {
  it('renders the story header, text and comment tree', async () => {
    const fetchItem = vi.spyOn(api, 'fetchItemContent').mockResolvedValue(
      makeStory({
        id: 5,
        content: '<p>Story <b>body</b></p>',
        comments: [makeComment({ comments: [makeComment({ id: 2, content: 'Child comment' })] })],
      })
    );
    renderItem();

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect((await screen.findAllByRole('link', { name: 'A story' }))[0]).toHaveAttribute('href', 'https://example.com/story');
    expect(fetchItem).toHaveBeenCalledWith(5, expect.any(AbortSignal));
    expect(screen.getByText('body')).toBeInTheDocument();
    expect(screen.getByText('(example.com)')).toBeInTheDocument();
    expect(screen.getByText('Top level comment')).toBeInTheDocument();
    expect(screen.getByText('Child comment')).toBeInTheDocument();
    expect(screen.getByText(/42 points by/)).toBeInTheDocument();
  });

  it('renders poll results with proportional bars', async () => {
    vi.spyOn(api, 'fetchItemContent').mockResolvedValue(
      makeStory({
        type: 'poll',
        url: 'item?id=5',
        poll: [
          { content: 'Option A', points: 1 },
          { content: 'Option B', points: 3 },
        ],
        poll_votes_count: 4,
        comments: [],
      })
    );
    const { container } = renderItem();

    expect(await screen.findByText('Option A')).toBeInTheDocument();
    expect(screen.getByText('3 points')).toBeInTheDocument();
    const bars = container.querySelectorAll<HTMLElement>('.pollBar');
    expect(bars[0].style.width).toBe('25%');
    expect(bars[1].style.width).toBe('75%');
  });

  it('opens story links in a new tab when that setting is on', async () => {
    localStorage.setItem('openLinkInNewTab', 'true');
    vi.spyOn(api, 'fetchItemContent').mockResolvedValue(makeStory({ comments: [] }));
    renderItem();
    const [link] = await screen.findAllByRole('link', { name: 'A story' });
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('goes back from the mobile back button', async () => {
    vi.spyOn(api, 'fetchItemContent').mockResolvedValue(makeStory({ comments: [] }));
    const user = userEvent.setup();
    renderItem();
    await user.click(await screen.findByRole('button', { name: 'Back' }));
  });

  it('shows an error when the item fails to load', async () => {
    vi.spyOn(api, 'fetchItemContent').mockRejectedValue(new Error('nope'));
    renderItem();
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load item comments.');
  });
});
