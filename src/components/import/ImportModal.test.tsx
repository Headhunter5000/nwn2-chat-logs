import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../utils/testUtils';
import ImportModal from './ImportModal';

// ImportModal renders a grommet Layer; render it as a plain div (see DeleteModal.test).
vi.mock('grommet', async () => ({
  ...(await vi.importActual('grommet')),
  Layer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const setSuccess = vi.fn();
const setError = vi.fn();

describe('ImportModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing while there is nothing to show', () => {
    renderWithProviders(
      <ImportModal loadingCountdown={0} success={[]} setSuccess={setSuccess} error={[]} setError={setError} />,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('groups failed files by content and file name', async () => {
    renderWithProviders(
      <ImportModal
        loadingCountdown={0}
        success={[]}
        setSuccess={setSuccess}
        error={['TestChar (Chatlog) 2021-01-01.log', 'notes.txt']}
        setError={setError}
      />,
    );

    // Buttons without a label (FormattedTrans renders nothing without
    // initialized i18n): [content toggle, file name toggle, close].
    const [contentToggle, fileNameToggle] = screen.getAllByRole('button');

    await userEvent.click(contentToggle);
    expect(screen.getByText('TestChar (Chatlog) 2021-01-01.log')).toBeInTheDocument();
    expect(screen.queryByText('notes.txt')).not.toBeInTheDocument();

    await userEvent.click(fileNameToggle);
    expect(screen.getByText('notes.txt')).toBeInTheDocument();
  });

  it('resets the results when the close button is clicked', async () => {
    renderWithProviders(
      <ImportModal loadingCountdown={0} success={['a.log']} setSuccess={setSuccess} error={[]} setError={setError} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'common.close' }));
    expect(setSuccess).toHaveBeenCalledWith([]);
    expect(setError).toHaveBeenCalledWith([]);
  });
});
