import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ResponsiveContext } from 'grommet';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../utils/testUtils';
import AppHeader from './Header';

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>();

  return {
    ...actual,
    useNavigate: () => navigate,
  };
});

vi.mock('../search/Search', () => ({
  default: () => <div data-testid="search" />,
}));

const renderHeader = (size: 'small' | 'large') => renderWithProviders(
  <ResponsiveContext.Provider value={size}>
    <AppHeader />
  </ResponsiveContext.Provider>,
);

describe('AppHeader', () => {
  beforeEach(() => {
    navigate.mockReset();
  });

  it('navigates home when the app title is clicked', async () => {
    const user = userEvent.setup();
    renderHeader('large');
    await screen.findByTestId('search');

    await user.click(screen.getByText('NWN2 Chat Logs'));

    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('navigates to settings when the settings button is clicked', async () => {
    const user = userEvent.setup();
    renderHeader('large');
    await screen.findByTestId('search');

    await user.click(screen.getByRole('link', { name: 'page.settings.heading' }));

    expect(navigate).toHaveBeenCalledWith('settings');
  });

  it('uses the compact layout and hides the settings label on small screens', async () => {
    renderHeader('small');
    await screen.findByTestId('search');

    expect(screen.getByTestId('app-header')).toHaveStyle({ height: '52px' });
    expect(screen.getByRole('link')).toBeInTheDocument();
    expect(screen.queryByText('page.settings.heading')).not.toBeInTheDocument();
  });

  it('uses the full layout and shows the settings label on large screens', async () => {
    renderHeader('large');
    await screen.findByTestId('search');

    expect(screen.getByTestId('app-header')).toHaveStyle({ height: '56px' });
    expect(screen.getByText('page.settings.heading')).toBeInTheDocument();
  });
});
