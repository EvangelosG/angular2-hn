import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithProviders } from '../../test/render';
import SettingsPopup from './SettingsPopup';

describe('SettingsPopup', () => {
  it('reflects and updates every setting', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsPopup />);

    const newTab = screen.getByRole('checkbox', { name: 'Open links in a new tab' });
    expect(newTab).not.toBeChecked();
    await user.click(newTab);
    expect(newTab).toBeChecked();
    expect(localStorage.getItem('openLinkInNewTab')).toBe('true');

    expect(screen.getByRole('radio', { name: 'Default' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Black (AMOLED)' }));
    expect(screen.getByRole('radio', { name: 'Black (AMOLED)' })).toBeChecked();
    expect(localStorage.getItem('theme')).toBe('amoledblack');
    await user.click(screen.getByRole('radio', { name: 'Night' }));
    expect(localStorage.getItem('theme')).toBe('night');

    const fontSize = screen.getByRole('spinbutton', { name: 'Font size:' });
    expect(fontSize).toHaveValue(16);
    fireEvent.change(fontSize, { target: { value: '22' } });
    expect(fontSize).toHaveValue(22);
    expect(localStorage.getItem('titleFontSize')).toBe('22');

    const spacing = screen.getByRole('spinbutton', { name: 'List spacing:' });
    fireEvent.change(spacing, { target: { value: '12' } });
    expect(localStorage.getItem('listSpacing')).toBe('12');
  });
});
