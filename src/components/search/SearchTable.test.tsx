import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../utils/testUtils';
import type { SearchFilterProps } from '../../utils/dbUtils/searchFilters';
import SearchTable from './SearchTable';

// The virtualizer measures the scroll container via clientWidth/clientHeight,
// which are always 0 in jsdom. Return all rows so the component's own
// rendering logic (headers, rows, hide callback) is what gets tested.
vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: (options: { count: number }) => ({
    getVirtualItems: () =>
      Array.from({ length: options.count }, (_, index) => ({
        index,
        key: String(index),
        start: index * 48,
        end: (index + 1) * 48,
      })),
    getTotalSize: () => options.count * 48,
  }),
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

describe('SearchTable', () => {
  it('renders the column headers and one row per result', () => {
    renderWithProviders(<SearchTable data={[ROW]} limit={50} hide={vi.fn()} />);
    expect(screen.getByText('common.date')).toBeInTheDocument();
    expect(screen.getByText('common.char')).toBeInTheDocument();
    expect(screen.getByText('common.message')).toBeInTheDocument();
    expect(screen.getByText('hello world')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '01.01.2021' })).toBeInTheDocument();
  });

  it('calls hide when the date link of a row is clicked', async () => {
    const hide = vi.fn();
    renderWithProviders(<SearchTable data={[ROW]} limit={50} hide={hide} />);
    await userEvent.click(screen.getByRole('link', { name: '01.01.2021' }));
    expect(hide).toHaveBeenCalled();
  });
});
