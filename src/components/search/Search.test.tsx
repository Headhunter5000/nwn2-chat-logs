import { act, fireEvent, render, screen } from '@testing-library/react';
import type { AggregatedStats } from '../../types/AggregatedStats';
import { ChatLogsContext } from '../../utils/contextProviders/StatsContext';
import Search from './Search';

// Search debounces its input (throttle-debounce, 100 ms). Fake timers give
// deterministic control over the debounce; userEvent's internal timers would
// conflict with them.
vi.mock('grommet', async () => ({
  ...(await vi.importActual('grommet')),
  Layer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('./SearchResults', () => ({
  default: () => <div data-testid="search-results" />,
}));

const STATS: AggregatedStats[] = [
  { name: 'TestChar', dates: ['2021-01-01'], firstDate: '2021-01-01', lastDate: '2021-01-01', count: 1 },
];

const renderSearch = (stats: AggregatedStats[] = STATS) =>
  render(
    <ChatLogsContext.Provider value={{ stats, statsByChar: {}, isLoading: false }}>
      <Search />
    </ChatLogsContext.Provider>,
  );

describe('Search', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders nothing while there are no stats', () => {
    renderSearch([]);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('reveals a focused search input when the button is clicked', () => {
    renderSearch();
    fireEvent.click(screen.getByRole('button', { name: 'common.search' }));
    const input = screen.getByPlaceholderText('common.search');
    expect(input).toBeInTheDocument();
    // The focus effect runs once the input becomes visible.
    expect(input).toHaveFocus();
  });

  it('shows results only after the debounce and the minimum length', () => {
    renderSearch();
    fireEvent.click(screen.getByRole('button', { name: 'common.search' }));
    const input = screen.getByPlaceholderText('common.search');

    // Below MIN_SEARCH_LENGTH: nothing happens even after the debounce.
    fireEvent.change(input, { target: { value: 'a' } });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.queryByTestId('search-results')).not.toBeInTheDocument();

    // At MIN_SEARCH_LENGTH the debounced callback (100 ms) reveals the results.
    fireEvent.change(input, { target: { value: 'ab' } });
    expect(screen.queryByTestId('search-results')).not.toBeInTheDocument(); // debounce pending
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByTestId('search-results')).toBeInTheDocument();
  });
});
