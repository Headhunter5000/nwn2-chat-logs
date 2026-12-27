import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AggregatedStats } from '../../types/AggregatedStats';
import { ChatLogsContext } from '../../utils/contextProviders/StatsContext';
import Search from './Search';

// Search debounces its input (throttle-debounce, 100 ms). Fake timers give
// deterministic control over the debounce; userEvent's internal timers would
// conflict with them.
vi.mock('grommet', async () => ({
  ...(await vi.importActual('grommet')),
  Layer: ({
    children,
    onClickOutside,
    onEsc,
  }: {
    children: React.ReactNode;
    onClickOutside?: (event: { target: HTMLElement }) => void;
    onEsc?: () => void;
  }) => (
    <div>
      {children}
      <button
        type="button"
        data-testid="outside-click"
        onClick={() => onClickOutside?.({ target: document.body })}
      />
      <button type="button" data-testid="escape" onClick={() => onEsc?.()} />
    </div>
  ),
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

const openSearch = () => {
  fireEvent.click(screen.getByRole('button', { name: 'common.search' }));
  return screen.getByPlaceholderText('common.search');
};

const showResults = () => {
  const input = openSearch();
  fireEvent.change(input, { target: { value: 'ab' } });
  act(() => {
    vi.advanceTimersByTime(100);
  });
};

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
    const input = openSearch();
    expect(input).toBeInTheDocument();
    expect(input).toHaveFocus();
  });

  it('shows results only after the debounce and the minimum length', () => {
    renderSearch();
    const input = openSearch();

    fireEvent.change(input, { target: { value: 'a' } });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.queryByTestId('search-results')).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'ab' } });
    expect(screen.queryByTestId('search-results')).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByTestId('search-results')).toBeInTheDocument();
  });

  it('hides the input on blur when no results layer is open', () => {
    renderSearch();
    const input = openSearch();

    fireEvent.blur(input);

    expect(screen.queryByPlaceholderText('common.search')).not.toBeInTheDocument();
  });

  it('keeps the input and results open when the input blurs with a results layer', () => {
    renderSearch();
    showResults();
    const input = screen.getByPlaceholderText('common.search');

    fireEvent.blur(input);

    expect(input).toBeInTheDocument();
    expect(screen.getByTestId('search-results')).toBeInTheDocument();
  });

  it('closes the input and results on an outside click', () => {
    renderSearch();
    showResults();

    fireEvent.click(screen.getByTestId('outside-click'));

    expect(screen.queryByTestId('search-results')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('common.search')).not.toBeInTheDocument();
  });

  it('closes the input and results on escape', () => {
    renderSearch();
    showResults();

    act(() => {
      fireEvent.click(screen.getByTestId('escape'));
    });

    expect(screen.queryByTestId('search-results')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('common.search')).not.toBeInTheDocument();
  });
});
