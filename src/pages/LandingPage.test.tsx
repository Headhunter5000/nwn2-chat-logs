import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AggregatedStats } from '../types/AggregatedStats';
import { useChatLogStats } from '../utils/dbUtils';
import { renderWithProviders } from '../utils/testUtils';
import LandingPage from './LandingPage';

const CHARS: AggregatedStats[] = [
  {
    name: 'TestChar',
    dates: ['2021-01-01', '2021-01-02', '2021-01-03'],
    firstDate: '2021-01-01',
    lastDate: '2021-01-03',
    count: 15,
  },
];

vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>();

  return {
    ...actual,
    useNavigate: () => {},
  };
});

vi.mock('../utils/dbUtils', () => ({
  useChatLogStats: vi.fn(),
}));

describe('LandingPage', () => {
  beforeEach(() => {
    vi.mocked(useChatLogStats).mockReturnValue(CHARS);
  });

  it('renders the character menu when logs exist', async () => {
    renderWithProviders(<LandingPage />);
    expect(await screen.findByTestId('page-header')).toBeInTheDocument();
    expect(await screen.findByTestId('char-menu')).toBeInTheDocument();
  });

  it('renders the no-logs heading when there are no logs', async () => {
    vi.mocked(useChatLogStats).mockReturnValue([]);

    renderWithProviders(<LandingPage />);

    expect(await screen.findByText('page.landing.no_logs.heading')).toBeInTheDocument();
    expect(screen.queryByText('page.landing.has_logs.heading')).not.toBeInTheDocument();
    expect(screen.getByTestId('char-menu')).toBeInTheDocument();
  });
});
