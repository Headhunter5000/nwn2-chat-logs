import { screen } from '@testing-library/react';
import { useFilteredChatLogs } from '../../utils/dbUtils';
import type { SearchFilterProps } from '../../utils/dbUtils/searchFilters';
import { renderWithProviders } from '../../utils/testUtils';
import SearchResults from './SearchResults';

vi.mock('../../utils/dbUtils', () => ({
  // needed by ChatLogsProvider inside renderWithProviders
  useChatLogStats: () => [],
  useFilteredChatLogs: vi.fn(),
}));

const ROW: SearchFilterProps = {
  owner: 'TestChar',
  date: '2021-01-01',
  messageIndex: 0,
  id: 'TestChar (Chatlog) 2021-01-01.log / 0000',
  time: '10:00',
  type: 'TEXT',
  message: 'hello world',
  plainMessage: 'hello world',
  formattedChar: 'TestChar',
  formattedMessage: 'hello world',
};

describe('SearchResults', () => {
  beforeEach(() => {
    vi.mocked(useFilteredChatLogs).mockReset();
  });

  it('shows the loading state while the search is running', () => {
    renderWithProviders(<SearchResults logs={[]} search="hello" hide={vi.fn()} />);
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('renders the options but no table for an empty result', () => {
    vi.mocked(useFilteredChatLogs).mockReturnValue([]);
    renderWithProviders(<SearchResults logs={[]} search="hello" hide={vi.fn()} />);
    expect(screen.getAllByRole('radio')).toHaveLength(7);
    expect(screen.queryByText('common.message')).not.toBeInTheDocument();
  });

  it('renders the results table when there are matches', () => {
    vi.mocked(useFilteredChatLogs).mockReturnValue([ROW]);
    renderWithProviders(<SearchResults logs={[]} search="hello" hide={vi.fn()} />);
    // The table header marks the SearchTable branch (count > 0).
    // Row contents are covered in SearchTable.test.tsx.
    expect(screen.getByText('common.message')).toBeInTheDocument();
  });
});
