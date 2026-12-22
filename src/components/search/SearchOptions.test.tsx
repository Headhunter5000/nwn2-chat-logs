import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../utils/testUtils';
import type { SearchColumn, SearchLimit } from '../../types/SearchColumn';
import SearchOptions from './SearchOptions';

describe('SearchOptions', () => {
  const defaultProps = {
    searchColumn: 'plainMessage' as SearchColumn,
    setSearchColumn: vi.fn(),
    limit: 50 as SearchLimit,
    setLimit: vi.fn(),
  };

  // Both radio groups share the name "searchColumn" (source quirk),
  // but the option values are unique across both groups.
  const optionInput = (value: string) =>
    document.querySelector<HTMLInputElement>(`input[name="searchColumn"][value="${value}"]`);

  it('renders the column and limit options', () => {
    renderWithProviders(<SearchOptions {...defaultProps} />);
    expect(screen.getAllByRole('radio')).toHaveLength(7); // 2 columns + 5 limits
  });

  it('calls setSearchColumn when a column option is clicked', async () => {
    const setSearchColumn = vi.fn();
    renderWithProviders(<SearchOptions {...defaultProps} setSearchColumn={setSearchColumn} />);
    await userEvent.click(optionInput('char')!);
    expect(setSearchColumn).toHaveBeenCalledWith('char');
  });

  it('calls setLimit when a limit option is clicked', async () => {
    const setLimit = vi.fn();
    renderWithProviders(<SearchOptions {...defaultProps} setLimit={setLimit} />);
    await userEvent.click(optionInput('200')!);
    expect(setLimit).toHaveBeenCalledWith(200);
  });
});
