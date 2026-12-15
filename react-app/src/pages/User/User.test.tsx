import { screen } from '@testing-library/react';

import * as api from '../../api/hn';
import { makeUser } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import User from './User';

const renderUser = (id = 'pg') => renderWithProviders(<User />, { route: `/user/${id}`, path: '/user/:id' });

describe('User', () => {
  it('renders the profile', async () => {
    const fetchUser = vi.spyOn(api, 'fetchUser').mockResolvedValue(makeUser({ about: 'Bug <i>fixer</i>.' }));
    renderUser();

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(await screen.findByText('Profile: pg')).toBeInTheDocument();
    expect(fetchUser).toHaveBeenCalledWith('pg', expect.any(AbortSignal));
    expect(screen.getByText('157316 ★')).toBeInTheDocument();
    expect(screen.getByText('Created 20 years ago')).toBeInTheDocument();
    expect(screen.getByText('fixer')).toBeInTheDocument();
  });

  it('omits the about section when empty', async () => {
    vi.spyOn(api, 'fetchUser').mockResolvedValue(makeUser({ about: undefined }));
    const { container } = renderUser();
    await screen.findByText('Profile: pg');
    expect(container.querySelector('.other-details')).toBeNull();
  });

  it('shows an error when the user cannot be loaded', async () => {
    vi.spyOn(api, 'fetchUser').mockRejectedValue(new Error('missing'));
    renderUser('ghost');
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load user ghost.');
  });
});
