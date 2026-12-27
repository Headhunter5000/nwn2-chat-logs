import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SearchFilterProps } from '../../utils/dbUtils/searchFilters';
import { renderWithProviders } from '../../utils/testUtils';
import SearchTable from './SearchTable';

// The virtualizer measures the scroll container via clientWidth/clientHeight,
// which are always 0 in jsdom. Return all rows so the component's own
// rendering logic (headers, rows, hide callback) is what gets tested.
const virtualizerState = vi.hoisted(() => ({
  items: undefined as Array<{ index: number, key: string, start: number, end: number }> | undefined,
  totalSize: undefined as number | undefined,
}));

vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: (options: { count: number }) => ({
    getVirtualItems: () => virtualizerState.items ??
      Array.from({ length: options.count }, (_, index) => ({
        index,
        key: String(index),
        start: index * 48,
        end: (index + 1) * 48,
      })),
    getTotalSize: () => virtualizerState.totalSize ?? options.count * 48,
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
  beforeEach(() => {
    virtualizerState.items = undefined;
    virtualizerState.totalSize = undefined;
  });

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

  it('renders padding rows for the virtualized range', () => {
    virtualizerState.items = [{ index: 0, key: 'row', start: 72, end: 120 }];
    virtualizerState.totalSize = 240;

    renderWithProviders(<SearchTable data={[ROW]} limit={50} hide={vi.fn()} />);

    const cellHeights = screen.getAllByRole('cell').map(cell => cell.style.height);
    expect(cellHeights).toEqual(expect.arrayContaining(['72px', '120px', '48px']));
  });

  it('skips a virtual row without a corresponding result', () => {
    virtualizerState.items = [{ index: 1, key: 'missing', start: 0, end: 48 }];
    virtualizerState.totalSize = 48;

    renderWithProviders(<SearchTable data={[ROW]} limit={50} hide={vi.fn()} />);

    expect(screen.queryByText('hello world')).not.toBeInTheDocument();
  });

  it('resets the scroll position when the limit changes', () => {
    const hide = vi.fn();
    const { rerender } = renderWithProviders(<SearchTable data={[ROW]} limit={50} hide={hide} />);
    const scrollContainer = screen.getByText('hello world').closest('tbody');
    if (!(scrollContainer instanceof HTMLTableSectionElement)) {
      throw new Error('Scroll container not found');
    }
    scrollContainer.scrollTop = 100;

    rerender(<SearchTable data={[ROW]} limit={100} hide={hide} />);

    expect(scrollContainer.scrollTop).toBe(0);
  });
});
