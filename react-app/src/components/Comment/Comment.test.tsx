import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeComment } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import Comment from './Comment';

describe('Comment', () => {
  const tree = makeComment({
    comments: [
      makeComment({ id: 101, user: 'carol', content: '<p>Reply</p>', comments: [makeComment({ id: 102, user: 'dave', content: 'Nested reply' })] }),
      makeComment({ id: 103, deleted: true }),
    ],
  });

  it('renders the comment tree recursively', () => {
    renderWithProviders(<Comment comment={tree} />);
    expect(screen.getByText('Top level comment')).toBeInTheDocument();
    expect(screen.getByText('Reply')).toBeInTheDocument();
    expect(screen.getByText('Nested reply')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'dave' })).toHaveAttribute('href', '/user/dave');
    expect(screen.getByText(/Comment Deleted/)).toBeInTheDocument();
  });

  it('collapses and expands a subtree', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Comment comment={tree} />);

    const [toggle] = screen.getAllByRole('button', { name: '[-]' });
    await user.click(toggle);
    expect(screen.getByRole('button', { name: '[+]' })).toBeInTheDocument();
    expect(screen.getByText('Reply')).not.toBeVisible();

    await user.click(screen.getByRole('button', { name: '[+]' }));
    expect(screen.getByText('Reply')).toBeVisible();
  });
});
