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

  // The two radio groups have distinct names (searchColumn / searchLimit),
  // and the option values are unique across both groups.
  const optionInput = (name: string, value: string) =>
    document.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);

  it('renders the column and limit options', () => {
    renderWithProviders(<SearchOptions {...defaultProps} />);
    expect(screen.getAllByRole('radio')).toHaveLength(7); // 2 columns + 5 limits
  });

  it('gives each radio group its own name (native radios group by name)', () => {
    renderWithProviders(<SearchOptions {...defaultProps} />);
    const names = new Set(
      screen.getAllByRole('radio').map(radio => radio.getAttribute('name')),
    );
    expect(names).toEqual(new Set(['searchColumn', 'searchLimit']));
  });

  it('calls setSearchColumn when a column option is clicked', async () => {
    const setSearchColumn = vi.fn();
    renderWithProviders(<SearchOptions {...defaultProps} setSearchColumn={setSearchColumn} />);
    await userEvent.click(optionInput('searchColumn', 'char')!);
    expect(setSearchColumn).toHaveBeenCalledWith('char');
  });

  it('calls setLimit when a limit option is clicked', async () => {
    const setLimit = vi.fn();
    renderWithProviders(<SearchOptions {...defaultProps} setLimit={setLimit} />);
    await userEvent.click(optionInput('searchLimit', '200')!);
    expect(setLimit).toHaveBeenCalledWith(200);
  });
});
