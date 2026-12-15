import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithProviders } from '../../test/render';
import Header from './Header';

describe('Header', () => {
  it('renders the feed navigation and marks the active route', () => {
    renderWithProviders(<Header />, { route: '/show/1' });

    expect(screen.getByRole('link', { name: 'Logo' })).toHaveAttribute('href', '/news/1');
    for (const [label, href] of [
      ['new', '/newest/1'],
      ['show', '/show/1'],
      ['ask', '/ask/1'],
      ['jobs', '/jobs/1'],
    ]) {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href);
    }
    expect(screen.getByRole('link', { name: 'show' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'ask' })).not.toHaveClass('active');
  });

  it('toggles the settings popup from the cog and the close button', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    expect(screen.queryByRole('dialog', { name: 'Settings' })).not.toBeInTheDocument();
    await user.click(screen.getByAltText('Settings'));
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close settings' }));
    expect(screen.queryByRole('dialog', { name: 'Settings' })).not.toBeInTheDocument();
  });

  it('navigates when a feed link is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />, { route: '/news/1' });

    await user.click(screen.getByRole('link', { name: 'jobs' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/jobs/1');
  });
});
